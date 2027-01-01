import { readFileSync, writeFileSync } from 'node:fs'
import { commandHelp, COMMANDS, GROUPS, synopsis } from '../src/commands.mjs'

const tools = JSON.parse(readFileSync('src/tools.json', 'utf8'))
const groups = [...GROUPS, ['status', 'Status']].map(([noun, title]) => [title, Object.keys(COMMANDS).filter(action => action.split(' ')[0] === noun)])
const reference = tools.map(tool => `## ${tool.name}\n\n${tool.description}`).join('\n\n')
const commands = groups.map(([title, actions]) => `## ${title}\n\n${actions.map(action => `\`\`\`text\n${commandHelp(action)}\n\`\`\``).join('\n\n')}`).join('\n\n')
writeFileSync('skills/warmr/reference.md', `# Warmr reference

## Warmr app commands

Run these on the Mac where the Warmr app is installed and open, as \`warmr <noun> <verb>\` (or \`npx -y @warmr/cli <noun> <verb>\`). Add \`--json\` for compact JSON. Each command does the same as the matching Warmr MCP tool.

${commands.replaceAll('\n## ', '\n### ').replace(/^## /, '### ')}

## Hosted connector tools

These work with a connector token, without the Mac app.

${reference.replaceAll('## warmr.', '### warmr.')}
`)

const rows = groups.map(([title, actions]) => `### ${title}\n\n| Command | Purpose |\n| --- | --- |\n${actions.map(action => {
  const { description, since } = COMMANDS[action]
  return `| \`${synopsis(action).replaceAll('|', '\\|')}\` | ${description}${since ? ` Needs Warmr ${since} or later.` : ''} |`
}).join('\n')}`).join('\n\n')
const cli = readFileSync('docs/cli.md', 'utf8')
const [before, rest] = cli.split('<!-- commands:start -->')
writeFileSync('docs/cli.md', `${before}<!-- commands:start -->\n${rows}\n<!-- commands:end -->${rest.split('<!-- commands:end -->')[1]}`)

const calls = tools.map(tool => `        - type: object
          required: [name, arguments]
          properties:
            name: { const: ${tool.name} }
            arguments: ${JSON.stringify(tool.inputSchema)}`).join('\n')
writeFileSync('openapi/warmr-mcp.openapi.yaml', `openapi: 3.1.0
info:
  title: Warmr remote MCP
  version: 0.1.0
servers:
  - url: https://app.warmr.so
paths:
  /api/mcp:
    post:
      operationId: warmrRpc
      description: 'Stateless JSON-RPC. Send Accept: application/json, text/event-stream.'
      security: [{ connector: [] }]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [jsonrpc, id, method]
              properties:
                jsonrpc: { const: '2.0' }
                id: { type: [string, integer] }
              oneOf:
                - required: [params]
                  properties:
                    method: { const: initialize }
                    params:
                      type: object
                      required: [protocolVersion, capabilities, clientInfo]
                      properties:
                        protocolVersion: { type: string, examples: ['2025-11-25'] }
                        capabilities: { type: object }
                        clientInfo:
                          type: object
                          required: [name, version]
                          properties:
                            name: { type: string }
                            version: { type: string }
                - properties:
                    method: { const: ping }
                - properties:
                    method: { const: tools/list }
                - required: [params]
                  properties:
                    method: { const: tools/call }
                    params: { $ref: '#/components/schemas/ToolCall' }
      responses:
        '200':
          description: JSON-RPC reply. Check result.isError for tool errors.
          content:
            application/json:
              schema:
                type: object
                required: [jsonrpc, id]
                properties:
                  jsonrpc: { const: '2.0' }
                  id: { type: [string, integer, 'null'] }
                  result: { type: object }
                  error: { type: object }
                oneOf:
                  - required: [result]
                  - required: [error]
        '401': { description: Missing or malformed connector token }
        '403': { description: 'Unknown or revoked connector token, inactive license, or disallowed Origin' }
        '406': { description: Missing required Accept types }
  /{signedPath}:
    servers:
      - url: https://{storageHost}
        variables:
          storageHost: { default: storage.invalid }
    put:
      operationId: uploadClip
      description: Use the complete private put_url from prepare unchanged, including its query. Send only clip bytes with the returned content_type. Never log the URL or send a bearer header. Confirm after success.
      security: []
      parameters:
        - name: signedPath
          in: path
          required: true
          description: Placeholder for the path in the returned URL. Do not reconstruct it.
          schema: { type: string }
      requestBody:
        required: true
        content:
          video/mp4:
            schema: { type: string, format: binary }
          video/quicktime:
            schema: { type: string, format: binary }
      responses:
        '2XX': { description: Clip received }
components:
  securitySchemes:
    connector:
      type: http
      scheme: bearer
      bearerFormat: wmcp_
      description: Connector token with wmcp_ followed by 48 hex digits.
  schemas:
    ToolCall:
      oneOf:
${calls}
`)

const setup = [['claude-code', 'Claude Code'], ['codex', 'Codex'], ['grok-bot', 'Grok Bot'], ['general', 'Any MCP client']]
writeFileSync('clients/setup-prompts.md', `# Warmr setup prompts

Copy the prompt for your agent and paste it into that agent. All four attach the same public Warmr CLI and MCP server from [dylanpakd-cyber/warmr-cli](https://github.com/dylanpakd-cyber/warmr-cli). The full guide is at https://docs.warmr.so/agents/connect.

${setup.map(([file, title]) => `- [${title}](#${title.toLowerCase().replaceAll(' ', '-')}) ([single file](setup/${file}.md))`).join('\n')}

${setup.map(([file, title]) => `## ${title}\n\n${readFileSync(`clients/setup/${file}.md`, 'utf8').replace(/^# .*\n\n/, '').trim()}`).join('\n\n')}
`)
