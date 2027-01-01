// Commands served by the Warmr app on this Mac. Each command mirrors one app
// tool ("warmr <noun> <verb>"). `tools` lists the tool names to look for, in
// order: the CLI picks the first one the installed app offers. Each flag lists
// the argument names it may fill (`to`); the CLI picks the first one the
// app's tool takes, so a renamed argument keeps working.
//
// Descriptions are shown to the person: outcomes and next steps only.

export const PLATFORMS = ['tiktok', 'instagram', 'facebook']
const MIN = 60 * 1000

const dryRun = { type: 'boolean', to: ['dryRun', 'dry_run'], description: 'Check without saving.' }
const phone = { type: 'string', to: ['phone', 'deviceUDID', 'udid'], description: 'Only this phone (name or ID from warmr phones list).' }
const warmupId = { type: 'string', to: ['eggId', 'id'], description: 'Warm-up ID from warmr warmup list.' }
const deviceId = { type: 'string', to: ['deviceUDID', 'phone', 'udid'], description: 'Phone ID from warmr phones list.' }
const routineId = { type: 'string', to: ['routineId'], description: 'Warm-up times ID from warmr routines list.' }
const confirm = { type: 'boolean', to: ['confirm'], description: 'Save the change. Without it you get a preview to show the person first.' }
const postIds = { type: 'string', multiple: true, to: ['ids'], description: 'Post ID from warmr schedule list. Repeat for more (up to 50).' }
const purpose = { type: 'string', enum: ['posting', 'warmup', 'incubator', 'routines', 'all'], to: ['purpose'], description: 'Only this kind of work. Default: all.' }

export const GROUPS = [
  ['accounts', 'Accounts'],
  ['warmup', 'Warm-ups'],
  ['routines', 'Warm-up times (per phone)'],
  ['clips', 'Clips and Cloud Drop'],
  ['schedule', 'Schedule'],
  ['phones', 'Phones'],
  ['permissions', 'Permissions'],
  ['proxies', 'Proxies'],
  ['autopilot', 'Autopilot'],
  ['settings', 'Settings'],
  ['templates', 'Templates'],
  ['runs', 'Runs'],
  ['app', 'Warmr app'],
]

