// Tests for the `warmr <noun> <verb>` commands that run through the Warmr app on this Mac.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { COMMANDS, GROUPS } from '../src/commands.mjs'

const bin = resolve('bin/warmr.mjs')
const root = mkdtempSync(join(tmpdir(), 'warmr-commands-check-'))
const app = join(root, 'Warmr.app')
const serverDir = join(app, 'Contents/Resources/AgentMCP/warmr-mcp')
mkdirSync(serverDir, { recursive: true })
mkdirSync(join(app, 'Contents/MacOS'), { recursive: true })
writeFileSync(join(app, 'Contents/MacOS/warmrctl'), `#!${process.execPath}\nprocess.exit(64)\n`)
chmodSync(join(app, 'Contents/MacOS/warmrctl'), 0o755)
// A stand-in for the app's bundled server.
// FAKE_TOOLS: JSON list of tools to list (default: none, so every call goes by name).
// FAKE_UNKNOWN: comma-separated names answered as unknown tools. FAKE_FULL_ONLY: names only the full profile offers.
writeFileSync(join(serverDir, 'warmr-mcp.mjs'), `
import { createInterface } from 'node:readline'
const argv = process.argv.slice(1)
const profile = argv[argv.indexOf('--profile') + 1]
const send = m => process.stdout.write(JSON.stringify(m) + '\\n')
const listed = JSON.parse(process.env.FAKE_TOOLS || '[]')
const unknown = new Set((process.env.FAKE_UNKNOWN || '').split(',').filter(Boolean))
const fullOnly = new Set((process.env.FAKE_FULL_ONLY || '').split(',').filter(Boolean))
const offered = name => !unknown.has(name) && (profile === 'full' || !fullOnly.has(name))
createInterface({ input: process.stdin }).on('line', line => {
  const m = JSON.parse(line)
  if (m.method === 'initialize') return send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: m.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'fake' } } })
  if (m.method === 'tools/list') {
    const tools = listed.filter(tool => offered(tool.name))
    if (!m.params?.cursor) return send({ jsonrpc: '2.0', id: m.id, result: { tools: tools.slice(0, 1), nextCursor: 'p2' } })
    return send({ jsonrpc: '2.0', id: m.id, result: { tools: tools.slice(1) } })
  }
  if (m.method === 'tools/call') {
    if (!offered(m.params.name)) return send({ jsonrpc: '2.0', id: m.id, result: { isError: true, content: [{ type: 'text', text: 'unknown tool: ' + m.params.name }] } })
    const data = { name: m.params.name, arguments: m.params.arguments, profile }
    return send({ jsonrpc: '2.0', id: m.id, result: { structuredContent: data, content: [{ type: 'text', text: JSON.stringify(data) }] } })
  }
  if (m.id !== undefined) send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } })
})
process.stdin.on('end', () => process.exit(0))
`)

const baseEnv = { ...process.env, WARMR_TOKEN: '', WARMR_APP_PATH: app, WARMR_MCP_URL: 'http://127.0.0.1:9/unused' }
function cli(args, env = {}) {
  return new Promise(done => execFile(process.execPath, [bin, ...args], { env: { ...baseEnv, ...env }, timeout: 15000 },
    (error, stdout, stderr) => done({ code: error?.code ?? 0, stdout, stderr })))
}
async function call(args, env) {
  const result = await cli(args, env)
  assert.equal(result.code, 0, `${args.join(' ')}: ${result.stderr}`)
  return JSON.parse(result.stdout)
}
const tool = (name, properties = {}) => ({ name, inputSchema: { type: 'object', properties, additionalProperties: false } })
const tools = list => ({ FAKE_TOOLS: JSON.stringify(list) })
// Customer-facing text never shows how Warmr works inside.
const internals = /warmrctl|\budid\b|\bmcp\b|claude|session|screen read|\bocr\b|scheduler|shadowban|phone farm|template id|\/Applications|dryRun|camel|egg|youtube|linkedin|\bx\.com\b|\bwarmr\.[a-z]+\.[a-z]/i

