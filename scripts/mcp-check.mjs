// Tests for `warmr mcp` (local app launcher and hosted bridge) and `warmr accounts ...`.
import assert from 'node:assert/strict'
import { execFile, spawn } from 'node:child_process'
import { once } from 'node:events'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline'

const bin = resolve('bin/warmr.mjs')
const root = mkdtempSync(join(tmpdir(), 'warmr-mcp-check-'))
const app = join(root, 'Warmr.app')
const serverDir = join(app, 'Contents/Resources/AgentMCP/warmr-mcp')
mkdirSync(serverDir, { recursive: true })
mkdirSync(join(app, 'Contents/MacOS'), { recursive: true })
// A stand-in for the bundled warmrctl: prints a JSON-RPC envelope like the real one.
writeFileSync(join(app, 'Contents/MacOS/warmrctl'), `#!${process.execPath}
if (process.argv.slice(2).join(' ') !== 'accounts list --json') { process.stderr.write('bad args'); process.exit(64) }
if (process.env.FAKE_WARMRCTL_FAIL) { process.stdout.write(JSON.stringify({ id: 1, jsonrpc: '2.0', error: { code: -1, message: 'Warmr is not running.' } })); process.exit(1) }
process.stdout.write(JSON.stringify({ id: 'x', jsonrpc: '2.0', result: { schema: '1.0', lists: [{ id: 'L1', name: 'Main', handles: ['@one'] }] } }) + '\\n')
`)
chmodSync(join(app, 'Contents/MacOS/warmrctl'), 0o755)
// A stand-in for the app's bundled server: newline-delimited JSON-RPC over stdio.
writeFileSync(join(serverDir, 'warmr-mcp.mjs'), `
import { createInterface } from 'node:readline'
const argv = process.argv.slice(1)
const send = m => process.stdout.write(JSON.stringify(m) + '\\n')
process.stderr.write('[fake] started\\n')
process.on('SIGTERM', () => { process.stderr.write('[fake] SIGTERM\\n'); process.exit(0) })
createInterface({ input: process.stdin }).on('line', line => {
  const m = JSON.parse(line)
  if (m.method === 'initialize') return send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: m.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'fake' }, argv } })
  if (m.method === 'test/exit') process.exit(7)
  // FAKE_V400 mimics Warmr 4.0.0: no warmr.accounts.list tool. tools/list has two pages.
  if (m.method === 'tools/list') {
    if (!m.params?.cursor) return send({ jsonrpc: '2.0', id: m.id, result: { tools: [{ name: 'warmr.status' }], nextCursor: 'p2' } })
    const tools = [{ name: 'warmr.accounts.detect' }, ...(process.env.FAKE_V400 ? [] : [{ name: 'warmr.accounts.list' }])]
    return send({ jsonrpc: '2.0', id: m.id, result: { tools } })
  }
  if (m.method === 'tools/call' && process.env.FAKE_V400 && m.params.name.startsWith('warmr.accounts.')) {
    return send({ jsonrpc: '2.0', id: m.id, result: { isError: true, content: [{ type: 'text', text: 'unknown tool: ' + m.params.name }] } })
  }
  if (m.method === 'tools/call') {
    const data = { name: m.params.name, arguments: m.params.arguments, argv }
    if (m.params.arguments.handle === 'slow') return
    if (m.params.arguments.handle === 'fail') return send({ jsonrpc: '2.0', id: m.id, result: { isError: true, content: [{ type: 'text', text: 'No such account.' }] } })
    return send({ jsonrpc: '2.0', id: m.id, result: { structuredContent: data, content: [{ type: 'text', text: JSON.stringify(data) }] } })
  }
  if (m.id !== undefined) send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } })
})
process.stdin.on('end', () => process.exit(0))
`)

