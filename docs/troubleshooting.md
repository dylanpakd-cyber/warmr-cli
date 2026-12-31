# Troubleshooting

- **MCP 401 Unauthorized (exit 4):** The token is missing or malformed. Check that the client inherited `WARMR_TOKEN` and sends it as a Bearer token.
- **MCP 403 Forbidden (exit 4):** The connector token may be unknown or revoked. Create a new token or replace a revoked one at [Connect agent](https://app.warmr.so/connect-agent), update `WARMR_TOKEN` and verify that your license is active. If the client sends an `Origin` header, only `https://app.warmr.so` is allowed. Use a native MCP client rather than a third-party browser page.
- **406 Not Acceptable:** Send `Accept: application/json, text/event-stream` with both types.
- **405 Method Not Allowed:** Use POST, not GET.
- **Lost schedule reply:** Run `clips plan` with the same upload ID. Check any existing run instead of scheduling again.
