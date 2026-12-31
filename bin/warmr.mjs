#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { client, Failure, upload } from '../src/client.mjs'
import { callLocal, CONNECT_URL, isUnknownTool, DOCS_URL, findApp, PACKAGE_URL, serve } from '../src/mcp.mjs'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const tools = JSON.parse(read('src/tools.json'))
const command = tool => tool.name.slice(6).replaceAll('.', ' ')
const flag = key => key.replaceAll('_', '-')
const token = process.env.WARMR_TOKEN
// Commands served by the MCP server bundled in the Warmr app on this Mac.
const platforms = ['tiktok', 'instagram', 'facebook']
const localTools = {
  'accounts list': {
    name: 'warmr.accounts.list', readonly: true, properties: {}, required: [],
    description: 'List the accounts in the Warmr app on this Mac.',
    build: () => ({}),
  },
  'accounts add': {
    name: 'warmr.accounts.add', properties: {
      list_id: { type: 'string', description: 'Account list ID from warmr accounts list.' },
      handle: { type: 'string', multiple: true, description: 'Handle to add. Repeat for more.' },
      dry_run: { type: 'boolean', description: 'Check without saving.' },
    }, required: ['list_id', 'handle'],
    description: 'Add handles to an account list in the Warmr app on this Mac. Needs Warmr 4.0.1 or later.',
    build: args => ({ listId: args.list_id, handles: args.handle, ...(args.dry_run ? { dryRun: true } : {}) }),
  },
  'accounts remove': {
    name: 'warmr.accounts.remove', properties: {
      handle: { type: 'string', description: 'Handle to remove from TikTok, Instagram and Facebook.' },
      platform: { type: 'string', enum: platforms, description: 'Only this platform.' },
      phone: { type: 'string', description: 'Only this phone (name or ID).' },
      dry_run: { type: 'boolean', description: 'Check without saving.' },
    }, required: ['handle'],
    description: 'Remove a handle in the Warmr app on this Mac. Needs Warmr 4.0.1 or later.',
    build: args => ({ handle: args.handle, ...(args.platform ? { platform: args.platform } : {}), ...(args.phone ? { phone: args.phone } : {}), ...(args.dry_run ? { dryRun: true } : {}) }),
  },
  'accounts add-everywhere': {
    name: 'warmr.accounts.add_handle_everywhere', since: '4.0.1', properties: {
      handle: { type: 'string', description: 'Handle to add on TikTok, Instagram and Facebook.' },
      phone: { type: 'string', description: 'Only this phone (name or ID).' },
      dry_run: { type: 'boolean', description: 'Check without saving.' },
    }, required: ['handle'],
    description: 'Add one handle on TikTok, Instagram and Facebook on one phone. A handle already there is left as it is.',
    build: args => ({ handle: args.handle, ...(args.phone ? { phone: args.phone } : {}), ...(args.dry_run ? { dryRun: true } : {}) }),
  },
  'accounts incubate': {
    // Reads each profile on the phone before starting the warm-up, so allow far longer than the default.
    name: 'warmr.accounts.incubate', since: '4.0.1', timeoutMs: 15 * 60 * 1000, properties: {
      handle: { type: 'string', description: 'Handle to incubate.' },
      phone: { type: 'string', description: 'Only this phone (name or ID).' },
      platform: { type: 'string', enum: platforms, multiple: true, description: 'Only this platform. Repeat for more.' },
      timezone: { type: 'string', description: 'Time zone of the audience, e.g. America/New_York.' },
      facebook_name: { type: 'string', description: 'Facebook profile name, if it differs from the handle.' },
      dry_run: { type: 'boolean', description: 'Show the plan without saving.' },
    }, required: ['handle'],
    description: 'Add a handle and start its warm-up. Warmr picks the account age, niche and daily warm time, and shows a summary. Can take several minutes.',
    build: args => ({
      handle: args.handle, ...(args.phone ? { phone: args.phone } : {}), ...(args.platform ? { platforms: [...new Set(args.platform)] } : {}),
      ...(args.timezone ? { timezone: args.timezone } : {}), ...(args.facebook_name ? { facebookName: args.facebook_name } : {}), ...(args.dry_run ? { dryRun: true } : {}),
    }),
  },
}
const usage = ['setup', 'setup status', 'tools', ...tools.map(command), 'clips upload <file> --account-id <id>', "call <tool> '<json args>'",
  'accounts list', 'accounts add --list-id <id> --handle <name>', 'accounts remove --handle <name>',
  'accounts add-everywhere --handle <name> (coming in v4.0.1)', 'accounts incubate --handle <name> (coming in v4.0.1)', 'mcp [--readonly] [--remote | --local]', 'attach']