const expectedArgs = readonly => [
  join(serverDir, 'warmr-mcp.mjs'), '--profile', readonly ? 'readonly' : 'full',
  ...(readonly ? [] : ['--allow-mutations']),
  '--warmrctl-path', join(app, 'Contents/MacOS/warmrctl'), '--app-path', app,
]
const baseEnv = { ...process.env, WARMR_TOKEN: '', WARMR_APP_PATH: join(root, 'missing.app'), WARMR_MCP_URL: 'http://127.0.0.1:9/unused' }

// Starts `warmr mcp`, returns helpers to send frames and read every stdout line as JSON.
function startMcp(args, env) {
  const child = spawn(process.execPath, [bin, 'mcp', ...args], { env: { ...baseEnv, ...env }, stdio: ['pipe', 'pipe', 'pipe'] })
  const frames = []
  const waiters = []
  let stderr = ''
  child.stderr.on('data', chunk => { stderr += chunk })
  createInterface({ input: child.stdout }).on('line', line => {
    frames.push(JSON.parse(line)) // Throws on any non-JSON stdout byte.
    waiters.splice(0).forEach(wake => wake())
  })
  const exit = once(child, 'exit')
  return {
    child, frames, exit,
    get stderr() { return stderr },
    send: message => child.stdin.write(`${typeof message === 'string' ? message : JSON.stringify(message)}\n`),
    async waitFor(count) {
      const deadline = Date.now() + 8000
      while (frames.length < count) {
        if (Date.now() > deadline) throw new Error(`Timed out waiting for ${count} frames; got ${JSON.stringify(frames)}\n${stderr}`)
        await new Promise(wake => { waiters.push(wake); setTimeout(wake, 200) })
      }
      return frames
    },
  }
}
const initialize = id => ({ jsonrpc: '2.0', id, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 't', version: '1' } } })

function cli(args, env) {
  return new Promise(done => execFile(process.execPath, [bin, ...args], { env: { ...baseEnv, ...env }, timeout: 15000 },
    (error, stdout, stderr) => done({ code: error?.code ?? 0, stdout, stderr })))
}

