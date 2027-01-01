# Warmr setup prompts

Copy the prompt for your agent and paste it into that agent. All four attach the same public Warmr CLI and MCP server from [dylanpakd-cyber/warmr-cli](https://github.com/dylanpakd-cyber/warmr-cli). The full guide is at https://docs.warmr.so/agents/connect.

- [Claude Code](#claude-code) ([single file](setup/claude-code.md))
- [Codex](#codex) ([single file](setup/codex.md))
- [Grok Bot](#grok-bot) ([single file](setup/grok-bot.md))
- [Any MCP client](#any-mcp-client) ([single file](setup/general.md))

## Claude Code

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

## Codex

Paste the prompt below into Codex on the Mac where Warmr is installed. It adds the Warmr MCP server to your Codex settings, walks you through the permissions Warmr needs, and lists your accounts.

```text
I'm setting up Warmr, my own app on my Mac, to connect with Codex. Node.js 18+ is installed and the Warmr Mac app is open.

This uses the public, MIT-licensed `@warmr/cli` npm package, with source at https://github.com/dylanpakd-cyber/warmr-cli (setup docs: https://docs.warmr.so/agents/connect). The connection uses the full Warmr tool set with changes enabled; Warmr still applies its own permissions.

Please follow these steps:

1. Check existing MCP servers first (for example, `codex mcp list`). If a server named `warmr` already exists, don't overwrite it—verify the existing setup or tell me what's configured.
2. Otherwise, add Warmr with:
   codex mcp add warmr -- npx -y @warmr/cli mcp
   (If I prefer the hosted HTTP MCP instead, the endpoint is `https://app.warmr.so/api/mcp` with an optional `Authorization: Bearer` token created at https://app.warmr.so/connect-agent.)
3. Approvals: before I approve a command or tool for the first time, tell me in one line what it does. In Codex it is fine for me to approve `npx -y @warmr/cli` commands and the `warmr` MCP tools for the rest of the session so you don't have to ask again.
4. Mac permissions: run `npx -y @warmr/cli permissions status`. For each permission that needs approval, run `npx -y @warmr/cli permissions allow --permission <name>` to open the right page of System Settings, then tell me exactly what to turn on there (for example: Privacy & Security, Bluetooth, turn on Warmr). Wait for me, then check again until every permission shows allowed. If it says this needs Warmr 4.0.1 or later, tell me to update the Warmr app and carry on.
5. Learn what you can do with `npx -y @warmr/cli help`: accounts, warm-ups and warm-up times, clips and Cloud Drop, the posting schedule, phones, permissions, proxies, Autopilot, settings, templates, runs and the Warmr app. Use the `warmr` MCP tools when they are loaded, and the `npx -y @warmr/cli <noun> <verb>` commands otherwise; both do the same things. Default to drafts and only post live when I ask for a specific clip.
6. Finish by verifying: call `warmr.accounts.list` (over hosted HTTP, `warmr.handles.list`) and tell me what you see, each account with its platform and phone.
7. If this session can't see newly added MCP tools until a reload, verify with the CLI check:
   npx -y @warmr/cli accounts list
   and tell me to reload Codex so the MCP tools appear.
```

## Grok Bot

Paste the prompt below into Grok Bot. Grok Bot runs the commands on your Mac through **Execution on this computer**, so it can use the Warmr CLI directly.

```text
I'm setting up Warmr, my own app on my Mac, so you can work with it. Node.js 18+ is installed and the Warmr Mac app is open.

This setup uses the public, MIT-licensed `@warmr/cli` npm package, with source at https://github.com/dylanpakd-cyber/warmr-cli (setup docs: https://docs.warmr.so/agents/connect). The connection exposes the full Warmr tool set with changes enabled; Warmr still applies its own permissions.

Please set this up using either option below:

1. Local Mac CLI (preferred if you have local computer execution):
   - First check whether `warmr` is already installed (`which warmr`). If it already exists, don't overwrite it—verify the existing installation or let me know.
   - Otherwise, install it globally with:
     npm i -g @warmr/cli
   - After installing, you can run commands with the `warmr` CLI directly.

2. Custom remote MCP connector (alternative):
   - First check if a connector or server named `warmr` already exists. If it does, don't overwrite it—verify it or tell me.
   - Otherwise, add a remote MCP connector at `https://app.warmr.so/api/mcp`. If an `Authorization: Bearer` header is needed, pause and ask me for a connector token from https://app.warmr.so/connect-agent.

Then:
- Approvals: before I approve a command for the first time, tell me in one line what it does. It is fine for me to always allow `warmr` and `npx -y @warmr/cli` commands, and the `warmr` connector tools.
- Mac permissions (with the local CLI): run `warmr permissions status`. For each permission that needs approval, run `warmr permissions allow --permission <name>` to open the right page of System Settings, then tell me exactly what to turn on there (for example: Privacy & Security, Bluetooth, turn on Warmr). Wait for me, then check again until every permission shows allowed. If it says this needs Warmr 4.0.1 or later, tell me to update the Warmr app and carry on.
- Learn what you can do with `warmr help`: accounts, warm-ups and warm-up times, clips and Cloud Drop, the posting schedule, phones, permissions, proxies, Autopilot, settings, templates, runs and the Warmr app. Default to drafts and only post live when I ask for a specific clip.

To verify when done:
- Run `warmr accounts list` if using the CLI, or call `warmr.accounts.list` (over the hosted connector, `warmr.handles.list`) if using MCP, and tell me what you see, each account with its platform and phone.
- If you added a remote MCP connector and this chat can't see newly added MCP tools until reload, verify with:
  npx -y @warmr/cli accounts list
  and let me know to reload so the MCP tools become available.
```

## Any MCP client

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