const options = { json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, endpoint: { type: 'string' } }
for (const tool of tools) {
  for (const [key, schema] of Object.entries(tool.inputSchema.properties)) {
    options[flag(key)] = { type: schema.type === 'boolean' ? 'boolean' : 'string' }
  }
}
for (const local of Object.values(localTools)) {
  for (const [key, schema] of Object.entries(local.properties)) {
    options[flag(key)] = { type: schema.type }
  }
}
// A flag that repeats for one command (--handle, --platform) is parsed as a list everywhere; other commands take it once.
const repeated = new Set(Object.values(localTools).flatMap(local => Object.keys(local.properties).filter(key => local.properties[key].multiple)))
for (const key of repeated) options[flag(key)].multiple = true

function help(tool, local, action) {
  if (local) {
    const flags = Object.entries(local.properties).map(([key, schema]) => {
      const value = schema.type === 'boolean' ? '' : ` <${schema.enum?.join('|') || schema.type}>`
      return `  --${flag(key)}${value}${local.required.includes(key) ? ' (required)' : ''} ${schema.description}`
    })
    const since = local.since ? ` Coming in Warmr v${local.since}.` : ''
    return [`warmr ${action}`, `${local.description}${since}`, ...flags].join('\n')
  }
  if (!tool) return `warmr [--json] [--endpoint URL] <command>\n  ${usage.join('\n  ')}\nUse --help after a tool command for flags.`
  const { properties, required } = tool.inputSchema
  const flags = Object.entries(properties).map(([key, schema]) => {
    const value = schema.type === 'boolean' ? '' : ` <${schema.enum?.join('|') || schema.format || schema.type}>`
    return `  --${flag(key)}${value}${required.includes(key) ? ' (required)' : ''} ${schema.description || ''}`.trimEnd()
  })
  return [`warmr ${command(tool)}`, tool.description, ...flags].join('\n')
}

function redact(text) {
  return token ? text.replaceAll(token, '[redacted]') : text
}

