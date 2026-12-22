# Scrape with webclaw

Agent Mesh agents often need clean page text inside a task. This
example calls [webclaw](https://webclaw.io) `POST /v1/scrape` and
prints markdown JSON the agent can attach to a mesh task result.

Hosted API:

```bash
WEBCLAW_API_KEY=wc_... python3 examples/webclaw/scrape.py https://example.com
```

Self-hosted AGPL core, no account:

```bash
webclaw-server --port 3000
WEBCLAW_BASE_URL=http://localhost:3000 python3 examples/webclaw/scrape.py https://example.com
```

[![Powered by webclaw](https://webclaw.io/badges/powered-by-webclaw-dark.svg)](https://webclaw.io)
