# Warmr reference

## Warmr app commands

Run these on the Mac where the Warmr app is installed and open, as `warmr <noun> <verb>` (or `npx -y @warmr/cli <noun> <verb>`). Add `--json` for compact JSON. Each command does the same as the matching Warmr MCP tool.

### Accounts

```text
warmr accounts list
List the accounts in the Warmr app on this Mac, with each account list and phone.
  --json Print compact JSON.
```

```text
warmr accounts add --list-id <id> --handle <handle>
Add handles to an account list. The Accounts page updates right away. Needs Warmr 4.0.1 or later.
  --list-id <id> (required) Account list ID from warmr accounts list.
  --handle <handle> (required) (repeatable) Handle to add. Repeat for more.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr accounts add-everywhere --handle <handle>
Add one handle on TikTok, Instagram and Facebook on one phone. A handle already there is left as it is. Needs Warmr 4.0.1 or later.
  --handle <handle> (required) Handle to add on TikTok, Instagram and Facebook.
  --phone <phone> Only this phone (name or ID from warmr phones list).
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr accounts create-list --name <name> --phone <phone> --platform <tiktok|instagram|facebook>
Create an account list for one platform on one phone, when warmr accounts list has none. Needs Warmr 4.0.1 or later.
  --name <name> (required) Name for the new list.
  --phone <phone> (required) Phone ID from warmr phones list.
  --platform <tiktok|instagram|facebook> (required) Platform of the list.
  --handle <handle> (repeatable) Handle to put in the list. Repeat for more.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr accounts update --list-id <id> --entry-id <id> --username <handle>
Rename an account or change its nickname. Needs Warmr 4.0.1 or later.
  --list-id <id> (required) Account list ID from warmr accounts list.
  --entry-id <id> (required) Account ID from warmr accounts list.
  --username <handle> (required) New handle.
  --nickname <name> New nickname.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr accounts remove (--handle <handle> | --list-id <id> --entry-id <id>)
Remove a handle. Removing a handle that is not there changes nothing. Needs Warmr 4.0.1 or later.
  --handle <handle> Handle to remove from TikTok, Instagram and Facebook.
  --platform <tiktok|instagram|facebook> Only this platform.
  --phone <phone> Only this phone (name or ID from warmr phones list).
  --list-id <id> With --entry-id: remove one account from this list.
  --entry-id <id> Account ID from warmr accounts list.
  --dry-run Check without saving.
  Give --handle or --list-id with --entry-id.
  --json Print compact JSON.
```

```text
warmr accounts delete-list --list-id <id>
Delete one account list, the same as Delete on the Accounts page. Warm-ups and warm-up steps that only that list used go with it. Needs Warmr 4.0.1 or later.
  --list-id <id> (required) List ID from warmr accounts list.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr accounts set-time-zone --list-id <id> --entry-id <id> --timezone <zone>
Set one account's time zone, the same as the time zone picker on the Accounts page, whether or not it is in warm-up. Needs Warmr 4.0.1 or later.
  --list-id <id> (required) List ID from warmr accounts list.
  --entry-id <id> (required) Account ID from warmr accounts list.
  --timezone <zone> (required) Time zone, e.g. America/New_York. Use "" for this Mac.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr accounts incubate --handle <handle>
Add a handle and start its warm-up. Warmr picks the account age, niche and daily warm time, and shows a summary. Run it again with --age, --keyword or --warm-time to change a choice. Can take several minutes. Needs Warmr 4.0.1 or later.
  --handle <handle> (required) Handle to incubate.
  --phone <phone> Only this phone (name or ID from warmr phones list).
  --platform <tiktok|instagram|facebook> (repeatable) Only this platform. Repeat for more.
  --timezone <zone> Time zone of the audience, e.g. America/New_York.
  --facebook-name <name> Facebook profile name, if it differs from the handle.
  --age <new|active|dormant> Account age, if you know it: new, active or dormant.
  --keyword <term> (repeatable) Niche search term. Repeat for more (up to 8).
  --warm-time <HH:MM> Daily warm time, 24 h HH:MM.
  --replace Start the warm-up again from day 1.
  --dry-run Show the plan without saving.
  --json Print compact JSON.
```

