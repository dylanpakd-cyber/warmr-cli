// `warmr mcp`: a persistent stdio MCP server (newline-delimited JSON-RPC 2.0).
// It either runs the MCP server bundled in the Warmr Mac app, or bridges stdio
// to the hosted HTTP MCP endpoint. In this mode stdout carries only JSON-RPC
// frames. Every human-readable message goes to stderr.
import { execFile, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

export const DOCS_URL = 'https://docs.warmr.so/agents/connect'
export const CONNECT_URL = 'https://app.warmr.so/connect-agent'
export const DEFAULT_ENDPOINT = 'https://app.warmr.so/api/mcp'
export const PACKAGE_URL = '@warmr/cli'
export const VERSION = '0.2.0'
const SERVER = 'Contents/Resources/AgentMCP/warmr-mcp/warmr-mcp.mjs'
const WARMRCTL = 'Contents/MacOS/warmrctl'

// WARMR_APP_PATH replaces the default locations entirely, so tests and custom
// installs never fall through to /Applications by accident.
export function findApp(env = process.env) {
  const candidates = env.WARMR_APP_PATH
    ? [env.WARMR_APP_PATH]
    : ['/Applications/Warmr.app', join(homedir(), 'Applications', 'Warmr.app')]
  return candidates.find(app => existsSync(join(app, SERVER))) ?? null
}

export function localCommand(app, { readonly = false } = {}) {
  return [process.execPath, [
    join(app, SERVER),
    '--profile', readonly ? 'readonly' : 'full',
    ...(readonly ? [] : ['--allow-mutations']),
    '--warmrctl-path', join(app, WARMRCTL),
    '--app-path', app,
  ]]
}

export const MCP_HELP = `warmr mcp [--readonly] [--remote | --local] [--endpoint URL]
Runs a stdio MCP server for your agent.
  (default)   Use the Warmr app on this Mac if it is installed, otherwise the
              hosted connector when WARMR_TOKEN is set.
  --readonly  Local app: read-only tools only.
  --local     Use only the Warmr app on this Mac.
  --remote    Use only the hosted connector (needs WARMR_TOKEN).
  --endpoint  Hosted MCP URL (default WARMR_MCP_URL or ${DEFAULT_ENDPOINT}).
Setup guide: ${DOCS_URL}`

function fail(message, code = 2) {
  process.stderr.write(`warmr mcp: ${message}\n`)
  process.exitCode = code
}

export async function serve(argv, env = process.env) {
  const known = new Set(['--readonly', '--remote', '--local', '--help', '-h'])
  let endpoint = env.WARMR_MCP_URL || DEFAULT_ENDPOINT
  const seen = new Set()
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--endpoint' && argv[i + 1]) { endpoint = argv[++i]; continue }
    if (arg.startsWith('--endpoint=')) { endpoint = arg.slice(11); continue }
    if (!known.has(arg)) return fail(`unknown option ${arg}. Run warmr mcp --help.`)
    seen.add(arg)
  }
  if (seen.has('--help') || seen.has('-h')) { process.stderr.write(`${MCP_HELP}\n`); return }
  if (seen.has('--remote') && seen.has('--local')) return fail('choose --remote or --local, not both.')
  const token = env.WARMR_TOKEN
  const app = seen.has('--remote') ? null : findApp(env)
  if (app) return runLocal(app, { readonly: seen.has('--readonly') })
  if (seen.has('--local')) return fail(`the Warmr app was not found on this Mac. See ${DOCS_URL}`, 3)
  if (token) return bridge(endpoint, token)
  if (seen.has('--remote')) return fail(`set WARMR_TOKEN first. Create a connector token at ${CONNECT_URL}`, 3)
  fail(`the Warmr app was not found on this Mac and WARMR_TOKEN is not set.\n` +
    `Install the Warmr app, or create a connector token at ${CONNECT_URL} and set WARMR_TOKEN.\n` +
    `Setup guide: ${DOCS_URL}`, 3)
}

