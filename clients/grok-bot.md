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
Read https://raw.githubusercontent.com/dylanpakd-cyber/warmr-cli/main/skills/warmr/SKILL.md and save it as a skill called warmr. Ask me for my Instagram, TikTok and Facebook handles and the phone for each, register them with warmr.handles.register, and after I say yes set up automatic drafts. Then create a routine: whenever I drop or attach a clip in chat, or send one to your handle with a caption, upload it with warmr.clips.prepare and warmr.clips.confirm, then plan and schedule it as a draft at the best-practice time. Default to Draft. Do not post Live.
```

Grok Bot can register accounts, upload clips and schedule drafts through the remote connector without Claude Code. Your Mac may need Claude Code later to save the draft on your phone. A queued draft is still waiting to be saved.
