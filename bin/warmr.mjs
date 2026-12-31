#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { client, Failure, upload } from '../src/client.mjs'
import { buildArguments, commandHelp, COMMANDS, flagName, GROUPS, missingFlags, synopsis } from '../src/commands.mjs'
import { callLocal, callLocalTool, CONNECT_URL, DOCS_URL, findApp, PACKAGE_URL, serve, VERSION } from '../src/mcp.mjs'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const tools = JSON.parse(read('src/tools.json'))
const command = tool => tool.name.slice(6).replaceAll('.', ' ')
const hostedTools = Object.fromEntries(tools.map(tool => [command(tool), tool]))
const token = process.env.WARMR_TOKEN
const NEEDS_UPDATE = 'Update the Warmr app to 4.0.1 or later, then run it again.'

// Commands for the hosted connector (WARMR_TOKEN) and for setting up the agent.
const HOSTED_HELP = [
  ['warmr setup', 'Show agent settings and check a configured token.'],
  ['warmr setup status', 'Check the hosted connection.'],
  ['warmr tools', 'List the available tools.'],
  ['warmr handles list', 'Hosted: list accounts and phones.'],
  ['warmr handles register --platform <p> --username <name> --phone-id <id>', 'Hosted: register an account on a phone.'],
  ['warmr clips upload <file> --account-id <id>', 'Hosted: upload a clip for an account.'],
  ['warmr clips plan | schedule', 'Hosted: plan and schedule an uploaded clip as a draft.'],
  ['warmr clips status --run-id <id>', 'Hosted: check a scheduled clip.'],
  ["warmr call <tool> '<json args>'", 'Call any Warmr tool by name.'],
  ['warmr mcp [--readonly] [--remote | --local]', 'Run the Warmr MCP server for your agent.'],
  ['warmr attach', 'Print the commands that add Warmr to Claude Code, Codex and other agents.'],
]

function overview() {
  const row = (usage, text) => `  ${usage}\n      ${text}`
  const sections = GROUPS.map(([noun, title]) => {
    const rows = Object.keys(COMMANDS).filter(action => action.split(' ')[0] === noun)
      .map(action => row(synopsis(action), `${COMMANDS[action].description.split('. ')[0].replace(/\.$/, '')}.`))
    return [title, ...rows].join('\n')
  })
  sections.push(['Status', row(synopsis('status'), COMMANDS.status.description)].join('\n'))
  sections.push(['Hosted connector and agent setup', ...HOSTED_HELP.map(([usage, text]) => row(usage, text))].join('\n'))
  return [`Warmr CLI ${VERSION}. Usage: warmr <noun> <verb> [flags] [--json]`, '', sections.join('\n\n'), '',
    'Run warmr help <noun> or warmr <noun> <verb> --help for every flag.',
    'Commands for the Warmr app run on the Mac where Warmr is installed and open.'].join('\n')
}

function nounHelp(noun) {
  const actions = Object.keys(COMMANDS).filter(action => action === noun || action.split(' ')[0] === noun)
  return actions.length ? actions.map(commandHelp).join('\n\n') : null
}

function hostedHelp(tool) {
  const { properties, required } = tool.inputSchema
  const flags = Object.entries(properties).map(([key, schema]) => {
    const value = schema.type === 'boolean' ? '' : ` <${schema.enum?.join('|') || schema.format || schema.type}>`
    return `  --${flagName(key)}${value}${required.includes(key) ? ' (required)' : ''} ${schema.description || ''}`.trimEnd()
  })
  return [`warmr ${command(tool)}`, tool.description, ...flags].join('\n')
}

function redact(text) {
  return token ? text.replaceAll(token, '[redacted]') : text
}

// Splits argv into the command words and the rest. Global flags may come first.
function split(argv) {
  const words = []
  const rest = []
  let i = 0
  for (; i < argv.length; i++) {
    const arg = argv[i]
    if (['--json', '--help', '-h'].includes(arg) || arg.startsWith('--endpoint=')) rest.push(arg)
    else if (arg === '--endpoint') rest.push(arg, argv[++i])
    else if (arg.startsWith('-')) break
    else words.push(arg)
  }
  rest.push(...argv.slice(i))
  const known = new Set([...Object.keys(COMMANDS), ...Object.keys(hostedTools), 'setup status', 'clips upload'])
  const size = known.has(words.slice(0, 2).join(' ')) ? 2 : 1
  return { action: words.slice(0, size).join(' '), extra: words.slice(size), rest }
}

