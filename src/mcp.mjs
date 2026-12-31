// `warmr mcp`: a persistent stdio MCP server (newline-delimited JSON-RPC 2.0).
// It either runs the MCP server bundled in the Warmr Mac app, or bridges stdio
// to the hosted HTTP MCP endpoint. In this mode stdout carries only JSON-RPC
// frames. Every human-readable message goes to stderr.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

export const DOCS_URL = 'https://docs.warmr.so/agents/connect'
export const CONNECT_URL = 'https://app.warmr.so/connect-agent'
export const DEFAULT_ENDPOINT = 'https://app.warmr.so/api/mcp'
export const PACKAGE_URL = 'https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz'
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

function runLocal(app, options) {
  const [command, args] = localCommand(app, options)
  const child = spawn(command, args, { stdio: 'inherit' })
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP']
  const forward = signal => { if (child.exitCode === null && child.signalCode === null) child.kill(signal) }
  for (const signal of signals) process.on(signal, forward)
  return new Promise(resolve => {
    child.on('error', error => {
      fail(`could not start the Warmr MCP server (${error.code || error.message}).`, 5)
      resolve()
    })
    child.on('exit', (code, signal) => {
      for (const name of signals) process.off(name, forward)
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

// One-shot call to the local app's MCP server, used by `warmr accounts ...`.
export function callLocal(app, name, args, { readonly = false, timeoutMs = 120000 } = {}) {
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
    child.on('error', error => done(new Error(`Could not start the Warmr MCP server (${error.code || error.message}).`)))
    child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-4000) })
    child.on('exit', code => done(new Error(`The Warmr MCP server stopped (exit ${code}).${stderr ? `\n${stderr.trim()}` : ''}`)))
    child.stdin.on('error', () => {})
    const send = message => child.stdin.write(`${JSON.stringify(message)}\n`)
    createInterface({ input: child.stdout }).on('line', line => {
      let message
      try { message = JSON.parse(line) } catch { return }
      if (message.id === 1) {
        if (message.error) return done(new Error(message.error.message || 'Initialize failed.'))
        send({ jsonrpc: '2.0', method: 'notifications/initialized' })
        send({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name, arguments: args } })
      } else if (message.id === 2) {
        if (message.error) return done(new Error(message.error.message || 'Tool call failed.'))
        done(null, message.result)
      }
    })
    send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {
      protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'warmr-cli', version: '0.1.0' },
    } })
  })
}