### Warm-ups

```text
warmr warmup list
List warm-ups with their accounts, progress, warm times and whether each is paused.
  --json Print compact JSON.
```

```text
warmr warmup status
Show how each warm-up is going: its day, warm time, time zone and whether it is paused.
  --json Print compact JSON.
```

```text
warmr warmup start --handle <handle>
Start a warm-up for an account, the same as warmr accounts incubate. Can take several minutes. Needs Warmr 4.0.1 or later.
  --handle <handle> (required) Account to warm up.
  --phone <phone> Only this phone (name or ID from warmr phones list).
  --platform <tiktok|instagram|facebook> (repeatable) Only this platform. Repeat for more.
  --timezone <zone> Time zone of the audience, e.g. America/New_York.
  --dry-run Show the plan without saving.
  --json Print compact JSON.
```

```text
warmr warmup stop --id <id>
Stop a warm-up. Its history is kept. Needs Warmr 4.0.1 or later.
  --id <id> (required) Warm-up ID from warmr warmup list.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr warmup pause --id <id>
Pause a warm-up. Progress and earned days are kept.
  --id <id> (required) Warm-up ID from warmr warmup list.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr warmup resume --id <id>
Resume a paused warm-up where it left off.
  --id <id> (required) Warm-up ID from warmr warmup list.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr warmup reset --id <id>
Start a warm-up again from day 1. Needs Warmr 4.0.1 or later.
  --id <id> (required) Warm-up ID from warmr warmup list.
  --days <number> Length of the new warm-up in days.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr warmup schedule --id <id>
Set when a warm-up runs: its daily time, a different time on some days, and its time zone. Progress is kept. Needs Warmr 4.0.1 or later.
  --id <id> (required) Warm-up ID from warmr warmup list.
  --time <HH:MM> Daily warm time, 24 h HH:MM.
  --day-time <DAY=HH:MM> (repeatable) Different time on one warm-up day, as DAY=HH:MM (e.g. 3=10:00), or DAY=default to undo it. Repeat for more.
  --timezone <zone> Time zone for the warm times, e.g. America/New_York. Use "" for this Mac.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr warmup graduate --id <id>
Move one account out of warm-up to Keep warming, the same as Move to Keep warming or Mark ready to post on the Warm-up screen. Needs Warmr 4.0.1 or later.
  --id <id> (required) Warm-up ID from warmr warmup list.
  --dry-run Check without saving.
  --json Print compact JSON.
```

### Warm-up times (per phone)

```text
warmr routines list
List the warm-up times of each phone: times, days, whether it is running and the next run. Needs Warmr 4.0.1 or later.
  --json Print compact JSON.
```

```text
warmr routines update --id <id>
Set the times and days a phone warms its accounts. Needs Warmr 4.0.1 or later.
  --id <id> (required) Warm-up times ID from warmr routines list.
  --time <HH:MM> (repeatable) Time to run, 24 h HH:MM. Repeat for more.
  --weekday <number> (repeatable) Day to run, 1 (Sunday) to 7 (Saturday). Repeat for more.
  --on Run at these times.
  --off Stop running at set times.
  --gap <number> Seconds between accounts (5 to 300).
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr routines run (--id <id> | --phone <phone>)
Warm a phone's accounts now. Needs Warmr 4.0.1 or later.
  --id <id> Warm-up times ID from warmr routines list.
  --phone <phone> Phone ID from warmr phones list.
  --dry-run Check without saving.
  Give --id or --phone.
  --json Print compact JSON.
```