export const COMMANDS = {
  // Accounts
  'accounts list': {
    tools: ['warmr.accounts.list'], readonly: true, flags: {},
    description: 'List the accounts in the Warmr app on this Mac, with each account list and phone.',
  },
  'accounts add': {
    since: '4.0.1', tools: ['warmr.accounts.add'], required: ['list_id', 'handle'], flags: {
      list_id: { type: 'string', to: ['listId'], description: 'Account list ID from warmr accounts list.' },
      handle: { type: 'string', multiple: true, to: ['handles'], description: 'Handle to add. Repeat for more.' },
      dry_run: dryRun,
    },
    description: 'Add handles to an account list. The Accounts page updates right away.',
  },
  'accounts add-everywhere': {
    since: '4.0.1', tools: ['warmr.accounts.add_handle_everywhere'], required: ['handle'], flags: {
      handle: { type: 'string', to: ['handle'], description: 'Handle to add on TikTok, Instagram and Facebook.' },
      phone, dry_run: dryRun,
    },
    description: 'Add one handle on TikTok, Instagram and Facebook on one phone. A handle already there is left as it is.',
  },
  'accounts create-list': {
    since: '4.0.1', tools: ['warmr.accounts.create_list'], required: ['name', 'phone', 'platform'], flags: {
      name: { type: 'string', to: ['name'], description: 'Name for the new list.' },
      phone: { ...phone, description: 'Phone ID from warmr phones list.' },
      platform: { type: 'string', enum: PLATFORMS, to: ['platform'], description: 'Platform of the list.' },
      handle: { type: 'string', multiple: true, to: ['handles'], description: 'Handle to put in the list. Repeat for more.' },
      dry_run: dryRun,
    },
    description: 'Create an account list for one platform on one phone, when warmr accounts list has none.',
  },
  'accounts update': {
    since: '4.0.1', tools: ['warmr.accounts.update'], required: ['list_id', 'entry_id', 'username'], flags: {
      list_id: { type: 'string', to: ['listId'], description: 'Account list ID from warmr accounts list.' },
      entry_id: { type: 'string', to: ['entryId'], description: 'Account ID from warmr accounts list.' },
      username: { type: 'string', to: ['username'], description: 'New handle.' },
      nickname: { type: 'string', to: ['nickname'], description: 'New nickname.' },
      dry_run: dryRun,
    },
    description: 'Rename an account or change its nickname.',
  },
  'accounts remove': {
    since: '4.0.1', tools: ['warmr.accounts.remove'], oneOf: [['handle'], ['list_id', 'entry_id']], flags: {
      handle: { type: 'string', to: ['handle'], description: 'Handle to remove from TikTok, Instagram and Facebook.' },
      platform: { type: 'string', enum: PLATFORMS, to: ['platform'], description: 'Only this platform.' },
      phone, list_id: { type: 'string', to: ['listId'], description: 'With --entry-id: remove one account from this list.' },
      entry_id: { type: 'string', to: ['entryId'], description: 'Account ID from warmr accounts list.' },
      dry_run: dryRun,
    },
    description: 'Remove a handle. Removing a handle that is not there changes nothing.',
  },
  'accounts delete-list': {
    since: '4.0.1', tools: ['warmr.accounts.delete_list'], required: ['list_id'], flags: {
      list_id: { type: 'string', to: ['listId'], description: 'List ID from warmr accounts list.' },
      dry_run: dryRun,
    },
    description: 'Delete one account list, the same as Delete on the Accounts page. Warm-ups and warm-up steps that only that list used go with it.',
  },
  'accounts set-time-zone': {
    since: '4.0.1', tools: ['warmr.accounts.set_time_zone'], required: ['list_id', 'entry_id', 'timezone'], flags: {
      list_id: { type: 'string', to: ['listId'], description: 'List ID from warmr accounts list.' },
      entry_id: { type: 'string', to: ['entryId'], description: 'Account ID from warmr accounts list.' },
      timezone: { type: 'string', to: ['timeZone'], description: 'Time zone, e.g. America/New_York. Use "" for this Mac.' },
      dry_run: dryRun,
    },
    description: "Set one account's time zone, the same as the time zone picker on the Accounts page, whether or not it is in warm-up.",
  },
  'accounts incubate': {
    since: '4.0.1', tools: ['warmr.accounts.incubate'], required: ['handle'], timeoutMs: 15 * MIN, flags: {
      handle: { type: 'string', to: ['handle'], description: 'Handle to incubate.' },
      phone,
      platform: { type: 'string', enum: PLATFORMS, multiple: true, to: ['platforms'], description: 'Only this platform. Repeat for more.' },
      timezone: { type: 'string', to: ['timezone'], description: 'Time zone of the audience, e.g. America/New_York.' },
      facebook_name: { type: 'string', to: ['facebookName'], description: 'Facebook profile name, if it differs from the handle.' },
      age: { type: 'string', enum: ['new', 'active', 'dormant'], override: 'age', description: 'Account age, if you know it: new, active or dormant.' },
      keyword: { type: 'string', multiple: true, override: 'keywords', description: 'Niche search term. Repeat for more (up to 8).' },
      warm_time: { type: 'string', override: 'warmTime', description: 'Daily warm time, 24 h HH:MM.' },
      replace: { type: 'boolean', to: ['replace'], description: 'Start the warm-up again from day 1.' },
      dry_run: { ...dryRun, description: 'Show the plan without saving.' },
    },
    description: 'Add a handle and start its warm-up. Warmr picks the account age, niche and daily warm time, and shows a summary. Run it again with --age, --keyword or --warm-time to change a choice. Can take several minutes.',
  },

  // Warm-ups
  'warmup list': {
    tools: ['warmr.incubation.list'], readonly: true, flags: {},
    description: 'List warm-ups with their accounts, progress, warm times and whether each is paused.',
  },
  'warmup status': {
    tools: ['warmr.incubation.list'], readonly: true, flags: {},
    description: 'Show how each warm-up is going: its day, warm time, time zone and whether it is paused.',
  },
  'warmup start': {
    since: '4.0.1', tools: ['warmr.accounts.incubate'], required: ['handle'], timeoutMs: 15 * MIN, flags: {
      handle: { type: 'string', to: ['handle'], description: 'Account to warm up.' },
      phone,
      platform: { type: 'string', enum: PLATFORMS, multiple: true, to: ['platforms'], description: 'Only this platform. Repeat for more.' },
      timezone: { type: 'string', to: ['timezone'], description: 'Time zone of the audience, e.g. America/New_York.' },
      dry_run: { ...dryRun, description: 'Show the plan without saving.' },
    },
    description: 'Start a warm-up for an account, the same as warmr accounts incubate. Can take several minutes.',
  },
  'warmup stop': {
    since: '4.0.1', tools: ['warmr.incubation.abort'], required: ['id'], flags: { id: warmupId, dry_run: dryRun },
    description: 'Stop a warm-up. Its history is kept.',
  },
  'warmup pause': {
    tools: ['warmr.incubation.pause'], required: ['id'], flags: { id: warmupId, dry_run: dryRun },
    description: 'Pause a warm-up. Progress and earned days are kept.',
  },
  'warmup resume': {
    tools: ['warmr.incubation.resume'], required: ['id'], flags: { id: warmupId, dry_run: dryRun },
    description: 'Resume a paused warm-up where it left off.',
  },
  'warmup reset': {
    since: '4.0.1', tools: ['warmr.incubation.reset'], required: ['id'], flags: {
      id: warmupId,
      days: { type: 'integer', to: ['rampDays'], description: 'Length of the new warm-up in days.' },
      dry_run: dryRun,
    },
    description: 'Start a warm-up again from day 1.',
  },
  'warmup schedule': {
    since: '4.0.1', tools: ['warmr.incubation.set_schedule'], required: ['id'], flags: {
      id: warmupId,
      time: { type: 'string', to: ['warmTime'], description: 'Daily warm time, 24 h HH:MM.' },
      day_time: { type: 'string', multiple: true, to: ['dayTimes'], value: dayTimes, description: 'Different time on one warm-up day, as DAY=HH:MM (e.g. 3=10:00), or DAY=default to undo it. Repeat for more.' },
      timezone: { type: 'string', to: ['timeZone'], description: 'Time zone for the warm times, e.g. America/New_York. Use "" for this Mac.' },
      dry_run: dryRun,
    },
    description: 'Set when a warm-up runs: its daily time, a different time on some days, and its time zone. Progress is kept.',
  },
  'warmup graduate': {
    since: '4.0.1', tools: ['warmr.incubation.graduate'], required: ['id'], flags: { id: warmupId, dry_run: dryRun },
    description: 'Move one account out of warm-up to Keep warming, the same as Move to Keep warming or Mark ready to post on the Warm-up screen.',
  },

  // Warm-up times (per phone)
  'routines list': {
    since: '4.0.1', tools: ['warmr.routines.list'], readonly: true, flags: {},
    description: 'List the warm-up times of each phone: times, days, whether it is running and the next run.',
  },
  'routines update': {
    since: '4.0.1', tools: ['warmr.routines.update'], required: ['id'], flags: {
      id: routineId,
      time: { type: 'string', multiple: true, to: ['times'], description: 'Time to run, 24 h HH:MM. Repeat for more.' },
      weekday: { type: 'integer', multiple: true, to: ['weekdays'], description: 'Day to run, 1 (Sunday) to 7 (Saturday). Repeat for more.' },
      on: { type: 'boolean', to: ['scheduleEnabled'], value: () => true, description: 'Run at these times.' },
      off: { type: 'boolean', to: ['scheduleEnabled'], value: () => false, description: 'Stop running at set times.' },
      gap: { type: 'integer', to: ['interStepDelaySec'], description: 'Seconds between accounts (5 to 300).' },
      dry_run: dryRun,
    },
    description: 'Set the times and days a phone warms its accounts.',
  },
  'routines run': {
    since: '4.0.1', tools: ['warmr.routines.run'], oneOf: [['id'], ['phone']], flags: { id: routineId, phone: deviceId, dry_run: dryRun },
    description: 'Warm a phone\'s accounts now.',
  },
  'routines stop': {
    since: '4.0.1', tools: ['warmr.routines.stop'], oneOf: [['id'], ['phone']], flags: { id: routineId, phone: deviceId, dry_run: dryRun },
    description: 'Stop a phone\'s warm-up that is going now.',
  },
  'routines move-step': {
    since: '4.0.1', tools: ['warmr.routines.move_step'], required: ['position'], oneOf: [['id'], ['phone']], flags: {
      id: routineId, phone: deviceId,
      account_id: { type: 'string', to: ['accountId'], description: 'Account ID from warmr accounts list.' },
      handle: { type: 'string', to: ['username'], description: 'Or the account handle.' },
      position: { type: 'integer', to: ['toPosition'], description: 'New place in the order, 1 is first. Past the end moves it last.' },
      dry_run: dryRun,
    },
    description: "Move one account to a new place in its phone's warm-up order, the same as dragging it on the Warm-up times tab.",
  },

  // Clips
  'clips drop': {
    since: '4.0.1', tools: ['warmr.clips.drop'], required: ['file'], oneOf: [['account'], ['all']], timeoutMs: 15 * MIN, flags: {
      file: { type: 'string', to: ['path'], description: 'Video on this Mac (.mp4, .mov, .m4v or .avi).' },
      account: { type: 'string', multiple: true, to: ['accounts'], description: 'Handle to post to. Repeat for more.' },
      all: { type: 'boolean', to: ['accounts'], value: () => 'all', description: 'Every TikTok, Instagram and Facebook account.' },
      caption: { type: 'string', to: ['caption'], description: 'Caption.' },
      at: { type: 'string', to: ['scheduled_at', 'scheduledAt'], description: 'Time, ISO 8601, e.g. 2027-01-02T15:00:00Z. Default: as soon as the phone is free.' },
      post_now: { type: 'boolean', to: ['disposition'], value: () => 'post_now', description: 'Post live instead of saving a draft. Only when the person asks for it.' },
    },
    description: 'Put one video on one, several or all accounts. Saved as a draft unless --post-now. Uses Cloud Drop when this Mac is signed in to Warmr, on every plan.',
  },
  'clips status': {
    since: '4.0.1', tools: ['warmr.clips.status'], readonly: true, hosted: 'warmr.clips.status', flags: {
      account: { type: 'string', to: ['account'], description: 'Only this handle.' },
      clip: { type: 'string', to: ['clip'], description: 'Only this video, by file name.' },
      from: { type: 'string', to: ['from'], description: 'From this time, ISO 8601.' },
      to: { type: 'string', to: ['to'], description: 'Up to this time, ISO 8601.' },
    },
    description: 'Show where each dropped clip is, per account: queued, posting, saved as a draft, posted, failed or needs review.',
  },

  // Schedule
  'schedule list': {
    tools: ['warmr.schedule.list'], readonly: true, flags: {
      status: { type: 'string', to: ['status'], description: 'Only posts with this status, e.g. scheduled, posted, draftSaved or error.' },
      account: { type: 'string', to: ['account'], description: 'Only this handle.' },
      from: { type: 'string', to: ['from'], description: 'From this time, ISO 8601 with time zone.' },
      to: { type: 'string', to: ['to'], description: 'Up to this time, ISO 8601 with time zone.' },
    },
    description: 'List scheduled, posted and failed posts (completed posts from the last 14 days).',
  },
  'schedule import': {
    since: '4.0.1', tools: ['warmr.schedule.import'], required: ['csv'], timeoutMs: 10 * MIN, flags: {
      csv: { type: 'string', to: ['csvPath'], description: 'Schedule CSV on this Mac (see warmr schedule template).' },
      media_folder: { type: 'string', to: ['mediaBaseFolder'], description: 'Folder with the videos named in the CSV.' },
      mode: { type: 'string', enum: ['validate', 'stage', 'schedule'], to: ['mode'], description: 'validate (default) only checks; stage adds the posts; schedule adds and queues them.' },
      timezone: { type: 'string', to: ['timezone'], description: 'Time zone for times in the CSV.' },
      per_day: { type: 'integer', to: ['cadencePerDay'], description: 'Posts per day per account when the CSV has no times (1 to 12).' },
      allow_partial: { type: 'boolean', to: ['allowPartial'], description: 'Import the good rows even if some rows have problems.' },
    },
    description: 'Schedule clips for posting from a CSV, like Import CSV on the Schedule page.',
  },
  'schedule template': {
    since: '4.0.1', tools: ['warmr.schedule.template'], readonly: true, required: ['platform'], flags: {
      platform: { type: 'string', enum: ['tiktok', 'instagram'], to: ['platform'], description: 'Platform for the CSV.' },
    },
    description: 'Get a starter schedule CSV filled in with your account handles.',
  },
  'schedule edit': {
    tools: ['warmr.schedule.edit'], required: ['id'], flags: {
      id: { type: 'string', to: ['id'], description: 'Post ID from warmr schedule list.' },
      at: { type: 'string', to: ['at'], description: 'New time, ISO 8601 with time zone.' },
      caption: { type: 'string', to: ['caption'], description: 'New caption. Empty clears it.' },
      draft: { type: 'boolean', to: ['disposition'], value: () => 'draft', description: 'Save as a draft instead of posting live.' },
      confirm,
    },
    description: 'Change the time or caption of a queued post. The post is saved as a draft.',
  },
  'schedule retry': {
    tools: ['warmr.schedule.retry'], required: ['id'], flags: { id: postIds, confirm },
    description: 'Try failed posts again now.',
  },
  'schedule cancel': {
    tools: ['warmr.schedule.cancel'], required: ['id'], flags: { id: postIds, confirm },
    description: 'Cancel queued posts. History is kept.',
  },
  'schedule dismiss': {
    tools: ['warmr.schedule.dismiss'], required: ['id'], flags: { id: postIds, confirm },
    description: 'Clear failed posts from the Schedule page. History is kept.',
  },
  'schedule staged': {
    tools: ['warmr.schedule.staged'], readonly: true, flags: {},
    description: 'List posts that are ready on the Post board, with their IDs.',
  },
  'schedule post': {
    tools: ['warmr.schedule.post_now'], required: ['job'], timeoutMs: 15 * MIN, flags: {
      job: { type: 'string', to: ['jobId'], description: 'Post ID from warmr schedule staged.' },
      post_now: { type: 'boolean', to: ['disposition'], value: () => 'post_now', description: 'Post live instead of saving a draft. Only when the person asks for it.' },
    },
    description: 'Run one ready post now. Saved as a draft unless --post-now.',
  },

  // Phones
  'phones status': {
    since: '4.0.1', tools: ['warmr.phones.status', 'warmr.devices.list'], readonly: true, flags: {},
    description: 'Show each phone: its name, whether it is connected, its accounts and its proxy.',
  },
  'phones list': {
    tools: ['warmr.devices.list'], readonly: true, flags: {},
    description: 'List phones with their names and IDs.',
  },
  'phones check': {
    tools: ['warmr.doctor'], readonly: true, flags: { phone: { ...phone, to: ['udid'], description: 'Only this phone (ID from warmr phones list).' } },
    description: 'Check whether each phone is ready to run, with the next step for any that is not.',
  },
  'phones restart-connection': {
    since: '4.0.1', tools: ['warmr.phones.restart_connection'], flags: { phone: { ...phone, to: ['deviceUDID'] }, dry_run: dryRun },
    description: 'Restart the connection between this Mac and one phone, or every phone, when a phone stopped answering.',
  },
  'phones reset-helper': {
    since: '4.0.1', tools: ['warmr.phones.reset_helper'], required: ['phone'], flags: {
      phone: { ...phone, to: ['deviceUDID'] },
      stop_on_phone: { type: 'boolean', to: ['stopOnPhone'], description: 'Also stop a helper left running on the phone.' },
      dry_run: dryRun,
    },
    description: 'Reset the Warmr helper for one phone so the next run starts clean, when a run on it never ended.',
  },
  'phones reboot': {
    since: '4.0.1', tools: ['warmr.phones.reboot'], required: ['phone'], flags: {
      phone: { ...phone, to: ['deviceUDID'] },
      confirm: { type: 'boolean', to: ['confirm'], description: 'Restart the phone. Without it you get a preview to show the person first.' },
      dry_run: dryRun,
    },
    description: 'Restart one iPhone, the last step when restarting the connection and resetting the helper did not help. The phone is away for about 1 to 2 minutes.',
  },

  // Permissions
  'permissions status': {
    since: '4.0.1', tools: ['warmr.permissions.status'], readonly: true, flags: {},
    description: 'List the Mac permissions Warmr needs, each marked allowed or needs approval.',
  },
  'permissions allow': {
    since: '4.0.1', tools: ['warmr.permissions.allow'], required: ['permission'], flags: {
      permission: { type: 'string', to: ['permission'], description: 'bluetooth, camera, photos or open_at_login (from warmr permissions status).' },
    },
    description: 'Ask the Mac for this permission, or open the System Settings page where the person turns it on for Warmr.',
  },

  // Proxies
  'proxies list': {
    since: '4.0.1', tools: ['warmr.proxies.list'], readonly: true, flags: {},
    description: 'List proxies and the phone each one is assigned to.',
  },
  'proxies create': {
    since: '4.0.1', tools: ['warmr.proxies.create'], required: ['name', 'host', 'port'], flags: {
      name: { type: 'string', to: ['name'], description: 'Name for the proxy.' },
      host: { type: 'string', to: ['host'], description: 'Proxy host.' },
      port: { type: 'integer', to: ['port'], description: 'Proxy port.' },
      type: { type: 'string', enum: ['HTTP', 'SOCKS5'], to: ['type'], description: 'HTTP (default) or SOCKS5.' },
      username: { type: 'string', to: ['username'], description: 'Proxy username, if it needs one.' },
      password: { type: 'string', to: ['password'], description: 'Proxy password, if it needs one.' },
      phone: { ...deviceId, description: 'Phone to use this proxy (ID from warmr phones list).' },
      dry_run: dryRun,
    },
    description: 'Add a proxy, and optionally put a phone on it.',
  },
  'proxies update': {
    since: '4.0.1', tools: ['warmr.proxies.update'], required: ['proxy'], flags: {
      proxy: { type: 'string', to: ['proxyId'], description: 'Proxy ID from warmr proxies list.' },
      name: { type: 'string', to: ['name'], description: 'New name.' },
      host: { type: 'string', to: ['host'], description: 'New host.' },
      port: { type: 'integer', to: ['port'], description: 'New port.' },
      type: { type: 'string', enum: ['HTTP', 'SOCKS5'], to: ['type'], description: 'HTTP or SOCKS5.' },
      username: { type: 'string', to: ['username'], description: 'New username.' },
      password: { type: 'string', to: ['password'], description: 'New password.' },
      phone: { ...deviceId, description: 'Phone to use this proxy (ID from warmr phones list).' },
      dry_run: dryRun,
    },
    description: 'Change a proxy.',
  },
  'proxies delete': {
    since: '4.0.1', tools: ['warmr.proxies.delete'], required: ['proxy'], flags: {
      proxy: { type: 'string', to: ['proxyId'], description: 'Proxy ID from warmr proxies list.' }, dry_run: dryRun,
    },
    description: 'Delete a proxy. Phones on it go direct again.',
  },
  'proxies assign': {
    tools: ['warmr.proxies.assign'], required: ['proxy'], flags: {
      proxy: { type: 'string', to: ['proxyId'], description: 'Proxy ID from warmr proxies list.' },
      phone: { ...deviceId, description: 'Phone to use this proxy (ID from warmr phones list).' },
      dry_run: dryRun,
    },
    description: 'Put a phone on a proxy.',
  },
  'proxies unassign': {
    since: '4.0.1', tools: ['warmr.proxies.unassign'], required: ['proxy'], flags: {
      proxy: { type: 'string', to: ['proxyId'], description: 'Proxy ID from warmr proxies list.' }, dry_run: dryRun,
    },
    description: 'Take a proxy off its phone. The phone goes direct again.',
  },
  'proxies gateway-status': {
    since: '4.0.1', tools: ['warmr.proxies.gateway_status'], readonly: true, flags: {},
    description: "Show whether this Mac's built-in proxy gateway is set up and running.",
  },

  // Autopilot
  'autopilot status': {
    tools: ['warmr.autopilot.status'], readonly: true, flags: { phone: { ...phone, to: ['udid'] }, purpose },
    description: 'Show what Autopilot has paused, for every phone or one.',
  },
  'autopilot pause': {
    tools: ['warmr.autopilot.pause'], flags: { phone: { ...phone, to: ['udid'] }, purpose, dry_run: dryRun },
    description: 'Pause new Autopilot work, for every phone or one. An account already running finishes.',
  },
  'autopilot resume': {
    tools: ['warmr.autopilot.resume'], flags: { phone: { ...phone, to: ['udid'] }, purpose, dry_run: dryRun },
    description: 'Resume Autopilot work, for every phone or one.',
  },
  'autopilot schedule': {
    since: '4.0.1', tools: ['warmr.autopilot.schedule'], readonly: true, flags: { phone: { ...phone, to: ['deviceUDID'] } },
    description: "Show each phone's Autopilot schedule, the same as the Schedule sheet on Home: mode, times, days, wake window, runs per day and daily cap.",
  },
  'autopilot set-schedule': {
    since: '4.0.1', tools: ['warmr.autopilot.set_schedule'], required: ['phone'], flags: {
      phone: { ...phone, to: ['deviceUDID'] },
      mode: { type: 'string', enum: ['manual', 'auto'], to: ['mode'], description: 'manual runs at set times; auto spreads runs across a wake window.' },
      time: { type: 'string', multiple: true, to: ['times'], description: 'Manual mode: time to run, 24 h HH:MM. Repeat for more.' },
      weekday: { type: 'integer', multiple: true, to: ['weekdays'], description: 'Manual mode: day to run, 1 (Sunday) to 7 (Saturday). Repeat for more.' },
      start_hour: { type: 'integer', to: ['startHour'], description: 'Auto mode: first hour of the wake window, 0 to 23, this Mac clock.' },
      end_hour: { type: 'integer', to: ['endHour'], description: 'Auto mode: last hour of the wake window, 0 to 23.' },
      runs_per_day: { type: 'integer', to: ['runsPerDay'], description: 'Auto mode: runs per day, 1 to 12.' },
      daily_cap: { type: 'integer', to: ['dailyCap'], description: 'Most runs a day, 1 to 24.' },
      dry_run: dryRun,
    },
    description: "Set one phone's Autopilot schedule, the same as Done on the Schedule sheet. Anything left out stays as it is.",
  },

  // Settings
  'settings list': {
    since: '4.0.1', tools: ['warmr.settings.list'], readonly: true, flags: {},
    description: 'List Warmr settings and their values.',
  },
  'settings get': {
    since: '4.0.1', tools: ['warmr.settings.get'], readonly: true, required: ['key'], flags: {
      key: { type: 'string', to: ['key'], description: 'Setting from warmr settings list.' },
    },
    description: 'Show one Warmr setting.',
  },
  'settings set': {
    since: '4.0.1', tools: ['warmr.settings.set'], required: ['key', 'value'], flags: {
      key: { type: 'string', to: ['key'], description: 'Setting from warmr settings list.' },
      value: { type: 'string', to: ['value'], description: 'New value.' },
      dry_run: dryRun,
    },
    description: 'Change one Warmr setting.',
  },

  // Templates
  'templates list': {
    tools: ['warmr.templates.list'], readonly: true, flags: {},
    description: 'List warm-up templates.',
  },
  'templates show': {
    tools: ['warmr.templates.describe'], readonly: true, required: ['id'], flags: {
      id: { type: 'string', to: ['templateId'], description: 'Template from warmr templates list.' },
    },
    description: 'Show one warm-up template: how many videos, watch times and how often it likes and follows.',
  },
  'templates delete': {
    since: '4.0.1', tools: ['warmr.templates.delete'], required: ['id'], flags: {
      id: { type: 'string', to: ['templateId'], description: 'Template from warmr templates list.' },
      dry_run: dryRun,
    },
    description: 'Delete one warm-up template, the same as Delete on the Templates page. A template still in use is kept and the reply says so.',
  },

  // Runs
  'runs list': {
    tools: ['warmr.runs.list'], readonly: true, flags: {},
    description: 'List finished runs, newest first, with the result for each account.',
  },
  'runs show': {
    tools: ['warmr.runs.get'], readonly: true, required: ['id'], flags: {
      id: { type: 'string', to: ['id'], description: 'Run ID from warmr runs list.' },
    },
    description: 'Show how one run ended, per account.',
  },
  'runs active': {
    tools: ['warmr.thread.list'], readonly: true, flags: {},
    description: 'List runs going on now.',
  },
  'runs configs': {
    tools: ['warmr.configs.list'], readonly: true, flags: {},
    description: 'List saved run setups with their phone, template and account list.',
  },
  'runs start': {
    tools: ['warmr.thread.start'], required: ['config'], flags: {
      config: { type: 'string', to: ['configurationId'], description: 'Run setup ID from warmr runs configs.' },
    },
    description: 'Start a saved run setup on its phone.',
  },
  'runs stop': {
    tools: ['warmr.thread.stop'], required: ['config'], flags: {
      config: { type: 'string', to: ['configurationId'], description: 'Run setup ID from warmr runs configs.' },
    },
    description: 'Stop a run setup that is going now.',
  },

  // App
  'app navigate': {
    tools: ['warmr.app.navigate'], readonly: true, flags: {
      page: { type: 'string', to: ['destination'], description: 'home, agent, needs-you, tasks, phones, accounts, clips, proxies, activity, warm-up or settings, or a tab: set-up, your-iphones, screens, templates, warm-up-times, calendar.' },
      id: { type: 'string', to: ['id'], description: 'With accounts: an account ID. With warm-up: a warm-up ID.' },
    },
    description: 'Open a page of the Warmr window on this Mac so the person sees it. Changes nothing. Without --page, says which page is open.',
  },
  'app setup': {
    tools: ['warmr.setup.status'], readonly: true, flags: {},
    description: 'Show how far setup is and the next step, including anything the person must do.',
  },
  'app check': {
    tools: ['warmr.diagnose'], readonly: true, flags: {
      phone: { ...phone, to: ['udid'], description: 'Phone ID from warmr phones list.' },
      platform: { type: 'string', enum: PLATFORMS, to: ['platform'], description: 'With --phone: this platform.' },
      account: { type: 'string', to: ['account'], description: 'With --platform: this saved handle.' },
    },
    description: 'Check Warmr health and get one next step.',
  },
  'app activity': {
    tools: ['warmr.events.tail'], readonly: true, flags: {
      limit: { type: 'integer', to: ['maxEvents'], description: 'Most events to return (1 to 100, default 10).' },
      phone: { ...phone, to: ['deviceUDID'], description: 'Only this phone (ID).' },
    },
    description: 'Show recent Autopilot activity.',
  },
  status: {
    tools: ['warmr.status'], readonly: true, flags: {},
    description: 'Show the Warmr app version, connected phones and runs going now.',
  },
}

