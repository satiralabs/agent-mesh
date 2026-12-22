#!/usr/bin/env python3
"""Scrape a page to markdown with webclaw, for agent-mesh tasks.

Works against the hosted webclaw API (WEBCLAW_API_KEY set) or a
self-hosted webclaw-server (WEBCLAW_BASE_URL=http://localhost:3000).
Agents use this to pull clean page text into a mesh task without
handing the API key to the agent: run it brokered, pass only output.

Usage: WEBCLAW_API_KEY=wc_... python3 scrape.py https://example.com
"""
import json, os, sys, urllib.request

def scrape(url, formats=("markdown",)):
    base = os.environ.get("WEBCLAW_BASE_URL", "https://api.webclaw.io")
    req = urllib.request.Request(
        base.rstrip("/") + "/v1/scrape",
        data=json.dumps({"url": url, "formats": list(formats)}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    key = os.environ.get("WEBCLAW_API_KEY")
    if key:
        req.add_header("Authorization", "Bearer " + key)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())

if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("usage: scrape.py <url>")
    result = scrape(sys.argv[1])
    print(json.dumps(result, indent=2)[:8000])