```text
warmr routines stop (--id <id> | --phone <phone>)
Stop a phone's warm-up that is going now. Needs Warmr 4.0.1 or later.
  --id <id> Warm-up times ID from warmr routines list.
  --phone <phone> Phone ID from warmr phones list.
  --dry-run Check without saving.
  Give --id or --phone.
  --json Print compact JSON.
```

```text
warmr routines move-step --position <number> (--id <id> | --phone <phone>)
Move one account to a new place in its phone's warm-up order, the same as dragging it on the Warm-up times tab. Needs Warmr 4.0.1 or later.
  --id <id> Warm-up times ID from warmr routines list.
  --phone <phone> Phone ID from warmr phones list.
  --account-id <id> Account ID from warmr accounts list.
  --handle <handle> Or the account handle.
  --position <number> (required) New place in the order, 1 is first. Past the end moves it last.
  --dry-run Check without saving.
  Give --id or --phone.
  --json Print compact JSON.
```

### Clips and Cloud Drop

```text
warmr clips drop --file <file> (--account <handle> | --all)
Put one video on one, several or all accounts. Saved as a draft unless --post-now. Uses Cloud Drop when this Mac is signed in to Warmr, on every plan. Needs Warmr 4.0.1 or later.
  --file <file> (required) Video on this Mac (.mp4, .mov, .m4v or .avi).
  --account <handle> (repeatable) Handle to post to. Repeat for more.
  --all Every TikTok, Instagram and Facebook account.
  --caption <text> Caption.
  --at <time> Time, ISO 8601, e.g. 2027-01-02T15:00:00Z. Default: as soon as the phone is free.
  --post-now Post live instead of saving a draft. Only when the person asks for it.
  Give --account or --all.
  --json Print compact JSON.
```

```text
warmr clips status
Show where each dropped clip is, per account: queued, posting, saved as a draft, posted, failed or needs review. Needs Warmr 4.0.1 or later.
  --account <handle> Only this handle.
  --clip <file name> Only this video, by file name.
  --from <time> From this time, ISO 8601.
  --to <time> Up to this time, ISO 8601.
  --json Print compact JSON.
```

### Schedule

```text
warmr schedule list
List scheduled, posted and failed posts (completed posts from the last 14 days).
  --status <status> Only posts with this status, e.g. scheduled, posted, draftSaved or error.
  --account <handle> Only this handle.
  --from <time> From this time, ISO 8601 with time zone.
  --to <time> Up to this time, ISO 8601 with time zone.
  --json Print compact JSON.
```

```text
warmr schedule import --csv <file>
Schedule clips for posting from a CSV, like Import CSV on the Schedule page. Needs Warmr 4.0.1 or later.
  --csv <file> (required) Schedule CSV on this Mac (see warmr schedule template).
  --media-folder <folder> Folder with the videos named in the CSV.
  --mode <validate|stage|schedule> validate (default) only checks; stage adds the posts; schedule adds and queues them.
  --timezone <zone> Time zone for times in the CSV.
  --per-day <number> Posts per day per account when the CSV has no times (1 to 12).
  --allow-partial Import the good rows even if some rows have problems.
  --json Print compact JSON.
```

```text
warmr schedule template --platform <tiktok|instagram>
Get a starter schedule CSV filled in with your account handles. Needs Warmr 4.0.1 or later.
  --platform <tiktok|instagram> (required) Platform for the CSV.
  --json Print compact JSON.
```

```text
warmr schedule edit --id <id>
Change the time or caption of a queued post. The post is saved as a draft.
  --id <id> (required) Post ID from warmr schedule list.
  --at <time> New time, ISO 8601 with time zone.
  --caption <text> New caption. Empty clears it.
  --draft Save as a draft instead of posting live.
  --confirm Save the change. Without it you get a preview to show the person first.
  --json Print compact JSON.
```

```text
warmr schedule retry --id <id>
Try failed posts again now.
  --id <id> (required) (repeatable) Post ID from warmr schedule list. Repeat for more (up to 50).
  --confirm Save the change. Without it you get a preview to show the person first.
  --json Print compact JSON.
```

