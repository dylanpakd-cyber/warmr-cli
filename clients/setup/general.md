# Set up Warmr in any MCP client

Paste the prompt below into any agent that can edit its own MCP settings or run commands on your Mac.

```text
I'm setting up Warmr, my own app on my Mac, as an MCP server in this client. For local stdio setup, Node.js 18+ is installed and the Warmr Mac app is open.

This uses the public, MIT-licensed `@warmr/cli` npm package, with source at https://github.com/dylanpakd-cyber/warmr-cli (setup docs: https://docs.warmr.so/agents/connect). The connection uses the full Warmr tool set with changes enabled; Warmr still applies its own permissions.

Please follow these steps:

1. Check my current MCP configuration first. If a server named `warmr` already exists, don't overwrite it—verify the existing one or tell me what's there.
2. Otherwise, configure a server named `warmr`. Use local stdio by default if this client supports command servers; use hosted HTTP only if this client supports URL servers exclusively:
   - Local stdio:
     - Command: `npx`
     - Args: `["-y", "@warmr/cli", "mcp"]`
     - Full command:
       npx -y @warmr/cli mcp
   - Or hosted HTTP MCP:
     - URL: `https://app.warmr.so/api/mcp`
     - Optional header: `Authorization: Bearer <token>` (if needed, ask me for a connector token from https://app.warmr.so/connect-agent).
3. Approvals: before I approve a command or tool for the first time, tell me in one line what it does. If this client offers to always allow them, it is fine for me to always allow `npx -y @warmr/cli` commands and the `warmr` MCP tools.
4. Mac permissions: run `npx -y @warmr/cli permissions status`. For each permission that needs approval, run `npx -y @warmr/cli permissions allow --permission <name>` to open the right page of System Settings, then tell me exactly what to turn on there (for example: Privacy & Security, Bluetooth, turn on Warmr). Wait for me, then check again until every permission shows allowed. If it says this needs Warmr 4.0.1 or later, tell me to update the Warmr app and carry on.
5. Learn what you can do with `npx -y @warmr/cli help`: accounts, warm-ups and warm-up times, clips and Cloud Drop, the posting schedule, phones, permissions, proxies, Autopilot, settings, templates, runs and the Warmr app. Use the `warmr` MCP tools when they are loaded, and the `npx -y @warmr/cli <noun> <verb>` commands otherwise; both do the same things. Default to drafts and only post live when I ask for a specific clip.
6. Finish by verifying: call `warmr.accounts.list` (over hosted HTTP, `warmr.handles.list`) and tell me what you see, each account with its platform and phone.
7. If this session can't see newly added MCP tools until a reload, verify with the CLI check:
   npx -y @warmr/cli accounts list
   and tell me to reload the client so the MCP tools appear.
```
