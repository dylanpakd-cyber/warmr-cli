# Your first draft

1. [Create a connector](auth.md) and set `WARMR_TOKEN`. Your Mac may need [Claude Code](../clients/claude-code.md) later to save the draft on your phone. From the clone, replace `warmr` below with `node bin/warmr.mjs`.
2. Run `warmr setup status --json`, then `warmr handles list`. Ask which phone belongs to each Instagram or TikTok handle and Facebook profile name. A saved name does not prove a login.
3. Ask once for permission to make automatic drafts at suggested times. After a yes, register each account as below. To disable automatic drafts with the owner’s approval, use `--draft-delay-minutes 0 --confirmed`. The 5 is not a five-minute delay.

```sh
warmr handles register --platform instagram --username "$HANDLE" --phone-id "$PHONE_ID" --draft-delay-minutes 5 --confirmed
warmr clips upload clip.mp4 --account-id "$ACCOUNT_ID"
warmr clips plan --upload-id "$UPLOAD_ID" --time-zone America/Los_Angeles
```

Use IDs from each reply. Show the suggested local day and time. If the plan includes a run ID, report its time and status and stop. Otherwise, for `automatic=true` only:

```sh
warmr clips schedule --upload-id "$UPLOAD_ID" --time-zone America/Los_Angeles --plan-id "$PLAN_ID"
warmr clips status --run-id "$RUN_ID"
```

For a custom time, plan with `--scheduled-at` and a future RFC3339 timestamp with offset. Ask for a fresh yes. Repeat all plan flags with the new plan ID and `--confirmed`. If the reply is lost, check the plan before retrying. Queued does not mean saved.