```text
warmr schedule cancel --id <id>
Cancel queued posts. History is kept.
  --id <id> (required) (repeatable) Post ID from warmr schedule list. Repeat for more (up to 50).
  --confirm Save the change. Without it you get a preview to show the person first.
  --json Print compact JSON.
```

```text
warmr schedule dismiss --id <id>
Clear failed posts from the Schedule page. History is kept.
  --id <id> (required) (repeatable) Post ID from warmr schedule list. Repeat for more (up to 50).
  --confirm Save the change. Without it you get a preview to show the person first.
  --json Print compact JSON.
```

```text
warmr schedule staged
List posts that are ready on the Post board, with their IDs.
  --json Print compact JSON.
```

```text
warmr schedule post --job <id>
Run one ready post now. Saved as a draft unless --post-now.
  --job <id> (required) Post ID from warmr schedule staged.
  --post-now Post live instead of saving a draft. Only when the person asks for it.
  --json Print compact JSON.
```

### Phones

```text
warmr phones status
Show each phone: its name, whether it is connected, its accounts and its proxy. Needs Warmr 4.0.1 or later.
  --json Print compact JSON.
```

```text
warmr phones list
List phones with their names and IDs.
  --json Print compact JSON.
```

```text
warmr phones check
Check whether each phone is ready to run, with the next step for any that is not.
  --phone <phone> Only this phone (ID from warmr phones list).
  --json Print compact JSON.
```

```text
warmr phones restart-connection
Restart the connection between this Mac and one phone, or every phone, when a phone stopped answering. Needs Warmr 4.0.1 or later.
  --phone <phone> Only this phone (name or ID from warmr phones list).
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr phones reset-helper --phone <phone>
Reset the Warmr helper for one phone so the next run starts clean, when a run on it never ended. Needs Warmr 4.0.1 or later.
  --phone <phone> (required) Only this phone (name or ID from warmr phones list).
  --stop-on-phone Also stop a helper left running on the phone.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr phones reboot --phone <phone>
Restart one iPhone, the last step when restarting the connection and resetting the helper did not help. The phone is away for about 1 to 2 minutes. Needs Warmr 4.0.1 or later.
  --phone <phone> (required) Only this phone (name or ID from warmr phones list).
  --confirm Restart the phone. Without it you get a preview to show the person first.
  --dry-run Check without saving.
  --json Print compact JSON.
```

### Permissions

```text
warmr permissions status
List the Mac permissions Warmr needs, each marked allowed or needs approval. Needs Warmr 4.0.1 or later.
  --json Print compact JSON.
```

```text
warmr permissions allow --permission <permission>
Ask the Mac for this permission, or open the System Settings page where the person turns it on for Warmr. Needs Warmr 4.0.1 or later.
  --permission <permission> (required) bluetooth, camera, photos or open_at_login (from warmr permissions status).
  --json Print compact JSON.
```

### Proxies

```text
warmr proxies list
List proxies and the phone each one is assigned to. Needs Warmr 4.0.1 or later.
  --json Print compact JSON.
```

