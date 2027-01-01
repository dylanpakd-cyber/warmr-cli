# CLI

Run `npx -y @warmr/cli` or, from a clone, `node bin/warmr.mjs` in place of `warmr`. Use `--help` after any tool command for its flags. For values starting with dashes, use `--caption=...`.

Run `warmr help` for every command grouped by noun, `warmr help <noun>` for one group, and `warmr <noun> <verb> --help` for every flag.

## Warmr app commands

These run on the Mac where the Warmr app is installed and open. Each one does the same as the Warmr MCP tool of the same name, and the Warmr window updates right away. Changes that need Warmr 4.0.1 say so; on an older Warmr app the command says it needs 4.0.1 and that the next step is to update the app.

<!-- commands:start -->
### Accounts

| Command | Purpose |
| --- | --- |
| `warmr accounts list` | List the accounts in the Warmr app on this Mac, with each account list and phone. |
| `warmr accounts add --list-id <id> --handle <handle>` | Add handles to an account list. The Accounts page updates right away. Needs Warmr 4.0.1 or later. |
| `warmr accounts add-everywhere --handle <handle>` | Add one handle on TikTok, Instagram and Facebook on one phone. A handle already there is left as it is. Needs Warmr 4.0.1 or later. |
| `warmr accounts create-list --name <name> --phone <phone> --platform <tiktok\|instagram\|facebook>` | Create an account list for one platform on one phone, when warmr accounts list has none. Needs Warmr 4.0.1 or later. |
| `warmr accounts update --list-id <id> --entry-id <id> --username <handle>` | Rename an account or change its nickname. Needs Warmr 4.0.1 or later. |
| `warmr accounts remove (--handle <handle> \| --list-id <id> --entry-id <id>)` | Remove a handle. Removing a handle that is not there changes nothing. Needs Warmr 4.0.1 or later. |
| `warmr accounts delete-list --list-id <id>` | Delete one account list, the same as Delete on the Accounts page. Warm-ups and warm-up steps that only that list used go with it. Needs Warmr 4.0.1 or later. |
| `warmr accounts set-time-zone --list-id <id> --entry-id <id> --timezone <zone>` | Set one account's time zone, the same as the time zone picker on the Accounts page, whether or not it is in warm-up. Needs Warmr 4.0.1 or later. |
| `warmr accounts incubate --handle <handle>` | Add a handle and start its warm-up. Warmr picks the account age, niche and daily warm time, and shows a summary. Run it again with --age, --keyword or --warm-time to change a choice. Can take several minutes. Needs Warmr 4.0.1 or later. |

### Warm-ups

| Command | Purpose |
| --- | --- |
| `warmr warmup list` | List warm-ups with their accounts, progress, warm times and whether each is paused. |
| `warmr warmup status` | Show how each warm-up is going: its day, warm time, time zone and whether it is paused. |
| `warmr warmup start --handle <handle>` | Start a warm-up for an account, the same as warmr accounts incubate. Can take several minutes. Needs Warmr 4.0.1 or later. |
| `warmr warmup stop --id <id>` | Stop a warm-up. Its history is kept. Needs Warmr 4.0.1 or later. |
| `warmr warmup pause --id <id>` | Pause a warm-up. Progress and earned days are kept. |
| `warmr warmup resume --id <id>` | Resume a paused warm-up where it left off. |
| `warmr warmup reset --id <id>` | Start a warm-up again from day 1. Needs Warmr 4.0.1 or later. |
| `warmr warmup schedule --id <id>` | Set when a warm-up runs: its daily time, a different time on some days, and its time zone. Progress is kept. Needs Warmr 4.0.1 or later. |
| `warmr warmup graduate --id <id>` | Move one account out of warm-up to Keep warming, the same as Move to Keep warming or Mark ready to post on the Warm-up screen. Needs Warmr 4.0.1 or later. |

### Warm-up times (per phone)

| Command | Purpose |
| --- | --- |
| `warmr routines list` | List the warm-up times of each phone: times, days, whether it is running and the next run. Needs Warmr 4.0.1 or later. |
| `warmr routines update --id <id>` | Set the times and days a phone warms its accounts. Needs Warmr 4.0.1 or later. |
| `warmr routines run (--id <id> \| --phone <phone>)` | Warm a phone's accounts now. Needs Warmr 4.0.1 or later. |
| `warmr routines stop (--id <id> \| --phone <phone>)` | Stop a phone's warm-up that is going now. Needs Warmr 4.0.1 or later. |
| `warmr routines move-step --position <number> (--id <id> \| --phone <phone>)` | Move one account to a new place in its phone's warm-up order, the same as dragging it on the Warm-up times tab. Needs Warmr 4.0.1 or later. |

