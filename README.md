# Warmr CLI

Connect an agent to Warmr and let it run every Warmr service from chat: accounts, warm-ups, clips and Cloud Drop, the posting schedule, phones, Mac permissions, proxies, Autopilot and settings. On the Mac where the Warmr app is installed, every Warmr MCP tool has a matching `warmr <noun> <verb>` command. The cloud commands use the same seven remote MCP tools as your agent.

**Draft is the default.** On the Mac, `clips drop` and `schedule post` post live only with `--post-now`, which agents use only when the owner asks for that post. The hosted connector saves drafts only.

## Install

Use Node.js 18 or newer. There are no runtime dependencies and no registry account is needed. Install from npm, or run it with npx:

Install the CLI globally from npm with `npm i -g @warmr/cli`, then run `warmr`, or run it without installing with `npx -y @warmr/cli`.

```sh
npx -y @warmr/cli --help
```

From a clone, `node bin/warmr.mjs` does the same, and `npm link` adds the `warmr` shorthand used below.

## Attach your agent

`warmr mcp` is a stdio MCP server. On a Mac with the Warmr app installed it connects to the app. Without the app, it bridges to the hosted connector when `WARMR_TOKEN` is set. Add `--readonly` for read-only tools, `--remote` to always use the hosted connector, or `--local` to require the app.

```sh
# Claude Code
claude mcp add --scope user warmr -- npx -y @warmr/cli mcp

# Codex
codex mcp add warmr -- npx -y @warmr/cli mcp

# Check from any terminal
npx -y @warmr/cli accounts list
```

Any other MCP client takes this stdio entry:

```json
{
  "mcpServers": {
    "warmr": {
      "command": "npx",
      "args": ["-y", "@warmr/cli", "mcp"]
    }
  }
}
```

Clients that only support remote servers can use the hosted connector at `https://app.warmr.so/api/mcp` with a token from [Connect agent](https://app.warmr.so/connect-agent). `warmr attach` prints all of these.

**Copy-ready prompts.** [Setup prompts](clients/setup-prompts.md) for [Claude Code](clients/setup/claude-code.md), [Codex](clients/setup/codex.md), [Grok Bot](clients/setup/grok-bot.md) and [any MCP client](clients/setup/general.md) ask your agent to attach Warmr, walk you through the permissions Warmr needs, and list your accounts. The full guide is at https://docs.warmr.so/agents/connect.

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
| `warmr accounts add-everywhere` / `incubate` / `add` / `remove` | Add a handle everywhere, start its warm-up, or change account lists. |
| `warmr warmup list` / `status` / `start` / `stop` / `pause` / `resume` / `reset` / `schedule` | Run and time warm-ups. |
| `warmr routines list` / `update` / `run` / `stop` | Set when each phone warms its accounts. |
| `warmr clips drop` / `warmr clips status` | Put a video on one, several or all accounts, and follow it. |
| `warmr schedule list` / `import` / `template` / `edit` / `retry` / `cancel` | Manage the posting schedule. |
| `warmr phones status` | See each phone, whether it is connected, and its accounts. |
| `warmr permissions status` / `allow` | See and approve the Mac permissions Warmr needs. |
| `warmr proxies list` / `create` / `update` / `delete` / `assign` / `unassign` | Manage proxies and put phones on them. |
| `warmr autopilot` / `settings` / `templates` / `runs` / `app navigate` / `status` | Autopilot, settings, templates, runs and the Warmr window. |
| `warmr mcp` | Run the stdio MCP server. |
| `warmr attach` | Print attach commands for Claude Code, Codex and other clients. |

Run `warmr help` for every command grouped by noun, or see the [CLI guide](docs/cli.md). Commands added in 4.0.1 tell you plainly when the Warmr app needs updating.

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