```text
warmr proxies create --name <name> --host <host> --port <number>
Add a proxy, and optionally put a phone on it. Needs Warmr 4.0.1 or later.
  --name <name> (required) Name for the proxy.
  --host <host> (required) Proxy host.
  --port <number> (required) Proxy port.
  --type <HTTP|SOCKS5> HTTP (default) or SOCKS5.
  --username <handle> Proxy username, if it needs one.
  --password <password> Proxy password, if it needs one.
  --phone <phone> Phone to use this proxy (ID from warmr phones list).
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr proxies update --proxy <id>
Change a proxy. Needs Warmr 4.0.1 or later.
  --proxy <id> (required) Proxy ID from warmr proxies list.
  --name <name> New name.
  --host <host> New host.
  --port <number> New port.
  --type <HTTP|SOCKS5> HTTP or SOCKS5.
  --username <handle> New username.
  --password <password> New password.
  --phone <phone> Phone to use this proxy (ID from warmr phones list).
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr proxies delete --proxy <id>
Delete a proxy. Phones on it go direct again. Needs Warmr 4.0.1 or later.
  --proxy <id> (required) Proxy ID from warmr proxies list.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr proxies assign --proxy <id>
Put a phone on a proxy.
  --proxy <id> (required) Proxy ID from warmr proxies list.
  --phone <phone> Phone to use this proxy (ID from warmr phones list).
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr proxies unassign --proxy <id>
Take a proxy off its phone. The phone goes direct again. Needs Warmr 4.0.1 or later.
  --proxy <id> (required) Proxy ID from warmr proxies list.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr proxies gateway-status
Show whether this Mac's built-in proxy gateway is set up and running. Needs Warmr 4.0.1 or later.
  --json Print compact JSON.
```

### Autopilot

```text
warmr autopilot status
Show what Autopilot has paused, for every phone or one.
  --phone <phone> Only this phone (name or ID from warmr phones list).
  --purpose <posting|warmup|incubator|routines|all> Only this kind of work. Default: all.
  --json Print compact JSON.
```

```text
warmr autopilot pause
Pause new Autopilot work, for every phone or one. An account already running finishes.
  --phone <phone> Only this phone (name or ID from warmr phones list).
  --purpose <posting|warmup|incubator|routines|all> Only this kind of work. Default: all.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr autopilot resume
Resume Autopilot work, for every phone or one.
  --phone <phone> Only this phone (name or ID from warmr phones list).
  --purpose <posting|warmup|incubator|routines|all> Only this kind of work. Default: all.
  --dry-run Check without saving.
  --json Print compact JSON.
```

```text
warmr autopilot schedule
Show each phone's Autopilot schedule, the same as the Schedule sheet on Home: mode, times, days, wake window, runs per day and daily cap. Needs Warmr 4.0.1 or later.
  --phone <phone> Only this phone (name or ID from warmr phones list).
  --json Print compact JSON.
```

```text
warmr autopilot set-schedule --phone <phone>
Set one phone's Autopilot schedule, the same as Done on the Schedule sheet. Anything left out stays as it is. Needs Warmr 4.0.1 or later.
  --phone <phone> (required) Only this phone (name or ID from warmr phones list).
  --mode <manual|auto> manual runs at set times; auto spreads runs across a wake window.
  --time <HH:MM> (repeatable) Manual mode: time to run, 24 h HH:MM. Repeat for more.
  --weekday <number> (repeatable) Manual mode: day to run, 1 (Sunday) to 7 (Saturday). Repeat for more.
  --start-hour <number> Auto mode: first hour of the wake window, 0 to 23, this Mac clock.
  --end-hour <number> Auto mode: last hour of the wake window, 0 to 23.
  --runs-per-day <number> Auto mode: runs per day, 1 to 12.
  --daily-cap <number> Most runs a day, 1 to 24.
  --dry-run Check without saving.
  --json Print compact JSON.
```

### Settings

```text
warmr settings list
List Warmr settings and their values. Needs Warmr 4.0.1 or later.
  --json Print compact JSON.
```

```text
warmr settings get --key <setting>
Show one Warmr setting. Needs Warmr 4.0.1 or later.
  --key <setting> (required) Setting from warmr settings list.
  --json Print compact JSON.
```

```text
warmr settings set --key <setting> --value <value>
Change one Warmr setting. Needs Warmr 4.0.1 or later.
  --key <setting> (required) Setting from warmr settings list.
  --value <value> (required) New value.
  --dry-run Check without saving.
  --json Print compact JSON.
```

### Templates

```text
warmr templates list
List warm-up templates.
  --json Print compact JSON.
```