### Clips and Cloud Drop

| Command | Purpose |
| --- | --- |
| `warmr clips drop --file <file> (--account <handle> \| --all)` | Put one video on one, several or all accounts. Saved as a draft unless --post-now. Uses Cloud Drop when this Mac is signed in to Warmr, on every plan. Needs Warmr 4.0.1 or later. |
| `warmr clips status` | Show where each dropped clip is, per account: queued, posting, saved as a draft, posted, failed or needs review. Needs Warmr 4.0.1 or later. |

### Schedule

| Command | Purpose |
| --- | --- |
| `warmr schedule list` | List scheduled, posted and failed posts (completed posts from the last 14 days). |
| `warmr schedule import --csv <file>` | Schedule clips for posting from a CSV, like Import CSV on the Schedule page. Needs Warmr 4.0.1 or later. |
| `warmr schedule template --platform <tiktok\|instagram>` | Get a starter schedule CSV filled in with your account handles. Needs Warmr 4.0.1 or later. |
| `warmr schedule edit --id <id>` | Change the time or caption of a queued post. The post is saved as a draft. |
| `warmr schedule retry --id <id>` | Try failed posts again now. |
| `warmr schedule cancel --id <id>` | Cancel queued posts. History is kept. |
| `warmr schedule dismiss --id <id>` | Clear failed posts from the Schedule page. History is kept. |
| `warmr schedule staged` | List posts that are ready on the Post board, with their IDs. |
| `warmr schedule post --job <id>` | Run one ready post now. Saved as a draft unless --post-now. |

### Phones

| Command | Purpose |
| --- | --- |
| `warmr phones status` | Show each phone: its name, whether it is connected, its accounts and its proxy. Needs Warmr 4.0.1 or later. |
| `warmr phones list` | List phones with their names and IDs. |
| `warmr phones check` | Check whether each phone is ready to run, with the next step for any that is not. |
| `warmr phones restart-connection` | Restart the connection between this Mac and one phone, or every phone, when a phone stopped answering. Needs Warmr 4.0.1 or later. |
| `warmr phones reset-helper --phone <phone>` | Reset the Warmr helper for one phone so the next run starts clean, when a run on it never ended. Needs Warmr 4.0.1 or later. |
| `warmr phones reboot --phone <phone>` | Restart one iPhone, the last step when restarting the connection and resetting the helper did not help. The phone is away for about 1 to 2 minutes. Needs Warmr 4.0.1 or later. |

### Permissions

| Command | Purpose |
| --- | --- |
| `warmr permissions status` | List the Mac permissions Warmr needs, each marked allowed or needs approval. Needs Warmr 4.0.1 or later. |
| `warmr permissions allow --permission <permission>` | Ask the Mac for this permission, or open the System Settings page where the person turns it on for Warmr. Needs Warmr 4.0.1 or later. |

### Proxies

| Command | Purpose |
| --- | --- |
| `warmr proxies list` | List proxies and the phone each one is assigned to. Needs Warmr 4.0.1 or later. |
| `warmr proxies create --name <name> --host <host> --port <number>` | Add a proxy, and optionally put a phone on it. Needs Warmr 4.0.1 or later. |
| `warmr proxies update --proxy <id>` | Change a proxy. Needs Warmr 4.0.1 or later. |
| `warmr proxies delete --proxy <id>` | Delete a proxy. Phones on it go direct again. Needs Warmr 4.0.1 or later. |
| `warmr proxies assign --proxy <id>` | Put a phone on a proxy. |
| `warmr proxies unassign --proxy <id>` | Take a proxy off its phone. The phone goes direct again. Needs Warmr 4.0.1 or later. |
| `warmr proxies gateway-status` | Show whether this Mac's built-in proxy gateway is set up and running. Needs Warmr 4.0.1 or later. |

### Autopilot

| Command | Purpose |
| --- | --- |
| `warmr autopilot status` | Show what Autopilot has paused, for every phone or one. |
| `warmr autopilot pause` | Pause new Autopilot work, for every phone or one. An account already running finishes. |
| `warmr autopilot resume` | Resume Autopilot work, for every phone or one. |
| `warmr autopilot schedule` | Show each phone's Autopilot schedule, the same as the Schedule sheet on Home: mode, times, days, wake window, runs per day and daily cap. Needs Warmr 4.0.1 or later. |
| `warmr autopilot set-schedule --phone <phone>` | Set one phone's Autopilot schedule, the same as Done on the Schedule sheet. Anything left out stays as it is. Needs Warmr 4.0.1 or later. |

