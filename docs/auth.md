# Connector tokens

With an active Solo, Pro or Ultimate license, sign in at [Connect agent](https://app.warmr.so/connect-agent) and choose **Create connector**. OAuth is not available yet.

In Bash, enter the token at a hidden prompt:

```bash
read -rs -p 'Warmr token: ' WARMR_TOKEN; echo
export WARMR_TOKEN
```

The CLI reads only `WARMR_TOKEN`. Never paste it into a command, chat or shared file. MCP uses `Authorization: Bearer <token>`; tokens start with `wmcp_` followed by 48 hex digits. Never send this header to storage.

To disconnect or replace a leaked token, choose **Revoke** on Connect agent. Create a new connector and update each affected client.