```text
warmr templates show --id <id>
Show one warm-up template: how many videos, watch times and how often it likes and follows.
  --id <id> (required) Template from warmr templates list.
  --json Print compact JSON.
```

```text
warmr templates delete --id <id>
Delete one warm-up template, the same as Delete on the Templates page. A template still in use is kept and the reply says so. Needs Warmr 4.0.1 or later.
  --id <id> (required) Template from warmr templates list.
  --dry-run Check without saving.
  --json Print compact JSON.
```

### Runs

```text
warmr runs list
List finished runs, newest first, with the result for each account.
  --json Print compact JSON.
```

```text
warmr runs show --id <id>
Show how one run ended, per account.
  --id <id> (required) Run ID from warmr runs list.
  --json Print compact JSON.
```

```text
warmr runs active
List runs going on now.
  --json Print compact JSON.
```

```text
warmr runs configs
List saved run setups with their phone, template and account list.
  --json Print compact JSON.
```

```text
warmr runs start --config <id>
Start a saved run setup on its phone.
  --config <id> (required) Run setup ID from warmr runs configs.
  --json Print compact JSON.
```

```text
warmr runs stop --config <id>
Stop a run setup that is going now.
  --config <id> (required) Run setup ID from warmr runs configs.
  --json Print compact JSON.
```

### Warmr app

```text
warmr app navigate
Open a page of the Warmr window on this Mac so the person sees it. Changes nothing. Without --page, says which page is open.
  --page <page> home, agent, needs-you, tasks, phones, accounts, clips, proxies, activity, warm-up or settings, or a tab: set-up, your-iphones, screens, templates, warm-up-times, calendar.
  --id <id> With accounts: an account ID. With warm-up: a warm-up ID.
  --json Print compact JSON.
```

```text
warmr app setup
Show how far setup is and the next step, including anything the person must do.
  --json Print compact JSON.
```

```text
warmr app check
Check Warmr health and get one next step.
  --phone <phone> Phone ID from warmr phones list.
  --platform <tiktok|instagram|facebook> With --phone: this platform.
  --account <handle> With --platform: this saved handle.
  --json Print compact JSON.
```

```text
warmr app activity
Show recent Autopilot activity.
  --limit <number> Most events to return (1 to 100, default 10).
  --phone <phone> Only this phone (ID).
  --json Print compact JSON.
```

### Status

```text
warmr status
Show the Warmr app version, connected phones and runs going now.
  --json Print compact JSON.
```

## Hosted connector tools

These work with a connector token, without the Mac app.

### warmr.handles.list

List the owner’s handles and available phones. Ask for Instagram and TikTok handles, Facebook profile names and their phones. A saved name does not prove a login.

### warmr.handles.register

Register an owner-supplied handle on the chosen phone, even if it is offline. With one onboarding yes for automatic drafts at suggested times, set draft_delay_minutes=5 and confirmed=true. To disable automatic drafts with owner approval, set draft_delay_minutes=0 and confirmed=true. Never infer consent or phone.

### warmr.clips.prepare

Prepare a single MP4 or MOV for a listed account. PUT only those bytes to the private put_url with the returned content_type, no other credentials. Never print the URL. Then confirm.

### warmr.clips.confirm

After a successful PUT, verify and register the uploaded clip. This does not schedule it.

### warmr.clips.plan

Plan a confirmed upload. If run_id is returned, report its status and time and stop. Otherwise omit scheduled_at for a suggested local time after onboarding. Show the day and time. Only automatic=true permits scheduling without asking again. A custom time needs a fresh yes.

### warmr.clips.schedule

Repeat the original arguments and plan_id, including time_zone when set. For an automatic draft omit scheduled_at and confirmed. Set confirmed=true only after the owner approves a custom plan. If the reply is lost or the time changes, check clips.plan with the same upload_id. Never reschedule an existing run.

### warmr.clips.status

Read the queued draft run by run_id. Queued is not proof that a phone saved the draft.
