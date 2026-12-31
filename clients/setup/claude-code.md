# Set up Warmr in Claude Code

Paste the prompt below into Claude Code on the Mac where Warmr is installed. It adds the Warmr MCP server to your user settings and lists your accounts.

```text
I'm setting up Warmr, my own app on my Mac, to connect with Claude Code. Node.js 18+ is installed and the Warmr Mac app is open.

This uses the public, MIT-licensed `warmr-cli` package from https://github.com/dylanpakd-cyber/warmr-cli (setup docs: https://docs.warmr.so/agents/connect). The connection uses the full Warmr tool set with changes enabled; Warmr still applies its own permissions.

Please follow these steps:

1. Check existing MCP servers first (for example, `claude mcp list`). If a server named `warmr` already exists, don't overwrite it—verify the existing setup or tell me what's configured.
2. Otherwise, add Warmr at user scope with:
   claude mcp add --scope user warmr -- npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz mcp
   (If I ever want the hosted HTTP MCP instead, the endpoint is `https://app.warmr.so/api/mcp` with an optional `Authorization: Bearer` token created at https://app.warmr.so/connect-agent.)
3. Verify the connection by calling `warmr.accounts.list` (over hosted HTTP, `warmr.handles.list`) and tell me what you see.
4. If this session can't see newly added MCP tools until a reload, verify with the CLI check:
   npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz accounts list
   and tell me to reload Claude Code so the MCP tools appear.
```
