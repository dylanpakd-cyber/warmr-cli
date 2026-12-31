# CLI

Run `node bin/warmr.mjs` in place of `warmr` from a clone. Use `--help` after any tool command for its flags. For values starting with dashes, use `--caption=...`.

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

Use `--json` for JSON data. Private upload URLs are always omitted. Use `clips upload` for local files. For example: `warmr call warmr.handles.list '{}'`.

Only `WARMR_TOKEN` supplies credentials. `--endpoint` overrides `WARMR_MCP_URL`, which defaults to `https://app.warmr.so/api/mcp`. Use only trusted endpoints: they receive your token.
