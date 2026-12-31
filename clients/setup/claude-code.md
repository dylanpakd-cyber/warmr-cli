# Set up Warmr in Claude Code

Paste the prompt below into Claude Code on the Mac where Warmr is installed. It adds the Warmr MCP server to your user settings, walks you through the permissions Warmr needs, and lists your accounts.

```text
I'm setting up Warmr, my own app on my Mac, to connect with Claude Code. Node.js 18+ is installed and the Warmr Mac app is open.

This uses the public, MIT-licensed `@warmr/cli` npm package, with source at https://github.com/dylanpakd-cyber/warmr-cli (setup docs: https://docs.warmr.so/agents/connect). The connection uses the full Warmr tool set with changes enabled; Warmr still applies its own permissions.

Please follow these steps:

1. Check existing MCP servers first (for example, `claude mcp list`). If a server named `warmr` already exists, don't overwrite it—verify the existing setup or tell me what's configured.
2. Otherwise, add Warmr at user scope with:
   claude mcp add --scope user warmr -- npx -y @warmr/cli mcp
   (If I ever want the hosted HTTP MCP instead, the endpoint is `https://app.warmr.so/api/mcp` with an optional `Authorization: Bearer` token created at https://app.warmr.so/connect-agent.)
3. Approvals: before I approve a command or tool for the first time, tell me in one line what it does. In Claude Code it is fine for me to choose the option that doesn't ask again for `npx -y @warmr/cli` commands and for the `warmr` MCP tools.
4. Mac permissions: run `npx -y @warmr/cli permissions status`. For each permission that needs approval, run `npx -y @warmr/cli permissions allow --permission <name>` to open the right page of System Settings, then tell me exactly what to turn on there (for example: Privacy & Security, Bluetooth, turn on Warmr). Wait for me, then check again until every permission shows allowed. If it says this needs Warmr 4.0.1 or later, tell me to update the Warmr app and carry on.
5. Learn what you can do with `npx -y @warmr/cli help`: accounts, warm-ups and warm-up times, clips and Cloud Drop, the posting schedule, phones, permissions, proxies, Autopilot, settings, templates, runs and the Warmr app. Use the `warmr` MCP tools when they are loaded, and the `npx -y @warmr/cli <noun> <verb>` commands otherwise; both do the same things. Default to drafts and only post live when I ask for a specific clip.
6. Finish by verifying: call `warmr.accounts.list` (over hosted HTTP, `warmr.handles.list`) and tell me what you see, each account with its platform and phone.
7. If this session can't see newly added MCP tools until a reload, verify with the CLI check:
   npx -y @warmr/cli accounts list
   and tell me to reload Claude Code so the MCP tools appear.
```
