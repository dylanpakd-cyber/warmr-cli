# Warmr CLI

Connect an agent to Warmr, register social accounts and schedule short videos as drafts. The CLI uses the same seven remote MCP tools as your agent.

**Draft is the default.** Agent connectors cannot post Live today. Live per post is coming with v4.0.0 and will require an explicit owner request.

## Install

Use Node.js 18 or newer. No runtime dependencies. From a clone:

```sh
node bin/warmr.mjs setup
```

To use the `warmr` shorthand below, run `npm link` in the clone. Once the repository is public, you can also run `npx github:dylanpakd-cyber/warmr-cli setup`. The package is not published to npm yet.

## Connect your agent

[Create a connector](docs/auth.md) and set `WARMR_TOKEN`. [Grok Bot](clients/grok-bot.md) can use the remote clip MCP without Claude Code. Your Mac may need [Claude Code](clients/claude-code.md) later to save a draft on the phone. [Codex](clients/codex.md), [Cursor](clients/cursor.md) and [other MCP clients](clients/other.md) use the same endpoint.

Once the repository is public, install the [Warmr skill](skills/warmr/SKILL.md) globally:

```sh
npx -y skills add dylanpakd-cyber/warmr-cli -g -y
```

Follow [Your first draft](docs/getting-started.md) to choose phones, approve automatic drafts and review the suggested local time.

## CLI

| Command | Purpose |
| --- | --- |
| `warmr setup` / `warmr setup status` | Connect or check access. |
| `warmr tools` | List tools, even offline. |
| `warmr handles list` / `warmr handles register` | Find or add accounts. |
| `warmr clips upload clip.mp4 --account-id <id>` | Prepare, PUT and confirm. |
| `warmr clips prepare` / `warmr clips confirm` | Run individual upload steps. |
| `warmr clips plan` / `warmr clips schedule` | Preview and queue a draft. |
| `warmr clips status --run-id <id>` | Check progress. |
| `warmr call warmr.handles.list '{}'` | Call a tool directly. |

See the [CLI guide](docs/cli.md) or run `warmr --help`.

## MCP tools

| Tool | Purpose |
| --- | --- |
| `warmr.handles.list` | Find accounts and phones. |
| `warmr.handles.register` | Register a handle or profile name. |
| `warmr.clips.prepare` | Request a private upload URL. |
| `warmr.clips.confirm` | Verify the clip. |
| `warmr.clips.plan` | Preview a time or find an existing run. |
| `warmr.clips.schedule` | Queue a plan. |
| `warmr.clips.status` | Read run status. Queued does not mean saved. |

## HTTP API

POST JSON-RPC to `https://app.warmr.so/api/mcp`. Upload video bytes directly to storage without a bearer header. See the [protocol guide](docs/mcp.md) and [OpenAPI 3.1 spec](openapi/warmr-mcp.openapi.yaml).

## Auth

Active Solo, Pro and Ultimate licenses support connectors. Create or revoke one at [Connect agent](https://app.warmr.so/connect-agent). OAuth is not available yet. Keep tokens and private upload URLs out of logs.

## Setup status

`warmr setup status --json` reports `endpoint`, `token_set`, `connected` and tool names. Exit codes: 0 connected, 3 missing token, 4 unauthorized, 5 connection or protocol failure. See [troubleshooting](docs/troubleshooting.md).

## License

[MIT](LICENSE)
