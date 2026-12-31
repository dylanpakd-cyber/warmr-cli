#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { client, Failure, upload } from '../src/client.mjs'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const tools = JSON.parse(read('src/tools.json'))
const command = tool => tool.name.slice(6).replaceAll('.', ' ')
const flag = key => key.replaceAll('_', '-')
const token = process.env.WARMR_TOKEN
const usage = ['setup', 'setup status', 'tools', ...tools.map(command), 'clips upload <file> --account-id <id>', "call <tool> '<json args>'"]
const options = { json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, endpoint: { type: 'string' } }
for (const tool of tools) {
  for (const [key, schema] of Object.entries(tool.inputSchema.properties)) {
    options[flag(key)] = { type: schema.type === 'boolean' ? 'boolean' : 'string' }
  }
}

function help(tool) {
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
  if (showHelp || !first) return console.log(help(tool))
  const mcp = client(endpoint, token)
  const print = data => console.log(redact(JSON.stringify(data, (key, value) => key === 'put_url' ? undefined : value, json ? 0 : 2)))
  const isUpload = first === 'clips' && second === 'upload' && positionals.length === 3
  const properties = tool?.inputSchema.properties ?? (isUpload ? { account_id: { type: 'string' } } : {})
  const args = {}
  for (const [option, value] of Object.entries(flags)) {
    const key = option.replaceAll('-', '_')
    if (!Object.hasOwn(properties, key)) throw new Failure(`Unexpected --${option}.`)
    const schema = properties[key]
    args[key] = schema.type === 'integer' ? Number(value) : value
    if (schema.enum && !schema.enum.includes(value)) throw new Failure(`Invalid --${option}.`)
    if (schema.type === 'integer' && (!/^\d+$/.test(value) || !Number.isSafeInteger(args[key]) || args[key] < schema.minimum || args[key] > schema.maximum)) throw new Failure(`Invalid --${option}.`)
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

await main().catch(error => {
  const known = error instanceof Failure
  console.error(known ? redact(error.message.replace(/https?:\/\/\S+/gi, '[private URL]')) : 'Connection or transfer failed.')
  process.exitCode = known ? error.code : 5
  if (process.exitCode === 4) console.error('Create a new connector token or replace a revoked one at https://app.warmr.so/connect-agent')
})