### Settings

| Command | Purpose |
| --- | --- |
| `warmr settings list` | List Warmr settings and their values. Needs Warmr 4.0.1 or later. |
| `warmr settings get --key <setting>` | Show one Warmr setting. Needs Warmr 4.0.1 or later. |
| `warmr settings set --key <setting> --value <value>` | Change one Warmr setting. Needs Warmr 4.0.1 or later. |

### Templates

| Command | Purpose |
| --- | --- |
| `warmr templates list` | List warm-up templates. |
| `warmr templates show --id <id>` | Show one warm-up template: how many videos, watch times and how often it likes and follows. |
| `warmr templates delete --id <id>` | Delete one warm-up template, the same as Delete on the Templates page. A template still in use is kept and the reply says so. Needs Warmr 4.0.1 or later. |

### Runs

| Command | Purpose |
| --- | --- |
| `warmr runs list` | List finished runs, newest first, with the result for each account. |
| `warmr runs show --id <id>` | Show how one run ended, per account. |
| `warmr runs active` | List runs going on now. |
| `warmr runs configs` | List saved run setups with their phone, template and account list. |
| `warmr runs start --config <id>` | Start a saved run setup on its phone. |
| `warmr runs stop --config <id>` | Stop a run setup that is going now. |

### Warmr app

| Command | Purpose |
| --- | --- |
| `warmr app navigate` | Open a page of the Warmr window on this Mac so the person sees it. Changes nothing. Without --page, says which page is open. |
| `warmr app setup` | Show how far setup is and the next step, including anything the person must do. |
| `warmr app check` | Check Warmr health and get one next step. |
| `warmr app activity` | Show recent Autopilot activity. |

### Status

| Command | Purpose |
| --- | --- |
| `warmr status` | Show the Warmr app version, connected phones and runs going now. |
<!-- commands:end -->

## Hosted connector and agent setup

| Command | Purpose |
| --- | --- |
| `warmr setup` | Show client settings and check a configured token. |
| `warmr setup status` | Check the handshake and list tool names. |
| `warmr tools` | List server tools or use the bundled catalog offline. |
| `warmr handles list` | Find phones and account IDs. |
| `warmr handles register` | Register a name on a chosen phone. |
| `warmr clips upload` | Hash, prepare, upload and confirm a file. |
| `warmr clips prepare` | Prepare an upload. The CLI hides the private URL. |
| `warmr clips confirm` | Verify an upload after PUT. |
| `warmr clips plan` | Preview a draft time or find an existing run. |
| `warmr clips schedule` | Schedule the approved plan. |
| `warmr clips status --run-id <id>` | Check a hosted run by ID. Without `--run-id`, `warmr clips status` checks clips dropped from this Mac. |
| `warmr call <tool> '<json args>'` | Call a full tool name with a JSON object. Warmr app tools go to the app on this Mac when it is installed; hosted tools go to the hosted connector. |
| `warmr mcp` | Run a stdio MCP server. See below. |
| `warmr attach` | Print attach commands and JSON config. |

Use `--json` for JSON data. Private upload URLs are always omitted. Use `clips upload` for local files. For example: `warmr call warmr.handles.list '{}'`.

Only `WARMR_TOKEN` supplies credentials. `--endpoint` overrides `WARMR_MCP_URL`, which defaults to `https://app.warmr.so/api/mcp`. Use only trusted endpoints: they receive your token.

## `warmr mcp`

A persistent stdio MCP server that reads and writes newline-delimited JSON-RPC. It writes only JSON-RPC to stdout. Messages go to stderr.

- With the Warmr app installed on this Mac, it starts the app's MCP server. `--readonly` limits it to read-only tools.
- Without the app, or with `--remote`, it forwards each message to the hosted connector (`WARMR_MCP_URL` or `--endpoint`, default `https://app.warmr.so/api/mcp`) using `WARMR_TOKEN`. IDs, notifications and errors are passed through.
- `--local` requires the app. With neither the app nor a token, it exits with code 3 and explains why on stderr.

`WARMR_APP_PATH` points to a Warmr app in a different location.