try {
  // Required command set from the 0.2.0 brief.
  const required = ['accounts list', 'accounts add', 'accounts remove', 'accounts add-everywhere', 'accounts incubate',
    'warmup list', 'warmup start', 'warmup stop', 'warmup pause', 'warmup resume', 'warmup schedule', 'clips drop', 'clips status',
    'schedule list', 'schedule import', 'schedule template', 'phones status', 'permissions status', 'permissions allow',
    'proxies list', 'proxies assign', 'app navigate', 'status']
  for (const action of required) assert.ok(COMMANDS[action], `missing ${action}`)
  // Every service tool of the Warmr 4.0.1 app has a command.
  const appTools = ['accounts.list', 'accounts.add', 'accounts.add_handle_everywhere', 'accounts.create_list', 'accounts.update', 'accounts.remove', 'accounts.incubate',
    'incubation.list', 'incubation.pause', 'incubation.resume', 'incubation.abort', 'incubation.reset', 'incubation.set_schedule',
    'routines.list', 'routines.update', 'routines.run', 'routines.stop', 'autopilot.status', 'autopilot.pause', 'autopilot.resume',
    'clips.drop', 'clips.status', 'phones.status', 'permissions.status', 'permissions.allow',
    'proxies.list', 'proxies.create', 'proxies.update', 'proxies.delete', 'proxies.assign', 'proxies.unassign',
    'settings.list', 'settings.get', 'settings.set', 'app.navigate', 'status',
    'schedule.list', 'schedule.import', 'schedule.template', 'schedule.edit', 'schedule.retry', 'schedule.cancel', 'schedule.dismiss', 'schedule.staged', 'schedule.post_now',
    'templates.list', 'templates.describe', 'runs.list', 'runs.get', 'thread.list', 'thread.start', 'thread.stop', 'configs.list',
    'devices.list', 'doctor', 'setup.status', 'diagnose', 'events.tail'].map(name => `warmr.${name}`)
  const mirrored = new Set(Object.values(COMMANDS).flatMap(command => command.tools))
  for (const name of appTools) assert.ok(mirrored.has(name), `no command for ${name}`)

  // warmr help lists every command, grouped by noun, without internals.
  const help = await cli(['help'])
  assert.equal(help.code, 0)
  const nouns = GROUPS.map(([noun]) => noun)
  for (const action of Object.keys(COMMANDS)) {
    assert.ok(help.stdout.includes(`warmr ${action}`), `help lacks ${action}`)
    if (action !== 'status') assert.ok(nouns.includes(action.split(' ')[0]), `${action} has no group`)
  }
  let last = -1
  for (const [, title] of GROUPS) {
    const at = help.stdout.indexOf(`\n${title}\n`)
    assert.ok(at > last, `group ${title} out of order`)
    last = at
  }
  assert.deepEqual((await cli(['--help'])).stdout, help.stdout)
  assert.deepEqual((await cli([])).stdout, help.stdout)
  const appPart = help.stdout.slice(0, help.stdout.indexOf('Hosted connector and agent setup'))
  assert.doesNotMatch(appPart, internals)
  for (const noun of nouns) {
    const shown = await cli(['help', noun])
    assert.equal(shown.code, 0)
    assert.doesNotMatch(shown.stdout, internals, noun)
  }
  for (const action of Object.keys(COMMANDS)) {
    const shown = await cli([...action.split(' '), '--help'])
    assert.equal(shown.code, 0, action)
    const text = shown.stdout.split('\n\nHosted connector')[0]
    assert.ok(text.startsWith(`warmr ${action}`), action)
    assert.ok(text.includes(COMMANDS[action].description), action)
    for (const key of Object.keys(COMMANDS[action].flags)) assert.ok(text.includes(`--${key.replaceAll('_', '-')}`), `${action} --${key}`)
    assert.doesNotMatch(text, internals, action)
    if (COMMANDS[action].since) assert.match(text, /Needs Warmr 4\.0\.1 or later\./, action)
  }
  assert.equal((await cli(['help', 'nonsense'])).code, 2)
  console.log(`PASS help: ${Object.keys(COMMANDS).length} commands in ${GROUPS.length} groups, flags shown, no internals`)

  // Every command reaches the app with the arguments its tool takes, read commands over the read-only connection.
  const minimal = {
    'accounts add': ['--list-id', 'L1', '--handle', 'a'], 'accounts add-everywhere': ['--handle', 'a'],
    'accounts create-list': ['--name', 'Main', '--phone', 'P1', '--platform', 'tiktok'],
    'accounts update': ['--list-id', 'L1', '--entry-id', 'E1', '--username', 'b'], 'accounts remove': ['--handle', 'a'],
    'accounts delete-list': ['--list-id', 'L1'], 'accounts set-time-zone': ['--list-id', 'L1', '--entry-id', 'E1', '--timezone', 'America/New_York'],
    'warmup graduate': ['--id', 'W1'], 'routines move-step': ['--id', 'R1', '--handle', 'a', '--position', '2'],
    'phones reset-helper': ['--phone', 'P1'], 'phones reboot': ['--phone', 'P1', '--confirm'], 'autopilot set-schedule': ['--phone', 'P1', '--mode', 'auto'], 'templates delete': ['--id', 'T1'],
    'accounts incubate': ['--handle', 'a'], 'warmup start': ['--handle', 'a'], 'warmup stop': ['--id', 'W1'],
    'warmup pause': ['--id', 'W1'], 'warmup resume': ['--id', 'W1'], 'warmup reset': ['--id', 'W1'], 'warmup schedule': ['--id', 'W1', '--time', '09:30'],
    'routines update': ['--id', 'R1', '--time', '09:00'], 'routines run': ['--id', 'R1'], 'routines stop': ['--phone', 'P1'],
    'proxies create': ['--name', 'Home', '--host', 'proxy.example', '--port', '8080'], 'proxies update': ['--proxy', 'X1', '--port', '9090'],
    'proxies delete': ['--proxy', 'X1'], 'settings get': ['--key', 'k'], 'settings set': ['--key', 'k', '--value', 'v'],
    'clips drop': ['--file', 'clip.mp4', '--all'], 'schedule import': ['--csv', 'posts.csv'], 'schedule template': ['--platform', 'tiktok'],
    'schedule edit': ['--id', 'S1', '--caption', 'hi'], 'schedule retry': ['--id', 'S1'], 'schedule cancel': ['--id', 'S1'],
    'schedule dismiss': ['--id', 'S1'], 'schedule post': ['--job', 'J1'], 'permissions allow': ['--permission', 'bluetooth'],
    'proxies assign': ['--proxy', 'X1'], 'proxies unassign': ['--proxy', 'X1'], 'templates show': ['--id', 'T1'],
    'runs show': ['--id', 'R1'], 'runs start': ['--config', 'C1'], 'runs stop': ['--config', 'C1'],
  }
  for (const [action, command] of Object.entries(COMMANDS)) {
    const reply = await call([...action.split(' '), ...(minimal[action] ?? []), '--json'])
    assert.equal(reply.name, command.tools[0], action)
    assert.equal(reply.profile, command.readonly ? 'readonly' : 'full', action)
    const missing = (command.required ?? []).length || command.oneOf ? await cli(action.split(' ')) : null
    if (missing) assert.equal(missing.code, 2, `${action} without its flags`)
  }
  console.log('PASS every command calls its app tool; read commands use the read-only connection; required flags enforced')

  // Arguments: names, lists, booleans and fixed values.
  assert.deepEqual((await call(['accounts', 'create-list', '--name', 'Main', '--phone', 'P1', '--platform', 'facebook', '--handle', 'a', '--handle', 'b', '--dry-run'])).arguments,
    { name: 'Main', phone: 'P1', platform: 'facebook', handles: ['a', 'b'], dryRun: true })
  assert.deepEqual((await call(['accounts', 'remove', '--list-id', 'L1', '--entry-id', 'E1'])).arguments, { listId: 'L1', entryId: 'E1' })
  assert.equal((await cli(['accounts', 'remove', '--list-id', 'L1'])).code, 2)
  assert.deepEqual((await call(['accounts', 'incubate', '--handle', 'a', '--age', 'dormant', '--keyword', 'fitness', '--keyword', 'gym', '--warm-time', '18:30', '--replace'])).arguments,
    { handle: 'a', replace: true, overrides: { age: 'dormant', keywords: ['fitness', 'gym'], warmTime: '18:30' } })
  assert.equal((await cli(['accounts', 'incubate', '--handle', 'a', '--age', 'old'])).code, 2)
  assert.deepEqual((await call(['clips', 'drop', '--file', '/tmp/a.mp4', '--account', '@a', '--account', '@b', '--caption', 'new', '--at', '2027-01-02T15:00:00Z'])).arguments,
    { path: '/tmp/a.mp4', accounts: ['@a', '@b'], caption: 'new', scheduled_at: '2027-01-02T15:00:00Z' })
  assert.deepEqual((await call(['clips', 'drop', '--file', 'a.mp4', '--all', '--post-now'])).arguments, { path: 'a.mp4', accounts: 'all', disposition: 'post_now' })
  assert.equal((await cli(['clips', 'drop', '--file', 'a.mp4'])).code, 2)
  assert.deepEqual((await call(['schedule', 'edit', '--id', 'S1', '--draft', '--confirm'])).arguments, { id: 'S1', disposition: 'draft', confirm: true })
  assert.deepEqual((await call(['schedule', 'cancel', '--id', 'S1', '--id', 'S2'])).arguments, { ids: ['S1', 'S2'] })
  assert.deepEqual((await call(['schedule', 'post', '--job', 'J1'])).arguments, { jobId: 'J1' })
  assert.deepEqual((await call(['schedule', 'import', '--csv', 'p.csv', '--mode', 'stage', '--per-day', '3'], tools([tool('warmr.schedule.import', { csvPath: { type: 'string' }, mode: { type: 'string' }, cadencePerDay: { type: 'integer' } })]))).arguments,
    { csvPath: 'p.csv', mode: 'stage', cadencePerDay: 3 })
  assert.equal((await cli(['schedule', 'import', '--csv', 'p.csv', '--per-day', 'lots'])).code, 2)
  assert.equal((await cli(['schedule', 'import', '--csv', 'p.csv', '--mode', 'go'])).code, 2)
  assert.deepEqual((await call(['app', 'navigate', '--page', 'accounts', '--id', 'A1'])).arguments, { destination: 'accounts', id: 'A1' })
  assert.deepEqual((await call(['autopilot', 'pause', '--phone', 'P1', '--purpose', 'warmup'])).arguments, { udid: 'P1', purpose: 'warmup' })
  assert.deepEqual((await call(['proxies', 'assign', '--proxy', 'X1', '--phone', 'iPhone 15', '--dry-run'])).arguments, { proxyId: 'X1', deviceUDID: 'iPhone 15', dryRun: true })
  assert.deepEqual((await call(['permissions', 'allow', '--permission', 'camera'])).arguments, { permission: 'camera' })
  assert.equal((await cli(['proxies', 'assign', '--proxy', 'a', '--proxy', 'b'])).code, 2)
  assert.equal((await cli(['proxies', 'list', '--bogus'])).code, 2)
  assert.equal((await cli(['status', 'extra'])).code, 2)
  console.log('PASS arguments: names, repeated flags, booleans, fixed values, numbers, enums and validation')

  // Warm-ups: the same tools as Warmr 4.0.1; argument names follow what the installed app lists.
  const setSchedule = tool('warmr.incubation.set_schedule', { eggId: { type: 'string' }, warmTime: { type: 'string' }, dayTimes: { type: 'object' }, timeZone: { type: 'string' }, dryRun: { type: 'boolean' } })
  assert.deepEqual(await call(['warmup', 'schedule', '--id', 'W1', '--time', '09:00', '--day-time', '3=10:00', '--day-time', '5=default', '--timezone', 'Europe/London', '--dry-run'], tools([setSchedule])),
    { name: 'warmr.incubation.set_schedule', arguments: { eggId: 'W1', warmTime: '09:00', dayTimes: { 3: '10:00', 5: null }, timeZone: 'Europe/London', dryRun: true }, profile: 'full' })
  assert.deepEqual((await call(['warmup', 'schedule', '--id', 'W1', '--timezone', ''], tools([setSchedule]))).arguments, { eggId: 'W1', timeZone: '' })
  assert.equal((await cli(['warmup', 'schedule', '--id', 'W1', '--day-time', 'monday'])).code, 2)
  assert.deepEqual((await call(['warmup', 'stop', '--id', 'W1'])), { name: 'warmr.incubation.abort', arguments: { eggId: 'W1' }, profile: 'full' })
  assert.deepEqual((await call(['warmup', 'reset', '--id', 'W1', '--days', '7'])).arguments, { eggId: 'W1', rampDays: 7 })
  assert.deepEqual((await call(['warmup', 'start', '--handle', '@a', '--platform', 'tiktok', '--timezone', 'America/New_York'])),
    { name: 'warmr.accounts.incubate', arguments: { handle: '@a', platforms: ['tiktok'], timezone: 'America/New_York' }, profile: 'full' })
  assert.deepEqual((await call(['routines', 'update', '--id', 'R1', '--time', '09:00', '--time', '17:30', '--weekday', '2', '--weekday', '6', '--on', '--gap', '30'])).arguments,
    { routineId: 'R1', times: ['09:00', '17:30'], weekdays: [2, 6], scheduleEnabled: true, interStepDelaySec: 30 })
  assert.deepEqual((await call(['routines', 'update', '--id', 'R1', '--off'])).arguments, { routineId: 'R1', scheduleEnabled: false })
  assert.equal((await cli(['routines', 'update', '--id', 'R1', '--weekday', 'tue'])).code, 2)
  assert.deepEqual((await call(['routines', 'stop', '--phone', 'P1'])).arguments, { deviceUDID: 'P1' })
  assert.deepEqual((await call(['proxies', 'create', '--name', 'Home', '--host', 'h', '--port', '8080', '--type', 'SOCKS5', '--phone', 'P1'])).arguments,
    { name: 'Home', host: 'h', port: 8080, type: 'SOCKS5', deviceUDID: 'P1' })
  assert.equal((await cli(['proxies', 'create', '--name', 'Home', '--host', 'h', '--port', '80', '--type', 'FTP'])).code, 2)
  assert.deepEqual((await call(['proxies', 'unassign', '--proxy', 'X1'])), { name: 'warmr.proxies.unassign', arguments: { proxyId: 'X1' }, profile: 'full' })
  assert.deepEqual((await call(['settings', 'set', '--key', 'k', '--value', 'v', '--dry-run'])).arguments, { key: 'k', value: 'v', dryRun: true })
  const renamed = tool('warmr.incubation.pause', { id: { type: 'string' } })
  assert.deepEqual((await call(['warmup', 'pause', '--id', 'W1'], tools([renamed]))).arguments, { id: 'W1' })
  const noDryRun = await cli(['warmup', 'pause', '--id', 'W1', '--dry-run'], tools([renamed]))
  assert.equal(noDryRun.code, 1)
  assert.match(noDryRun.stderr, /does not take --dry-run.*4\.0\.1/)
  assert.doesNotMatch(noDryRun.stderr, internals)
  console.log('PASS warm-ups, warm-up times, proxies and settings; argument names follow the installed app')

  // Older Warmr apps: new verbs say plainly they need 4.0.1; phones status falls back to the phone list.
  for (const action of Object.keys(COMMANDS).filter(action => COMMANDS[action].since)) {
    const result = await cli([...action.split(' '), ...(minimal[action] ?? [])], { FAKE_UNKNOWN: COMMANDS[action].tools.join(',') })
    assert.equal(result.code, 1, action)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, new RegExp(`warmr ${action} needs Warmr 4\\.0\\.1 or later\\. Update the Warmr app to 4\\.0\\.1 or later, then run it again\\.`), action)
    assert.doesNotMatch(result.stderr, internals, action)
  }
  // A read the read-only connection lacks is tried on the full one, and preferred to an older tool.
  assert.deepEqual(await call(['phones', 'status'], { FAKE_FULL_ONLY: 'warmr.phones.status' }), { name: 'warmr.phones.status', arguments: {}, profile: 'full' })
  assert.deepEqual(await call(['phones', 'status'], { FAKE_UNKNOWN: 'warmr.phones.status' }), { name: 'warmr.devices.list', arguments: {}, profile: 'readonly' })
  const listedOld = { ...tools([tool('warmr.devices.list')]), FAKE_UNKNOWN: 'warmr.phones.status' }
  assert.equal((await call(['phones', 'status'], listedOld)).name, 'warmr.devices.list')
  console.log('PASS plain update message for every 4.0.1 verb on an older Warmr app; phones status fallback')

  // call goes to the app for app tools; clips status --run-id goes to the hosted connector.
  assert.deepEqual(await call(['call', 'warmr.permissions.status', '{}']), { name: 'warmr.permissions.status', arguments: {}, profile: 'full' })
  const unknown = await cli(['call', 'warmr.nope', '{}'], { FAKE_UNKNOWN: 'warmr.nope' })
  assert.equal(unknown.code, 1)
  assert.match(unknown.stderr, /4\.0\.1/)
  const hosted = await cli(['clips', 'status', '--run-id', 'r1'])
  assert.equal(hosted.code, 3)
  assert.match(hosted.stderr, /WARMR_TOKEN/)
  assert.deepEqual((await call(['clips', 'status', '--account', '@a', '--clip', 'a.mp4'])), { name: 'warmr.clips.status', arguments: { account: '@a', clip: 'a.mp4' }, profile: 'readonly' })
  const noApp = await cli(['permissions', 'status'], { WARMR_APP_PATH: join(root, 'missing.app') })
  assert.equal(noApp.code, 3)
  assert.match(noApp.stderr, /Warmr app was not found/)
  assert.match(noApp.stderr, /https:\/\/docs\.warmr\.so\/agents\/connect/)
  console.log('PASS call routing, hosted clips status, missing app')

  // Package, docs and skill list the full command set.
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
  assert.equal(pkg.name, '@warmr/cli')
  assert.equal(pkg.version, '0.2.0')
  assert.deepEqual(pkg.bin, { warmr: 'bin/warmr.mjs' })
  const { VERSION } = await import('../src/mcp.mjs')
  assert.equal(VERSION, pkg.version)
  const docs = readFileSync('docs/cli.md', 'utf8')
  const skill = readFileSync('skills/warmr/SKILL.md', 'utf8')
  const reference = readFileSync('skills/warmr/reference.md', 'utf8')
  for (const action of Object.keys(COMMANDS)) {
    assert.ok(docs.includes(`\`warmr ${action}`), `docs/cli.md lacks ${action}`)
    assert.ok(reference.includes(`warmr ${action}`), `reference lacks ${action}`)
  }
  for (const text of [skill, reference, docs]) assert.doesNotMatch(text, /phone farm|shadowban|scheduler|warmrctl|\bocr\b|screen read|claude-(opus|sonnet|haiku)/i)
  for (const needle of ['permissions status', 'permissions allow', 'accounts list']) assert.ok(skill.includes(needle), `skill lacks ${needle}`)
  for (const name of ['claude-code', 'codex', 'grok-bot', 'general']) {
    const prompt = readFileSync(`clients/setup/${name}.md`, 'utf8').match(/```text\n([\s\S]*?)```/)[1]
    for (const needle of ['permissions status', 'permissions allow --permission', 'System Settings', ' help', 'always allow|ask again|rest of the session', '4\\.0\\.1']) assert.match(prompt, new RegExp(needle), `${name} prompt lacks ${needle}`)
    assert.ok(prompt.lastIndexOf('accounts.list') > prompt.indexOf('permissions status'), `${name} prompt must end by listing accounts`)
  }
  console.log('PASS package 0.2.0, docs, skill and setup prompts cover every command, permissions and the final accounts check')
} finally {
  rmSync(root, { recursive: true, force: true })
}
