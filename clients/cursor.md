# Cursor

After Claude Code setup, launch Cursor with WARMR_TOKEN set. Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "warmr": {
      "url": "https://app.warmr.so/api/mcp",
      "headers": { "Authorization": "Bearer ${env:WARMR_TOKEN}" }
    }
  }
}
```