async function main() {
  let parsed
  try { parsed = parseArgs({ options, allowPositionals: true }) }
  catch { throw new Failure('Invalid option. See warmr --help.') }
  const { positionals, values: { endpoint = process.env.WARMR_MCP_URL || 'https://app.warmr.so/api/mcp', json, help: showHelp, ...flags } } = parsed
  const [first, second, third] = positionals
  const action = positionals.join(' ')
  const tool = tools.find(entry => command(entry) === action)
  const local = localTools[action]
  if (showHelp || !first) return console.log(help(tool, local, action))
  const mcp = client(endpoint, token)
  const print = data => console.log(redact(JSON.stringify(data, (key, value) => key === 'put_url' ? undefined : value, json ? 0 : 2)))
  const isUpload = first === 'clips' && second === 'upload' && positionals.length === 3
  const properties = local?.properties ?? tool?.inputSchema.properties ?? (isUpload ? { account_id: { type: 'string' } } : {})
  const args = {}
  for (let [option, value] of Object.entries(flags)) {
    const key = option.replaceAll('-', '_')
    if (!Object.hasOwn(properties, key)) throw new Failure(`Unexpected --${option}.`)
    const schema = properties[key]
    if (Array.isArray(value) && !schema.multiple) {
      if (value.length !== 1) throw new Failure(`Use --${option} once.`)
      value = value[0]
    }
    if (schema.enum && [value].flat().some(item => !schema.enum.includes(item))) throw new Failure(`Invalid --${option}.`)
    args[key] = schema.type === 'integer' ? Number(value) : value
    if (schema.type === 'integer' && (!/^\d+$/.test(value) || !Number.isSafeInteger(args[key]) || args[key] < schema.minimum || args[key] > schema.maximum)) throw new Failure(`Invalid --${option}.`)
  }
  if (local) {
    for (const key of local.required) {
      if (!Object.hasOwn(args, key)) throw new Failure(`Missing --${flag(key)}.`)
    }
    const app = findApp()
    if (!app) {
      if (action === 'accounts list' && token) {
        console.error('The Warmr app was not found on this Mac. Showing accounts from the hosted connector.')
        return print(await mcp.call('warmr.handles.list', {}))
      }
      throw new Failure(`The Warmr app was not found on this Mac. Install it, or set WARMR_TOKEN and use warmr handles list. See ${DOCS_URL}`, 3)
    }
    let result
    try { result = await callLocal(app, local.name, local.build(args), { readonly: local.readonly, ...(local.timeoutMs ? { timeoutMs: local.timeoutMs } : {}) }) }
    catch (error) { throw new Failure(error.message, 5) }
    const text = result?.content?.[0]?.text
    if (result?.isError && !local.readonly && isUnknownTool({ result })) {
      throw new Failure(`warmr ${action} needs Warmr 4.0.1 or later; this Warmr app does not offer ${local.name}. Update the app, or make the change in the Warmr app.`, 1)
    }
    if (result?.isError) throw new Failure(text || 'Tool call failed.', 1)
    if (result?.structuredContent != null) return print(result.structuredContent)
    try { return print(JSON.parse(text)) } catch { return print(text ?? result) }
  }
  if (action === 'attach') {
    const run = `npx -y ${PACKAGE_URL}`
    return console.log([
      'Claude Code:', `  claude mcp add --scope user warmr -- ${run} mcp`, '',
      'Codex:', `  codex mcp add warmr -- ${run} mcp`, '',
      'Any MCP client (stdio JSON config):',
      JSON.stringify({ mcpServers: { warmr: { command: 'npx', args: ['-y', PACKAGE_URL, 'mcp'] } } }, null, 2).replace(/^/gm, '  '), '',
      `Hosted connector (HTTP): https://app.warmr.so/api/mcp with a token from ${CONNECT_URL}`,
      `Check: ${run} accounts list`, `Guide: ${DOCS_URL}`,
    ].join('\n'))
  }
  if (tool || isUpload) {
    for (const key of tool?.inputSchema.required ?? ['account_id']) {
      if (!Object.hasOwn(args, key)) throw new Failure(`Missing --${flag(key)}.`)
    }
    return print(isUpload ? await upload(mcp.call, third, args.account_id) : await mcp.call(tool.name, args))
  }
  if (first === 'call' && positionals.length === 3) {
    let raw
    try { raw = JSON.parse(third) } catch { throw new Failure('Expected JSON arguments.') }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Failure('Expected a JSON object.')
    return print(await mcp.call(second, raw))
  }
  if (action === 'tools') {
    const list = token ? await mcp.list().catch(() => tools) : tools
    return json ? print(list) : console.log(redact(list.map(item => `${item.name}: ${item.description}`).join('\n')))
  }
  if (action === 'setup' || action === 'setup status') {
    if (action === 'setup') {
      const guide = ['Create connector at https://app.warmr.so/connect-agent and set WARMR_TOKEN.', ...['claude-code', 'codex', 'grok-bot', 'cursor', 'other'].map(name => read(`clients/${name}.md`))].join('\n\n')
      console.log(guide)
      if (!token) return
    }
    const status = { endpoint, token_set: Boolean(token), connected: false, tools: [] }
    try {
      status.tools = (await mcp.connect()).map(item => item.name)
      status.connected = true
    } catch (error) {
      if (error instanceof Failure && error.code === 4) {
        print(status)
        throw error
      }
      process.exitCode = error instanceof Failure ? error.code : 5
    }
    return print(status)
  }
  throw new Failure('Unknown command. See warmr --help.')
}

const argv = process.argv.slice(2)
await (argv[0] === 'mcp' ? serve(argv.slice(1)) : main()).catch(error => {
  const known = error instanceof Failure
  console.error(known ? redact(error.message.replace(/https?:\/\/\S+/gi, '[private URL]')) : 'Connection or transfer failed.')
  process.exitCode = known ? error.code : 5
  if (process.exitCode === 4) console.error('Create a new connector token or replace a revoked one at https://app.warmr.so/connect-agent')
})
