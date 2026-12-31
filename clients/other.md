# Other MCP clients

After Claude Code setup, select Streamable HTTP. Adapt the keys to your client and supply `<token>` through its secret store.

```json
{
  "mcpServers": {
    "warmr": {
      "type": "http",
      "url": "https://app.warmr.so/api/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```