async function main(argv) {
  const { action, extra, rest } = split(argv)
  const local = COMMANDS[action]
  const hosted = hostedTools[action]
  const isUpload = action === 'clips upload'
  // Flags this command takes. Strings are parsed as lists so a repeated flag can be refused clearly.
  const properties = {
    ...(hosted ? hosted.inputSchema.properties : {}),
    ...(local ? local.flags : {}),
    ...(isUpload ? { account_id: { type: 'string' } } : {}),
  }
  const options = { json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, endpoint: { type: 'string' } }
  for (const [key, schema] of Object.entries(properties)) {
    options[flagName(key)] = schema.type === 'boolean' ? { type: 'boolean' } : { type: 'string', multiple: true }
  }
  let parsed
  try { parsed = parseArgs({ args: rest, options, allowPositionals: true }) }
  catch (error) {
    const option = /'(--?[\w-]+)/.exec(error.message)?.[1]
    throw new Failure(option ? `Unexpected ${option}. See warmr ${action ? `${action} ` : ''}--help.` : 'Invalid option. See warmr --help.')
  }
  const { positionals: more, values: { endpoint = process.env.WARMR_MCP_URL || 'https://app.warmr.so/api/mcp', json, help: showHelp, ...flags } } = parsed
  const positionals = [...extra, ...more]
  const print = data => console.log(redact(JSON.stringify(data, (key, value) => key === 'put_url' ? undefined : value, json ? 0 : 2)))

  if (!action || action === 'help') {
    if (positionals.length) {
      const words = positionals.join(' ')
      const text = COMMANDS[words] ? commandHelp(words) : hostedTools[words] ? hostedHelp(hostedTools[words]) : nounHelp(words)
      if (!text) throw new Failure(`No command named ${words}. See warmr help.`)
      return console.log(text)
    }
    return console.log(overview())
  }
  if (!local && !hosted && !isUpload && !['call', 'tools', 'setup', 'setup status', 'attach'].includes(action)) {
    const group = nounHelp(action) ? ` ${action}` : ''
    throw new Failure(`Unknown command: warmr ${[action, ...positionals].join(' ')}. See warmr help${group}.`)
  }
  if (showHelp) {
    if (local) return console.log(commandHelp(action) + (hosted ? `\n\nHosted connector (with --run-id):\n${hostedHelp(hosted)}` : ''))
    if (hosted) return console.log(hostedHelp(hosted))
    return console.log(overview())
  }

  const args = {}
  for (let [option, value] of Object.entries(flags)) {
    const key = option.replaceAll('-', '_')
    const schema = properties[key]
    if (Array.isArray(value) && !schema.multiple) {
      if (value.length !== 1) throw new Failure(`Use --${option} once.`)
      value = value[0]
    }
    if (schema.enum && [value].flat().some(item => !schema.enum.includes(item))) throw new Failure(`Invalid --${option}. Use ${schema.enum.join(', ')}.`)
    if (schema.type === 'integer') {
      const number = item => {
        if (!/^\d+$/.test(item) || !Number.isSafeInteger(Number(item)) || Number(item) < (schema.minimum ?? 0) || Number(item) > (schema.maximum ?? Infinity)) throw new Failure(`Invalid --${option}.`)
        return Number(item)
      }
      args[key] = Array.isArray(value) ? value.map(number) : number(value)
    } else args[key] = value
  }
  const expected = isUpload ? 1 : action === 'call' ? 2 : 0
  if (positionals.length !== expected) throw new Failure(positionals.length > expected ? `Unexpected ${positionals[expected]}. See warmr help.` : 'Missing argument. See warmr help.')

  const mcp = client(endpoint, token)
  const app = local || action === 'call' ? findApp() : null
  // A flag only the hosted tool takes (clips status --run-id) picks the hosted connector.
  const wantsHosted = hosted && (!local || !app || Object.keys(args).some(key => !Object.hasOwn(local.flags, key)))

  if (local && !wantsHosted) {
    for (const key of Object.keys(args)) if (!Object.hasOwn(local.flags, key)) throw new Failure(`Unexpected --${flagName(key)}.`)
    const missing = missingFlags(action, args)
    if (missing) throw new Failure(missing)
    if (!app) {
      if (action === 'accounts list' && token) {
        console.error('The Warmr app was not found on this Mac. Showing accounts from the hosted connector.')
        return print(await mcp.call('warmr.handles.list', {}))
      }
      throw new Failure(`The Warmr app was not found on this Mac. Install and open it, or set WARMR_TOKEN and use warmr handles list. See ${DOCS_URL}`, 3)
    }
    const build = schema => {
      try { return buildArguments(action, args, schema) } catch (error) { throw new Failure(error.message, error.code ?? 2) }
    }
    const options = local.timeoutMs ? { timeoutMs: local.timeoutMs } : {}
    let reply
    try {
      reply = await callLocalTool(app, local.tools, build, { readonly: Boolean(local.readonly), ...options })
      // A read the read-only connection does not offer may still be on the full one; prefer it to an older tool.
      const better = local.readonly ? local.tools.slice(0, reply.missing ? undefined : local.tools.indexOf(reply.name)) : []
      if (better.length) {
        const full = await callLocalTool(app, better, build, options)
        if (!full.missing) reply = full
      }
    } catch (error) {
      throw error instanceof Failure ? error : new Failure(error.message, 5)
    }
    if (reply.missing) throw new Failure(`warmr ${action} needs Warmr 4.0.1 or later. ${NEEDS_UPDATE}`, 1)
    return printResult(reply.result, print)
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
  if (hosted || isUpload) {
    for (const key of hosted?.inputSchema.required ?? ['account_id']) {
      if (!Object.hasOwn(args, key)) throw new Failure(`Missing --${flagName(key)}.`)
    }
    return print(isUpload ? await upload(mcp.call, positionals[0], args.account_id) : await mcp.call(hosted.name, args))
  }
  if (action === 'call') {
    const [name, text] = positionals
    let raw
    try { raw = JSON.parse(text) } catch { throw new Failure('Expected JSON arguments.') }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Failure('Expected a JSON object.')
    // Tools of the Warmr app go to the app when it is installed; hosted tools go to the hosted connector.
    if (app && !tools.some(tool => tool.name === name)) {
      let result
      try { result = await callLocal(app, name, raw) } catch (error) { throw new Failure(error.message, 5) }
      return printResult(result, print, name)
    }
    return print(await mcp.call(name, raw))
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
  throw new Failure('Unknown command. See warmr help.')
}

function printResult(result, print, name) {
  const text = result?.content?.map(item => item?.text ?? '').join('\n') || undefined
  if (result?.isError) {
    if (name && /unknown[ _]tool|tool not found|no such tool|not a known tool/i.test(text ?? '')) {
      throw new Failure(`This Warmr app does not have ${name}. ${NEEDS_UPDATE}`, 1)
    }
    throw new Failure(text || 'Warmr could not do that.', 1)
  }
  if (result?.structuredContent != null) return print(result.structuredContent)
  try { return print(JSON.parse(text)) } catch { return print(text ?? result) }
}

const argv = process.argv.slice(2)
await (argv[0] === 'mcp' ? serve(argv.slice(1)) : main(argv)).catch(error => {
  const known = error instanceof Failure
  console.error(known ? redact(error.message.replace(/https?:\/\/\S+/gi, url => url.startsWith('https://docs.warmr.so') || url.startsWith('https://app.warmr.so/connect-agent') ? url : '[private URL]')) : 'Connection or transfer failed.')
  process.exitCode = known ? error.code : 5
  if (process.exitCode === 4) console.error('Create a new connector token or replace a revoked one at https://app.warmr.so/connect-agent')
})