// Warmr 4.0.0 ships a bundled MCP server without warmr.accounts.list (4.0.1 has
// it). The bundled warmrctl answers `accounts list --json` on both, so the
// proxy below adds the tool to tools/list when the server lacks it and answers
// calls the server rejects as unknown. Every other frame passes through as is.
export const ACCOUNTS_LIST = 'warmr.accounts.list'
export const ACCOUNTS_LIST_TOOL = {
  name: ACCOUNTS_LIST,
  description: 'List the account lists in the Warmr app on this Mac (read-only).',
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}

// True when a tools/call reply means the server does not know the tool.
export function isUnknownTool(reply) {
  const text = reply?.error?.message ?? (reply?.result?.isError ? reply.result.content?.map(item => item?.text ?? '').join(' ') : null)
  if (text == null) return false
  return /unknown[ _]tool|tool not found|no such tool|not a known tool/i.test(text) ||
    ((reply.error?.code === -32601 || reply.error?.code === -32602) && text.includes(ACCOUNTS_LIST))
}

// Runs `warmrctl accounts list --json` and returns an MCP tools/call result.
export function accountsListFallback(app, { timeoutMs = 60000 } = {}) {
  return new Promise(resolve => {
    execFile(join(app, WARMRCTL), ['accounts', 'list', '--json'], { timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024 }, (error, stdout, stderr) => {
      const failed = text => resolve({ isError: true, content: [{ type: 'text', text }] })
      let envelope
      try { envelope = JSON.parse(stdout) } catch {
        const detail = String(stderr || error?.message || 'no output').trim().slice(-2000)
        return failed(`warmrctl accounts list failed: ${detail}`)
      }
      if (envelope?.error) return failed(envelope.error.message || JSON.stringify(envelope.error))
      const data = envelope && typeof envelope === 'object' && 'result' in envelope && 'jsonrpc' in envelope ? envelope.result : envelope
      if (error && data == null) return failed(`warmrctl accounts list failed (${error.code ?? error.message}).`)
      resolve({ content: [{ type: 'text', text: JSON.stringify(data) }] })
    })
  })
}

function runLocal(app, options) {
  const [command, args] = localCommand(app, options)
  const child = spawn(command, args, { stdio: ['pipe', 'pipe', 'inherit'] })
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP']
  const forward = signal => { if (child.exitCode === null && child.signalCode === null) child.kill(signal) }
  for (const signal of signals) process.on(signal, forward)
  const out = line => process.stdout.write(`${line}\n`)
  const key = id => JSON.stringify(id)
  const listing = new Set() // ids of tools/list requests
  const calls = new Set() // ids of tools/call warmr.accounts.list requests
  const pending = new Set()
  let native = null // whether the server lists warmr.accounts.list (null: unknown)
  const answer = id => {
    const task = accountsListFallback(app).then(result => out(JSON.stringify({ jsonrpc: '2.0', id, result })))
    pending.add(task)
    task.finally(() => pending.delete(task))
  }

  process.stdout.on('error', () => {})
  child.stdin.on('error', () => {})
  const input = createInterface({ input: process.stdin, crlfDelay: Infinity })
  input.on('line', line => {
    let message
    try { message = JSON.parse(line) } catch {}
    if (message && typeof message === 'object' && !Array.isArray(message) && message.id !== undefined && message.id !== null) {
      if (message.method === 'tools/list') listing.add(key(message.id))
      if (message.method === 'tools/call' && message.params?.name === ACCOUNTS_LIST) {
        if (native === false) return answer(message.id)
        calls.add(key(message.id))
      }
    }
    child.stdin.write(`${line}\n`)
  })
  input.on('close', () => child.stdin.end())

  createInterface({ input: child.stdout, crlfDelay: Infinity }).on('line', line => {
    let reply
    try { reply = JSON.parse(line) } catch {}
    const id = reply && typeof reply === 'object' && !Array.isArray(reply) && !('method' in reply) ? key(reply.id) : null
    if (id !== null && listing.delete(id) && Array.isArray(reply.result?.tools)) {
      const tools = reply.result.tools
      if (tools.some(tool => tool?.name === ACCOUNTS_LIST)) native = true
      else if (native !== true && !reply.result.nextCursor) {
        // Last page and the server never listed it: add it here.
        native = false
        return out(JSON.stringify({ ...reply, result: { ...reply.result, tools: [...tools, ACCOUNTS_LIST_TOOL] } }))
      }
    } else if (id !== null && calls.delete(id) && isUnknownTool(reply)) {
      native = false
      return answer(reply.id)
    }
    out(line)
  })

  return new Promise(resolve => {
    child.on('error', error => {
      fail(`could not start the Warmr MCP server (${error.code || error.message}).`, 5)
      input.close()
      resolve()
    })
    child.on('close', async (code, signal) => {
      while (pending.size) await Promise.allSettled([...pending])
      for (const name of signals) process.off(name, forward)
      input.close()
      process.stdin.destroy()
      if (signal) {
        process.kill(process.pid, signal)
        process.exitCode = 128 + ({ SIGHUP: 1, SIGINT: 2, SIGKILL: 9, SIGTERM: 15 }[signal] ?? 0)
      } else process.exitCode = code ?? 0
      resolve()
    })
  })
}

