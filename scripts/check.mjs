import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { promisify } from 'node:util'

const tools = JSON.parse(readFileSync('src/tools.json', 'utf8'))
const reference = readFileSync('skills/warmr/reference.md', 'utf8')
const requests = []
const catalog = [{ name: 'warmr.handles.list', description: 'Local test catalog' }]
const server = createServer(async (req, res) => {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const body = Buffer.concat(chunks)
  if (req.method === 'PUT') {
    assert.equal(req.headers.authorization, undefined)
    assert.equal(req.headers['content-type'], 'video/mp4')
    assert.deepEqual(body, bytes)
    requests.push('PUT')
    return res.end()
  }
  assert.equal(req.method, 'POST')
  assert.equal(req.headers.accept, 'application/json, text/event-stream')
  assert.equal(req.headers['content-type'], 'application/json')
  if (req.headers.authorization === 'Bearer local-test-revoked') return res.writeHead(403).end()
  if (req.headers.authorization !== 'Bearer local-test') return res.writeHead(401).end()
  const { jsonrpc, id, method, params } = JSON.parse(body)
  assert.equal(jsonrpc, '2.0')
  requests.push(method === 'tools/call' ? params : method)
  let result = { protocolVersion: '2025-11-25' }
  if (method === 'tools/list') result = { tools: catalog }
  if (method === 'tools/call') {
    const data = params.name === 'warmr.clips.prepare'
      ? { upload_id: 'clip', content_type: 'video/mp4', put_url: `${endpoint}/private-test-path` }
      : { status: 'ok' }
    result = { structuredContent: data, content: [{ type: 'text', text: JSON.stringify(data) }] }
  }
  res.end(JSON.stringify({ jsonrpc, id, result }))
})
const bytes = Buffer.from([0, 1, 255, 99])
server.listen(0, '127.0.0.1')
try {
  await once(server, 'listening')
} catch (error) {
  if (!['EPERM', 'EACCES'].includes(error.code)) throw error
  console.log('Local sockets unavailable; using in-memory MCP server')
}
const local = server.listening
const endpoint = local ? `http://127.0.0.1:${server.address().port}` : 'https://test.invalid'
let invocation = 0
async function inMemory(args, token) {
  const { log, error } = console
  const { env, argv } = process
  const originalFetch = globalThis.fetch
  const result = { stdout: '', stderr: '' }
  try {
    process.env = { ...env, WARMR_TOKEN: token, WARMR_MCP_URL: endpoint }
    process.argv = [process.execPath, 'bin/warmr.mjs', ...args]
    console.log = text => { result.stdout += text }
    console.error = text => { result.stderr += text }
    globalThis.fetch = async (url, options) => {
      if (!server.listenerCount('request')) throw new Error('Offline')
      const request = new Request(url, options)
      const req = Object.assign(request.body, { method: request.method, headers: Object.fromEntries(request.headers) })
      return new Promise(resolve => server.emit('request', req, {
        status: 200,
        writeHead(status) { this.status = status; return this },
        end(body) { resolve(new Response(body, { status: this.status })) },
      }))
    }
    await import(`../bin/warmr.mjs?test=${++invocation}`)
    result.code = process.exitCode ?? 0
    return result
  } finally {
    Object.assign(console, { log, error })
    Object.assign(process, { argv, env, exitCode: 0 })
    globalThis.fetch = originalFetch
  }
}
async function run(args, code = 0, token = 'local-test', httpStatus) {
  const result = !local ? await inMemory(args, token) : await promisify(execFile)(process.execPath, ['bin/warmr.mjs', ...args], {
    env: { ...process.env, WARMR_TOKEN: token, WARMR_MCP_URL: endpoint }, timeout: 8000,
  }).catch(error => error)
  assert.equal(result.code ?? 0, code, result.stderr)
  if (httpStatus) {
    assert.ok(result.stderr.includes(`MCP HTTP ${httpStatus}`))
    assert.match(result.stderr, /connector token.*license/i)
    assert.ok(result.stderr.includes('https://app.warmr.so/connect-agent'))
  }
  assert.doesNotMatch(result.stdout + result.stderr, /local-test|private-test-path/)
  return result.stdout
}
const dir = mkdtempSync('.check-')
try {
  assert.equal(tools.length, 7)
  for (const tool of tools) {
    const help = await run([...tool.name.split('.').slice(1), '--help'])
    assert.ok(help.includes(tool.description) && reference.includes(tool.description))
    for (const key of Object.keys(tool.inputSchema.properties)) assert.ok(help.includes(`--${key.replaceAll('_', '-')}`))
  }
  console.log('PASS 7 tool descriptions, flags and skill reference')
  const status = ['setup', 'status', '--json']
  assert.equal(JSON.parse(await run(status, 3, '')).token_set, false)
  for (const [token, httpStatus] of [['local-test-invalid', 401], ['local-test-revoked', 403]]) {
    assert.equal(JSON.parse(await run(status, 4, token, httpStatus)).connected, false)
    await run(['handles', 'list', '--json'], 4, token, httpStatus)
  }
  assert.deepEqual(JSON.parse(await run(status)), { endpoint, token_set: true, connected: true, tools: [catalog[0].name] })
  assert.deepEqual(requests.splice(0), ['initialize', 'tools/list'])
  assert.deepEqual(JSON.parse(await run(['tools', '--json'])), catalog)
  assert.deepEqual(JSON.parse(await run(['tools', '--json'], 0, '')), tools)
  assert.deepEqual(JSON.parse(await run(['handles', 'list', '--json'])), { status: 'ok' })
  assert.deepEqual(requests.splice(0), ['tools/list', { name: 'warmr.handles.list', arguments: {} }])
  console.log('PASS setup status, online and offline tools, tools/call')
  writeFileSync(`${dir}/sample.mp4`, bytes)
  const args = { filename: 'sample.mp4', account_id: 'account', size_bytes: bytes.length, checksum_sha256: createHash('sha256').update(bytes).digest('hex') }
  await run(['clips', 'upload', `${dir}/sample.mp4`, '--account-id', 'account'])
  assert.deepEqual(requests.splice(0), [{ name: 'warmr.clips.prepare', arguments: args }, 'PUT', { name: 'warmr.clips.confirm', arguments: { upload_id: 'clip' } }])
  await run(['call', 'warmr.clips.prepare', JSON.stringify(args), '--json'])
  console.log('PASS checksum, credential-free PUT, confirm and URL redaction')
} finally {
  rmSync(dir, { recursive: true })
  if (local) server.close()
  if (local) await once(server, 'close')
  server.removeAllListeners('request')
}
assert.equal(JSON.parse(await run(['setup', 'status', '--json'], 5)).connected, false)
console.log('PASS setup exit codes 0, 3, 4 and 5')
