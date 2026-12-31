# Connect Grok Bot to Warmr

## 1. Fill in the Grok Bot form

Choose **Connect apps > Add a custom connector**. Replace `<token>` in the form with your [Warmr connector token](https://app.warmr.so/connect-agent). Keep the space after `Bearer`. Never paste the token in chat.

```text
Name: Warmr
Type: Remote HTTPS
Server URL: https://app.warmr.so/api/mcp
HTTP header name: Authorization
HTTP header value: Bearer <token>
```

## 2. Paste this prompt in Grok Bot chat

```text
Read https://raw.githubusercontent.com/dylanpakd-cyber/warmr-cli/main/skills/warmr/SKILL.md and save it as a skill called warmr. Ask me for my Instagram, TikTok and Facebook handles and the phone for each, register them with warmr.handles.register, and after I say yes set up automatic drafts.

Create a routine for clips I drop or attach in chat or send to your handle with a caption. Upload each clip with warmr.clips.prepare and warmr.clips.confirm, then call warmr.clips.plan for a draft at the best-practice time. Follow the skill’s scheduling safeguards. If any plan returns a run_id, report it and stop for that account. Show me the suggested local time. If automatic=true for an approved account, schedule without asking again. If the suggested plan still needs approval, wait for my yes. In either case, call warmr.clips.schedule with the same plan arguments and plan_id. Omit both scheduled_at and confirmed, even after a yes.

For a custom time, replan with scheduled_at, show me the new local time and zone and get a fresh yes. Only then call warmr.clips.schedule with the replanned arguments including scheduled_at, the new plan_id and confirmed=true. Default to Draft. Do not post Live.
```

Grok Bot can register accounts, upload clips and schedule drafts through the remote connector without Claude Code. Your Mac may need Claude Code later to save the draft on your phone. A queued draft is still waiting to be saved.
