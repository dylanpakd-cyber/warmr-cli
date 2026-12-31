# Warmr CLI

Connect an agent to Warmr, register social accounts and schedule short videos as drafts. The cloud commands use the same seven remote MCP tools as your agent. The `accounts` commands and `warmr mcp` also work with the Warmr app on your Mac.

**Draft is the default.** Agent connectors cannot post Live today. Live per post is coming with v4.0.0 and will require an explicit owner request.

## Install

Use Node.js 18 or newer. There are no runtime dependencies and no registry account is needed. Run the public package straight from GitHub with npx:

```sh
npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz --help
```

From a clone, `node bin/warmr.mjs` does the same, and `npm link` adds the `warmr` shorthand used below. The package is not on npm yet.

## Attach your agent

`warmr mcp` is a stdio MCP server. On a Mac with the Warmr app installed it connects to the app. Without the app, it bridges to the hosted connector when `WARMR_TOKEN` is set. Add `--readonly` for read-only tools, `--remote` to always use the hosted connector, or `--local` to require the app.

```sh
# Claude Code
claude mcp add --scope user warmr -- npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz mcp

# Codex
codex mcp add warmr -- npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz mcp

# Check from any terminal
npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz accounts list
```

Any other MCP client takes this stdio entry:

```json
{
  "mcpServers": {
    "warmr": {
      "command": "npx",
      "args": ["-y", "https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz", "mcp"]
    }
  }
}
```

Clients that only support remote servers can use the hosted connector at `https://app.warmr.so/api/mcp` with a token from [Connect agent](https://app.warmr.so/connect-agent). `warmr attach` prints all of these.

**Copy-ready prompts.** [Setup prompts](clients/setup-prompts.md) for [Claude Code](clients/setup/claude-code.md), [Codex](clients/setup/codex.md), [Grok Bot](clients/setup/grok-bot.md) and [any MCP client](clients/setup/general.md) ask your agent to attach Warmr and list your accounts. The full guide is at https://docs.warmr.so/agents/connect.

### Hosted connector settings

[Create a connector](docs/auth.md) and set `WARMR_TOKEN`. [Grok Bot](clients/grok-bot.md) can use the remote clip MCP without Claude Code. Your Mac may need [Claude Code](clients/claude-code.md) later to save a draft on the phone. [Codex](clients/codex.md), [Cursor](clients/cursor.md) and [other MCP clients](clients/other.md) use the same endpoint.

Install the [Warmr skill](skills/warmr/SKILL.md) globally:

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
| `warmr accounts list` | List accounts in the Warmr app on this Mac. Works with Warmr 4.0.0 and later. |
| `warmr accounts add --list-id <id> --handle <name>` | Add handles to an account list. Repeat `--handle`. Needs Warmr 4.0.1 or later. |
| `warmr accounts remove --handle <name>` | Remove a handle from TikTok, Instagram and Facebook. Needs Warmr 4.0.1 or later. |
| `warmr mcp` | Run the stdio MCP server. |
| `warmr attach` | Print attach commands for Claude Code, Codex and other clients. |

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