// Parses an SSE body into the JSON payloads of its `data:` events.
export function sseMessages(text) {
  const messages = []
  for (const block of text.split(/\r?\n\r?\n/)) {
    const data = block.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).replace(/^ /, '')).join('\n')
    if (data.trim()) messages.push(JSON.parse(data))
  }
  return messages
}

export function bridge(endpoint, token, { input = process.stdin, output = process.stdout, log = text => process.stderr.write(`${text}\n`) } = {}) {
  let session = null
  const write = message => output.write(`${JSON.stringify(message)}\n`)
  const redact = text => String(text).replaceAll(token, '[redacted]')
  const ids = message => (Array.isArray(message) ? message : [message])
    .filter(item => item && typeof item === 'object' && 'method' in item && item.id !== undefined && item.id !== null)
    .map(item => item.id)
  const errorFor = (message, code, text) => {
    const replies = ids(message).map(id => ({ jsonrpc: '2.0', id, error: { code, message: text } }))
    if (!replies.length) log(`warmr mcp: ${text}`)
    else if (Array.isArray(message)) write(replies)
    else write(replies[0])
  }

  async function forward(message) {
    let response
    try {
      response = await fetch(endpoint, {
        method: 'POST', redirect: 'error',
        headers: {
          authorization: `Bearer ${token}`, 'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          ...(session ? { 'mcp-session-id': session } : {}),
        },
        body: JSON.stringify(message),
      })
    } catch (error) {
      return errorFor(message, -32000, `Could not reach the hosted Warmr connector (${redact(error.cause?.code || error.message)}).`)
    }
    session = response.headers.get('mcp-session-id') || session
    let text
    try { text = await response.text() } catch { text = '' }
    let replies = []
    try {
      if ((response.headers.get('content-type') || '').includes('text/event-stream')) replies = sseMessages(text)
      else if (text.trim()) replies = [JSON.parse(text)]
    } catch {
      replies = []
    }
    // A JSON-RPC reply (result or error) passes through untouched, whatever the HTTP status.
    const rpc = replies.filter(reply => reply && typeof reply === 'object')
    if (rpc.length) return rpc.forEach(write)
    if (response.ok) return // 202 Accepted for notifications and client responses.
    if (response.status === 401 || response.status === 403) {
      return errorFor(message, -32001, `Hosted connector returned HTTP ${response.status}. Check WARMR_TOKEN or create a new connector token at ${CONNECT_URL}`)
    }
    errorFor(message, -32000, `Hosted connector returned HTTP ${response.status}.`)
  }

  const pending = new Set()
  const lines = createInterface({ input, crlfDelay: Infinity })
  lines.on('line', line => {
    if (!line.trim()) return
    let message
    try { message = JSON.parse(line) } catch {
      return write({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })
    }
    const task = forward(message).catch(error => errorFor(message, -32603, redact(error.message)))
    pending.add(task)
    task.finally(() => pending.delete(task))
  })
  output.on?.('error', () => {})
  return new Promise(resolve => lines.on('close', async () => {
    while (pending.size) await Promise.allSettled([...pending])
    resolve()
  }))
}

