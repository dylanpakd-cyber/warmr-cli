# Remote MCP

Send JSON-RPC 2.0 requests by POST to `https://app.warmr.so/api/mcp`. This is stateless Streamable HTTP with JSON replies. GET returns 405.

```http
Authorization: Bearer <token>
Content-Type: application/json
Accept: application/json, text/event-stream
```

Start with `initialize` (protocol `2025-11-25`). Use `ping` to check availability, `tools/list` for schemas and `tools/call` to run a tool. Check for JSON-RPC errors and `result.isError` before reading `result.structuredContent`.

```json
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"warmr.handles.list","arguments":{}}}
```

| Tool | Purpose |
| --- | --- |
| `warmr.handles.list` | List accounts and phones. |
| `warmr.handles.register` | Save a handle on the chosen phone. |
| `warmr.clips.prepare` | Get private upload instructions. |
| `warmr.clips.confirm` | Verify the uploaded file. |
| `warmr.clips.plan` | Suggest a local time or check a custom time. |
| `warmr.clips.schedule` | Queue the plan. |
| `warmr.clips.status` | Check a run. |

Between prepare and confirm, PUT the exact MP4 or MOV bytes to the private URL with the returned content type. Do not log the URL or attach credentials. See the [tool reference](../skills/warmr/reference.md) and [OpenAPI](../openapi/warmr-mcp.openapi.yaml).

## Stdio

Clients that start a local command can run `npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz mcp`. It connects to the Warmr app on your Mac, or to this endpoint when `WARMR_TOKEN` is set and the app isn't installed. See the [CLI guide](cli.md#warmr-mcp) and [setup prompts](../clients/setup-prompts.md).

With the Warmr app, the read-only tool `warmr.accounts.list` is available on Warmr 4.0.0 and later, including with `--readonly`. Warmr 4.0.1 serves it directly. On 4.0.0 the stdio server adds it to `tools/list` and answers it from the app's own account data. `warmr.accounts.add` and `warmr.accounts.remove` need Warmr 4.0.1 or later. Warmr 4.0.0 answers them with `unknown tool`.