export const flagName = key => key.replaceAll('_', '-')

// --day-time 3=10:00 --day-time 5=default becomes { "3": "10:00", "5": null }.
function dayTimes(values) {
  const out = {}
  for (const item of [values].flat()) {
    const match = /^(\d+)=(\d{1,2}:\d{2}|default)$/.exec(item)
    if (!match) throw Object.assign(new Error('Use --day-time DAY=HH:MM, e.g. 3=10:00, or DAY=default.'), { code: 2 })
    out[match[1]] = match[2] === 'default' ? null : match[2]
  }
  return out
}

const PLACEHOLDERS = { day_time: 'DAY=HH:MM', host: 'host', key: 'setting', value: 'value', password: 'password', clip: 'file name', handle: 'handle', account: 'handle', username: 'handle', phone: 'phone', file: 'file', csv: 'file', media_folder: 'folder', at: 'time', from: 'time', to: 'time', time: 'HH:MM', warm_time: 'HH:MM', timezone: 'zone', name: 'name', nickname: 'name', facebook_name: 'name', caption: 'text', page: 'page', permission: 'permission', keyword: 'term', status: 'status' }

function usageValue(spec, key) {
  if (spec.type === 'boolean') return ''
  return ` <${spec.enum?.join('|') || (spec.type === 'integer' ? 'number' : PLACEHOLDERS[key] ?? 'id')}>`
}