// One-shot call to the local app's MCP server, used by `warmr <noun> <verb>`.
// `names` lists tool names in order of preference; the first one the app lists
// is called. `build` receives that tool's input schema (when listed) and returns
// the arguments. Resolves { name, result }, or { missing: true } when the app
// offers none of the names.
export function callLocalTool(app, names, build, { readonly = false, timeoutMs = 120000 } = {}) {
  const candidates = [names].flat()
  const [command, argv] = localCommand(app, { readonly })
  return new Promise((resolve, reject) => {
    const child = spawn(command, argv, { stdio: ['pipe', 'pipe', 'pipe'] })
    let stderr = ''
    let settled = false
    const done = (error, value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      child.stdin.end()
      setTimeout(() => child.exitCode === null && child.kill('SIGTERM'), 2000).unref()
      error ? reject(error) : resolve(value)
    }
    const timer = setTimeout(() => done(new Error('The Warmr app did not answer in time.')), timeoutMs)
    child.on('error', error => done(new Error(`Could not start the Warmr app connection (${error.code || error.message}).`)))
    child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-4000) })
    child.on('exit', code => done(new Error(`The Warmr app connection stopped (exit ${code}). Make sure the Warmr app is open, then try again.${process.env.WARMR_DEBUG && stderr ? `\n${stderr.trim()}` : ''}`)))
    child.stdin.on('error', () => {})
    const send = message => child.stdin.write(`${JSON.stringify(message)}\n`)
    const listed = new Map()
    let pages = 0
    let queue = []
    let current = null
    const callNext = () => {
      current = queue.shift()
      if (!current) return done(null, { missing: true })
      let args
      try { args = build(current.schema) } catch (error) { return done(error) }
      send({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: current.name, arguments: args } })
    }
    const choose = () => {
      const found = candidates.find(name => listed.has(name))
      // Listed: call it. Not listed: the list may be incomplete, so try each name in turn.
      queue = found ? [{ name: found, schema: listed.get(found)?.inputSchema }] : candidates.map(name => ({ name }))
      callNext()
    }
    const list = cursor => send({ jsonrpc: '2.0', id: 'list', method: 'tools/list', params: cursor ? { cursor } : {} })
    createInterface({ input: child.stdout }).on('line', line => {
      let message
      try { message = JSON.parse(line) } catch { return }
      if (message.id === 1) {
        if (message.error) return done(new Error(message.error.message || 'Initialize failed.'))
        send({ jsonrpc: '2.0', method: 'notifications/initialized' })
        list()
      } else if (message.id === 'list') {
        for (const tool of Array.isArray(message.result?.tools) ? message.result.tools : []) {
          if (typeof tool?.name === 'string') listed.set(tool.name, tool)
        }
        if (message.result?.nextCursor && ++pages < 50) return list(message.result.nextCursor)
        choose()
      } else if (message.id === 2) {
        if (isUnknownTool(message)) {
          if (current.name === ACCOUNTS_LIST) return accountsListFallback(app).then(result => done(null, { name: ACCOUNTS_LIST, result }))
          return callNext()
        }
        if (message.error) return done(new Error(message.error.message || 'Tool call failed.'))
        done(null, { name: current.name, result: message.result })
      }
    })
    send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {
      protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'warmr-cli', version: VERSION },
    } })
  })
}

// Calls one tool by name with fixed arguments. Resolves the tool result.
export async function callLocal(app, name, args, options) {
  const reply = await callLocalTool(app, [name], () => args, options)
  if (reply.missing) return { isError: true, content: [{ type: 'text', text: `unknown tool: ${name}` }] }
  return reply.result
}
