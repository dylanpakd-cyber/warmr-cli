# CLI

Run `npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz` or, from a clone, `node bin/warmr.mjs` in place of `warmr`. Use `--help` after any tool command for its flags. For values starting with dashes, use `--caption=...`.

| Command | Purpose |
| --- | --- |
| `warmr setup` | Show client settings and check a configured token. |
| `warmr setup status` | Check the handshake and list tool names. |
| `warmr tools` | List server tools or use the bundled catalog offline. |
| `warmr handles list` | Find phones and account IDs. |
| `warmr handles register` | Register a name on a chosen phone. |
| `warmr clips upload` | Hash, prepare, upload and confirm a file. |
| `warmr clips prepare` | Prepare an upload. The CLI hides the private URL. |
| `warmr clips confirm` | Verify an upload after PUT. |
| `warmr clips plan` | Preview a draft time or find an existing run. |
| `warmr clips schedule` | Schedule the approved plan. |
| `warmr clips status` | Check a run by ID. |
| `warmr call <tool> '<json args>'` | Call a full MCP tool name with a JSON object. |
| `warmr accounts list` | List accounts in the Warmr app on this Mac. Without the app and with `WARMR_TOKEN`, lists hosted accounts. Works with Warmr 4.0.0 and later. |
| `warmr accounts add --list-id <id> --handle <name>` | Add handles to an account list. Repeat `--handle` for more. `--dry-run` checks only. Needs Warmr 4.0.1 or later. |
| `warmr accounts remove --handle <name>` | Remove a handle. Limit with `--platform` or `--phone`. `--dry-run` checks only. Needs Warmr 4.0.1 or later. |
| `warmr accounts add-everywhere --handle <name>` | Coming in v4.0.1. Add a handle on TikTok, Instagram and Facebook on one phone. A handle already there is left as it is. Limit with `--phone`. `--dry-run` checks only. |
| `warmr accounts incubate --handle <name>` | Coming in v4.0.1. Add a handle and start its warm-up, with a summary of the account age, niche and daily warm time chosen. Can take several minutes. Limit with `--phone` or `--platform` (repeat for more). Set `--timezone` for the audience and `--facebook-name` if the Facebook name differs. `--dry-run` shows the plan only. |
| `warmr mcp` | Run a stdio MCP server. See below. |
| `warmr attach` | Print attach commands and JSON config. |

Use `--json` for JSON data. Private upload URLs are always omitted. Use `clips upload` for local files. For example: `warmr call warmr.handles.list '{}'`.

Only `WARMR_TOKEN` supplies credentials. `--endpoint` overrides `WARMR_MCP_URL`, which defaults to `https://app.warmr.so/api/mcp`. Use only trusted endpoints: they receive your token.

## `warmr mcp`

A persistent stdio MCP server that reads and writes newline-delimited JSON-RPC. It writes only JSON-RPC to stdout. Messages go to stderr.

- With the Warmr app installed on this Mac, it starts the app's MCP server. `--readonly` limits it to read-only tools.
- Without the app, or with `--remote`, it forwards each message to the hosted connector (`WARMR_MCP_URL` or `--endpoint`, default `https://app.warmr.so/api/mcp`) using `WARMR_TOKEN`. IDs, notifications and errors are passed through.
- `--local` requires the app. With neither the app nor a token, it exits with code 3 and explains why on stderr.

`WARMR_APP_PATH` points to a Warmr app in a different location.
