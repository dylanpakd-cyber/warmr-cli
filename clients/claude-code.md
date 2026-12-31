# Claude Code — required first step

Set WARMR_TOKEN before launching Claude Code. Prefer this `.mcp.json` form so the file contains only a variable reference:

```json
{
  "mcpServers": {
    "warmr": {
      "type": "http",
      "url": "https://app.warmr.so/api/mcp",
      "headers": { "Authorization": "Bearer ${WARMR_TOKEN}" }
    }
  }
}
```

Alternatively, on a private machine only, use the command below. The shell expands the token into the command arguments and Claude Code may store it in local config. Never share that config.

```sh
claude mcp add --transport http warmr https://app.warmr.so/api/mcp --header "Authorization: Bearer ${WARMR_TOKEN}"
```
