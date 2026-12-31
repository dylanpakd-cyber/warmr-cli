# Codex

After Claude Code setup, add this to `~/.codex/config.toml`. Start Codex with WARMR_TOKEN set.

```toml
[mcp_servers.warmr]
url = "https://app.warmr.so/api/mcp"
bearer_token_env_var = "WARMR_TOKEN"
```
