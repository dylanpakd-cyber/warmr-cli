# Set up Warmr in any MCP client

Paste the prompt below into any agent that can edit its own MCP settings or run commands on your Mac.

```text
I'm setting up Warmr, my own app on my Mac, as an MCP server in this client. For local stdio setup, Node.js 18+ is installed and the Warmr Mac app is open.

This uses the public, MIT-licensed `warmr-cli` package from https://github.com/dylanpakd-cyber/warmr-cli (setup docs: https://docs.warmr.so/agents/connect). The connection uses the full Warmr tool set with changes enabled; Warmr still applies its own permissions.

Please follow these steps:

1. Check my current MCP configuration first. If a server named `warmr` already exists, don't overwrite it—verify the existing one or tell me what's there.
2. Otherwise, configure a server named `warmr`. Use local stdio by default if this client supports command servers; use hosted HTTP only if this client supports URL servers exclusively:
   - Local stdio:
     - Command: `npx`
     - Args: `["-y", "https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz", "mcp"]`
     - Full command:
       npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz mcp
   - Or hosted HTTP MCP:
     - URL: `https://app.warmr.so/api/mcp`
     - Optional header: `Authorization: Bearer <token>` (if needed, ask me for a connector token from https://app.warmr.so/connect-agent).
3. Verify the connection by calling `warmr.accounts.list` (over hosted HTTP, `warmr.handles.list`) and tell me what you see.
4. If this chat can't see newly added MCP tools until a reload, verify with the CLI check:
   npx -y https://github.com/dylanpakd-cyber/warmr-cli/archive/refs/heads/main.tar.gz accounts list
   and let me know to reload the client so the MCP tools load.
```