// One line per command for the grouped list: required flags only.
export function synopsis(action) {
  const { flags, required = [], oneOf } = COMMANDS[action]
  const flag = key => `--${flagName(key)}${usageValue(flags[key], key)}`
  const parts = required.map(flag)
  if (oneOf) parts.push(`(${oneOf.map(set => set.map(flag).join(' ')).join(' | ')})`)
  return [`warmr ${action}`, ...parts].join(' ')
}

export function commandHelp(action) {
  const command = COMMANDS[action]
  const required = new Set(command.required ?? [])
  const lines = Object.entries(command.flags).map(([key, spec]) =>
    `  --${flagName(key)}${usageValue(spec, key)}${required.has(key) ? ' (required)' : ''}${spec.multiple ? ' (repeatable)' : ''} ${spec.description}`)
  const oneOf = command.oneOf ? [`  Give ${command.oneOf.map(set => set.map(key => `--${flagName(key)}`).join(' with ')).join(' or ')}.`] : []
  const since = command.since ? ` Needs Warmr ${command.since} or later.` : ''
  return [synopsis(action), `${command.description}${since}`, ...lines, ...oneOf, '  --json Print compact JSON.'].join('\n')
}

// Matches a flag to the argument name the app's tool takes.
function argumentName(key, spec, properties) {
  const names = spec.to ?? [key]
  if (!properties) return names[0]
  const found = names.find(name => Object.hasOwn(properties, name))
  if (found) return found
  const plain = text => text.toLowerCase().replace(/[-_]/g, '')
  return Object.keys(properties).find(name => names.some(candidate => plain(candidate) === plain(name)) || plain(name) === plain(key)) ?? null
}