try {
  // Local app: full profile with mutations, ids preserved, notifications pass, stderr stays off stdout.
  for (const readonly of [false, true]) {
    const mcp = startMcp(readonly ? ['--readonly'] : [], { WARMR_APP_PATH: app, WARMR_TOKEN: 'local-test' })
    mcp.send(initialize('a-1'))
    mcp.send({ jsonrpc: '2.0', method: 'notifications/initialized' })
    mcp.send({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'warmr.accounts.list', arguments: {} } })
    const [init, call] = await mcp.waitFor(2)
    assert.equal(init.id, 'a-1')
    assert.deepEqual(init.result.argv, expectedArgs(readonly))
    assert.equal(call.id, 2)
    assert.equal(call.result.structuredContent.name, 'warmr.accounts.list')
    mcp.child.stdin.end()
    assert.deepEqual(await mcp.exit, [0, null])
    assert.match(mcp.stderr, /\[fake\] started/)
    assert.equal(mcp.frames.length, 2)
  }
  console.log('PASS local app launch flags (full and readonly), ids, notifications, clean stdout')

  {
    const mcp = startMcp([], { WARMR_APP_PATH: app })
    mcp.send(initialize(1))
    await mcp.waitFor(1)
    mcp.send({ jsonrpc: '2.0', id: 9, method: 'test/exit' })
    assert.deepEqual(await mcp.exit, [7, null])
  }
  {
    const mcp = startMcp([], { WARMR_APP_PATH: app })
    mcp.send(initialize(1))
    await mcp.waitFor(1)
    mcp.child.kill('SIGTERM')
    assert.deepEqual(await mcp.exit, [0, null])
    assert.match(mcp.stderr, /\[fake\] SIGTERM/)
  }
  console.log('PASS exit code and SIGTERM forwarded to the local server')

  // Warmr 4.0.1: the server lists warmr.accounts.list itself; the proxy adds nothing.
  {
    const mcp = startMcp([], { WARMR_APP_PATH: app })
    mcp.send(initialize(1))
    mcp.send({ jsonrpc: '2.0', id: 'l1', method: 'tools/list' })
    mcp.send({ jsonrpc: '2.0', id: 'l2', method: 'tools/list', params: { cursor: 'p2' } })
    await mcp.waitFor(3)
    const byId = Object.fromEntries(mcp.frames.map(frame => [frame.id, frame]))
    assert.deepEqual(byId.l1.result, { tools: [{ name: 'warmr.status' }], nextCursor: 'p2' })
    assert.deepEqual(byId.l2.result.tools.map(tool => tool.name), ['warmr.accounts.detect', 'warmr.accounts.list'])
    mcp.child.stdin.end()
    assert.deepEqual(await mcp.exit, [0, null])
  }
  // Warmr 4.0.0: the proxy lists the tool on the last page and answers it through warmrctl,
  // in full and readonly mode, both after tools/list and without one.
  for (const readonly of [false, true]) {
    for (const listFirst of [true, false]) {
      const mcp = startMcp(readonly ? ['--readonly'] : [], { WARMR_APP_PATH: app, FAKE_V400: '1' })
      mcp.send(initialize(1))
      mcp.send({ jsonrpc: '2.0', method: 'notifications/initialized' })
      let count = 1
      if (listFirst) {
        mcp.send({ jsonrpc: '2.0', id: 'l1', method: 'tools/list', params: {} })
        mcp.send({ jsonrpc: '2.0', id: 'l2', method: 'tools/list', params: { cursor: 'p2' } })
        count += 2
      }
      mcp.send({ jsonrpc: '2.0', id: 'c', method: 'tools/call', params: { name: 'warmr.accounts.list', arguments: {} } })
      mcp.send({ jsonrpc: '2.0', id: 'other', method: 'tools/call', params: { name: 'warmr.status', arguments: {} } })
      mcp.send({ jsonrpc: '2.0', id: 'add', method: 'tools/call', params: { name: 'warmr.accounts.add', arguments: {} } })
      count += 3
      await mcp.waitFor(count)
      const byId = Object.fromEntries(mcp.frames.map(frame => [frame.id, frame]))
      if (listFirst) {
        assert.deepEqual(byId.l1.result, { tools: [{ name: 'warmr.status' }], nextCursor: 'p2' })
        const tools = byId.l2.result.tools
        assert.deepEqual(tools.map(tool => tool.name), ['warmr.accounts.detect', 'warmr.accounts.list'])
        assert.equal(tools[1].annotations.readOnlyHint, true)
        assert.equal(tools[1].inputSchema.type, 'object')
      }
      assert.equal(byId.c.jsonrpc, '2.0')
      assert.deepEqual(byId.c.result.content.map(item => item.type), ['text'])
      assert.deepEqual(JSON.parse(byId.c.result.content[0].text), { schema: '1.0', lists: [{ id: 'L1', name: 'Main', handles: ['@one'] }] })
      assert.equal(byId.other.result.structuredContent.name, 'warmr.status')
      assert.match(byId.add.result.content[0].text, /unknown tool: warmr\.accounts\.add/)
      mcp.child.stdin.end()
      assert.deepEqual(await mcp.exit, [0, null])
      assert.equal(mcp.frames.length, count)
    }
  }
  {
    const mcp = startMcp([], { WARMR_APP_PATH: app, FAKE_V400: '1', FAKE_WARMRCTL_FAIL: '1' })
    mcp.send(initialize(1))
    mcp.send({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'warmr.accounts.list', arguments: {} } })
    const [, reply] = await mcp.waitFor(2)
    assert.equal(reply.result.isError, true)
    assert.match(reply.result.content[0].text, /Warmr is not running/)
    mcp.send({ jsonrpc: '2.0', id: 9, method: 'test/exit' })
    assert.deepEqual(await mcp.exit, [7, null])
  }
  console.log('PASS warmr.accounts.list: native on 4.0.1; listed and answered through warmrctl on 4.0.0 (full, readonly, paginated)')

  // Neither app nor token: clear stderr, nothing on stdout.
  for (const args of [[], ['--local'], ['--remote']]) {
    const mcp = startMcp(args, {})
    mcp.child.stdin.end()
    const [code] = await mcp.exit
    assert.equal(code, 3)
    assert.equal(mcp.frames.length, 0)
    assert.match(mcp.stderr, /docs\.warmr\.so\/agents\/connect|connect-agent/)
  }
  {
    const mcp = startMcp(['--bogus'], {})
    assert.equal((await mcp.exit)[0], 2)
    assert.equal(mcp.frames.length, 0)
  }
  console.log('PASS missing app and token, unknown option: stderr only, exit 3 and 2')

  // Hosted bridge.
  const seen = []
  const sessions = []
  const http = createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    assert.equal(req.method, 'POST')
    assert.equal(req.headers.accept, 'application/json, text/event-stream')
    if (req.headers.authorization !== 'Bearer local-test') return res.writeHead(401).end()
    const message = JSON.parse(body)
    seen.push(message.method)
    if (message.id === undefined) return res.writeHead(202).end()
    if (message.method === 'initialize') {
      return res.writeHead(200, { 'content-type': 'application/json', 'mcp-session-id': 's-1' })
        .end(JSON.stringify({ jsonrpc: '2.0', id: message.id, result: { protocolVersion: '2025-11-25', serverInfo: { name: 'hosted' } } }))
    }
    if (message.method === 'tools/list') sessions.push(req.headers['mcp-session-id'])
    if (message.method === 'tools/list') {
      return res.writeHead(200, { 'content-type': 'text/event-stream' })
        .end(`event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', id: message.id, result: { tools: [{ name: 'warmr.handles.list' }] } })}\n\n`)
    }
    if (message.method === 'boom') return res.writeHead(500).end('oops')
    if (message.params?.name === 'warmr.handles.list') {
      return res.writeHead(200, { 'content-type': 'application/json' })
        .end(JSON.stringify({ jsonrpc: '2.0', id: message.id, result: { structuredContent: { handles: [] }, content: [] } }))
    }
    res.writeHead(200, { 'content-type': 'application/json' })
      .end(JSON.stringify({ jsonrpc: '2.0', id: message.id, error: { code: -32602, message: 'Unknown tool' } }))
  })
  let listening = true
  http.listen(0, '127.0.0.1')
  try { await once(http, 'listening') } catch { listening = false }
  if (listening) {
    const url = `http://127.0.0.1:${http.address().port}/api/mcp`
    for (const args of [[], ['--remote', '--endpoint', url]]) {
      seen.length = 0
      const mcp = startMcp(args, { WARMR_TOKEN: 'local-test', WARMR_MCP_URL: url, ...(args.length ? { WARMR_APP_PATH: app } : {}) })
      mcp.send(initialize('init'))
      await mcp.waitFor(1)
      mcp.send({ jsonrpc: '2.0', method: 'notifications/initialized' })
      mcp.send({ jsonrpc: '2.0', id: 'list', method: 'tools/list' })
      await mcp.waitFor(2)
      mcp.send({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'nope', arguments: {} } })
      await mcp.waitFor(3)
      mcp.send({ jsonrpc: '2.0', id: 4, method: 'boom' })
      mcp.send('not json')
      mcp.child.stdin.end()
      assert.deepEqual(await mcp.exit, [0, null])
      const byId = Object.fromEntries(mcp.frames.map(frame => [frame.id, frame]))
      assert.equal(byId.init.result.serverInfo.name, 'hosted')
      assert.equal(byId.list.result.tools[0].name, 'warmr.handles.list')
      assert.deepEqual(byId[3].error, { code: -32602, message: 'Unknown tool' })
      assert.equal(byId[4].error.code, -32000)
      assert.equal(byId.null.error.code, -32700)
      assert.equal(mcp.frames.length, 5)
      assert.deepEqual(seen, ['initialize', 'notifications/initialized', 'tools/list', 'tools/call', 'boom'])
      assert.equal(sessions.pop(), 's-1')
      assert.doesNotMatch(JSON.stringify(mcp.frames) + mcp.stderr, /local-test/)
    }
    {
      const mcp = startMcp(['--remote'], { WARMR_TOKEN: 'local-test-bad', WARMR_MCP_URL: url })
      mcp.send(initialize(5))
      const [reply] = await mcp.waitFor(1)
      assert.equal(reply.id, 5)
      assert.equal(reply.error.code, -32001)
      assert.match(reply.error.message, /HTTP 401.*connect-agent/)
      mcp.send({ jsonrpc: '2.0', method: 'notifications/initialized' })
      mcp.child.stdin.end()
      assert.deepEqual(await mcp.exit, [0, null])
      assert.equal(mcp.frames.length, 1)
      assert.doesNotMatch(JSON.stringify(mcp.frames) + mcp.stderr, /local-test-bad/)
    }
    console.log('PASS hosted bridge: ids, notifications, SSE, session header, JSON-RPC errors, HTTP 401/500, parse error')

    const hosted = await cli(['accounts', 'list', '--json'], { WARMR_TOKEN: 'local-test', WARMR_MCP_URL: url })
    assert.equal(hosted.code, 0, hosted.stderr)
    assert.match(hosted.stderr, /hosted connector/)
    assert.deepEqual(JSON.parse(hosted.stdout), { handles: [] })
    console.log('PASS accounts list falls back to the hosted connector without the app')
    http.close()
  } else console.log('SKIP hosted bridge: local sockets unavailable')

  // CLI accounts commands routed to the local app.
  const list = await cli(['accounts', 'list', '--json'], { WARMR_APP_PATH: app })
  assert.equal(list.code, 0, list.stderr)
  const listed = JSON.parse(list.stdout)
  assert.equal(listed.name, 'warmr.accounts.list')
  assert.deepEqual(listed.argv, expectedArgs(true))
  const add = JSON.parse((await cli(['accounts', 'add', '--list-id', 'L1', '--handle', '@one', '--handle', 'two', '--dry-run'], { WARMR_APP_PATH: app })).stdout)
  assert.deepEqual(add.arguments, { listId: 'L1', handles: ['@one', 'two'], dryRun: true })
  assert.deepEqual(add.argv, expectedArgs(false))
  const remove = JSON.parse((await cli(['accounts', 'remove', '--handle', '@one', '--platform', 'tiktok'], { WARMR_APP_PATH: app })).stdout)
  assert.deepEqual(remove, { name: 'warmr.accounts.remove', arguments: { handle: '@one', platform: 'tiktok' }, argv: expectedArgs(false) })
  const failed = await cli(['accounts', 'remove', '--handle', 'fail'], { WARMR_APP_PATH: app })
  assert.equal(failed.code, 1)
  assert.match(failed.stderr, /No such account/)
  assert.equal((await cli(['accounts', 'remove'], { WARMR_APP_PATH: app })).code, 2)
  assert.equal((await cli(['accounts', 'remove', '--handle', 'a', '--handle', 'b'], { WARMR_APP_PATH: app })).code, 2)
  assert.equal((await cli(['accounts', 'remove', '--handle', 'x', '--platform', 'myspace'], { WARMR_APP_PATH: app })).code, 2)
  const old = await cli(['accounts', 'list', '--json'], { WARMR_APP_PATH: app, FAKE_V400: '1' })
  assert.equal(old.code, 0, old.stderr)
  assert.deepEqual(JSON.parse(old.stdout), { schema: '1.0', lists: [{ id: 'L1', name: 'Main', handles: ['@one'] }] })
  const oldFail = await cli(['accounts', 'list'], { WARMR_APP_PATH: app, FAKE_V400: '1', FAKE_WARMRCTL_FAIL: '1' })
  assert.equal(oldFail.code, 1)
  assert.match(oldFail.stderr, /Warmr is not running/)
  const oldAdd = await cli(['accounts', 'add', '--list-id', 'L1', '--handle', 'x'], { WARMR_APP_PATH: app, FAKE_V400: '1' })
  assert.equal(oldAdd.code, 1)
  assert.match(oldAdd.stderr, /4\.0\.1/)
  const missing = await cli(['accounts', 'list'], {})
  assert.equal(missing.code, 3)
  assert.equal(missing.stdout, '')
  assert.match(missing.stderr, /Warmr app was not found/)
  console.log('PASS accounts list, add and remove through the local app; errors and exit codes')

  // Coming in v4.0.1: add-everywhere and incubate.
  const everywhere = JSON.parse((await cli(['accounts', 'add-everywhere', '--handle', '@brand', '--phone', 'iPhone 15', '--dry-run'], { WARMR_APP_PATH: app })).stdout)
  assert.deepEqual(everywhere, { name: 'warmr.accounts.add_handle_everywhere', arguments: { handle: '@brand', phone: 'iPhone 15', dryRun: true }, argv: expectedArgs(false) })
  assert.equal((await cli(['accounts', 'add-everywhere', '--handle', 'x', '--platform', 'tiktok'], { WARMR_APP_PATH: app })).code, 2)
  assert.equal((await cli(['accounts', 'add-everywhere', '--handle', 'a', '--handle', 'b'], { WARMR_APP_PATH: app })).code, 2)
  const incubate = JSON.parse((await cli(['accounts', 'incubate', '--handle', '@brand', '--platform', 'tiktok', '--platform', 'instagram', '--timezone', 'America/New_York', '--facebook-name', 'Brand Co', '--dry-run'], { WARMR_APP_PATH: app })).stdout)
  assert.deepEqual(incubate, { name: 'warmr.accounts.incubate', arguments: { handle: '@brand', platforms: ['tiktok', 'instagram'], timezone: 'America/New_York', facebookName: 'Brand Co', dryRun: true }, argv: expectedArgs(false) })
  assert.deepEqual(JSON.parse((await cli(['accounts', 'incubate', '--handle', 'solo'], { WARMR_APP_PATH: app })).stdout).arguments, { handle: 'solo' })
  assert.equal((await cli(['accounts', 'incubate'], { WARMR_APP_PATH: app })).code, 2)
  assert.equal((await cli(['accounts', 'incubate', '--handle', 'x', '--platform', 'tiktok', '--platform', 'myspace'], { WARMR_APP_PATH: app })).code, 2)
  assert.equal((await cli(['accounts', 'remove', '--handle', 'x', '--platform', 'tiktok', '--platform', 'instagram'], { WARMR_APP_PATH: app })).code, 2)
  // Hosted tools still take --platform once.
  assert.equal((await cli(['handles', 'register', '--platform', 'tiktok', '--platform', 'instagram', '--username', 'a', '--phone-id', 'p'], {})).code, 2)
  for (const name of ['add-everywhere', 'incubate']) {
    const shown = await cli(['accounts', name, '--help'], {})
    assert.match(shown.stdout, /Coming in Warmr v4\.0\.1\./)
    assert.doesNotMatch(shown.stdout, /warmr\.accounts\.|warmrctl|Claude|MCP|dryRun/)
  }
  assert.match((await cli(['--help'], {})).stdout, /accounts incubate --handle <name> \(coming in v4\.0\.1\)/)
  const docs = readFileSync('docs/cli.md', 'utf8')
  for (const row of ['`warmr accounts add-everywhere --handle <name>` | Coming in v4.0.1.', '`warmr accounts incubate --handle <name>` | Coming in v4.0.1.']) assert.ok(docs.includes(row), row)
  assert.doesNotMatch(docs, /add_handle_everywhere|accounts\.incubate/)
  // Incubation gets a long timeout; callLocal honours it.
  assert.match(readFileSync(bin, 'utf8'), /name: 'warmr\.accounts\.incubate'[^\n]*timeoutMs: 15 \* 60 \* 1000/)
  const { callLocal } = await import('../src/mcp.mjs')
  await assert.rejects(callLocal(app, 'test.slow', { handle: 'slow' }, { timeoutMs: 300 }), /did not answer in time/)
  console.log('PASS accounts add-everywhere and incubate (v4.0.1): arguments, validation, help, docs, long timeout')

  const attach = await cli(['attach'], {})
  assert.match(attach.stdout, /claude mcp add --scope user warmr -- npx -y https:\/\/github\.com\/dylanpakd-cyber\/warmr-cli\/archive\/refs\/heads\/main\.tar\.gz mcp/)
  assert.match(attach.stdout, /codex mcp add warmr -- npx -y \S+ mcp/)
  console.log('PASS attach prints client commands')

  // Customer-facing setup prompts.
  const url = 'https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz'
  const combined = readFileSync('clients/setup-prompts.md', 'utf8')
  const readme = readFileSync('README.md', 'utf8')
  const banned = /phone farm|shadowban|scheduler|ignore (all |any )?(previous|prior)|AgentMCP|\/Applications|Contents\/|warmrctl|--allow-mutations|urgent|immediately|\bocr\b|screenshot|\bgpt|claude-(opus|sonnet|haiku)|youtube|linkedin|twitter/i
  for (const name of ['claude-code', 'codex', 'grok-bot', 'general']) {
    const text = readFileSync(`clients/setup/${name}.md`, 'utf8')
    const prompt = text.match(/```text\n([\s\S]*?)```/)[1]
    assert.ok(combined.includes(prompt), `${name} prompt is out of date in setup-prompts.md; run node scripts/generate.mjs`)
    assert.match(prompt, /^I'm setting up Warmr, my own app on my Mac/)
    for (const needle of ['dylanpakd-cyber/warmr-cli', 'https://docs.warmr.so/agents/connect', `npx -y ${url} accounts list`, 'warmr.accounts.list', 'reload']) {
      assert.ok(prompt.includes(needle), `${name} prompt lacks ${needle}`)
    }
    assert.doesNotMatch(text, banned, name)
    assert.doesNotMatch(prompt, /Bearer [A-Za-z0-9_-]{16,}/, name)
  }
  assert.match(readFileSync('clients/setup/claude-code.md', 'utf8'), new RegExp(`claude mcp add --scope user warmr -- npx -y ${url.replaceAll('.', '\\.')} mcp`))
  assert.match(readFileSync('clients/setup/codex.md', 'utf8'), new RegExp(`codex mcp add warmr -- npx -y ${url.replaceAll('.', '\\.')} mcp`))
  for (const needle of ['npm install -g', 'https://app.warmr.so/api/mcp', 'https://app.warmr.so/connect-agent']) assert.ok(readFileSync('clients/setup/grok-bot.md', 'utf8').includes(needle), needle)
  for (const needle of ['npx', url, 'https://app.warmr.so/api/mcp']) assert.ok(readFileSync('clients/setup/general.md', 'utf8').includes(needle), needle)
  assert.doesNotMatch(combined + readme, banned)
  assert.doesNotMatch(readme, /once the repository is public/i)
  assert.ok(readme.includes(`npx -y ${url} mcp`))
  console.log('PASS setup prompts: in sync, first person, verify step, CLI fallback, no internal or banned wording')
} finally {
  rmSync(root, { recursive: true, force: true })
}
