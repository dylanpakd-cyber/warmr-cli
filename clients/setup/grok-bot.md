# Set up Warmr in Grok Bot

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