function coerce(value, schema, option) {
  const type = schema?.type
  if (type === 'array') return [value].flat()
  if (Array.isArray(value) && type && type !== 'array') {
    if (value.length !== 1) throw Object.assign(new Error(`Use --${option} once with this Warmr app.`), { code: 2 })
    value = value[0]
  }
  if ((type === 'integer' || type === 'number') && typeof value === 'string') return Number(value)
  return value
}

// Builds the tool arguments from parsed flags. `schema` is the app's input
// schema for the chosen tool, when the app listed one.
export function buildArguments(action, args, schema) {
  const command = COMMANDS[action]
  const properties = schema?.properties && Object.keys(schema.properties).length ? schema.properties : (schema ? {} : null)
  const out = {}
  const overrides = {}
  for (const [key, raw] of Object.entries(args)) {
    const spec = command.flags[key]
    if (spec.type === 'boolean' && raw !== true) continue
    if (spec.override) {
      overrides[spec.override] = spec.multiple ? [raw].flat() : raw
      continue
    }
    const name = argumentName(key, spec, properties)
    if (!name) throw Object.assign(new Error(`This Warmr app does not take --${flagName(key)} for warmr ${action}. Update the Warmr app to 4.0.1 or later, or leave out --${flagName(key)}.`), { code: 1 })
    out[name] = coerce(spec.value ? spec.value(raw) : raw, properties?.[name], flagName(key))
  }
  if (Object.keys(overrides).length) out.overrides = overrides
  return out
}

// Checks required flags. Returns an error message or null.
export function missingFlags(action, args) {
  const { required = [], oneOf } = COMMANDS[action]
  for (const key of required) if (!Object.hasOwn(args, key)) return `Missing --${flagName(key)}.`
  if (oneOf && !oneOf.some(set => set.every(key => Object.hasOwn(args, key)))) {
    return `Give ${oneOf.map(set => set.map(key => `--${flagName(key)}`).join(' with ')).join(' or ')}.`
  }
  return null
}
