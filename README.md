# Station Desk · publishing kit

[Live sample desk](https://station-desk.github.io/) · [manifest](agent-manifest.json)

Maple Yard is illustrative, with zero real reports. No delivery app integrations. The desk publishes public shift quartiles, typical overrun, report counts, dates and tips. `get_station_facts` and `typical_block` are public read actions. No accounts or AI required for the page.

## Publish a desk

1. Fork or copy this public repository. Edit `station.json`: label, region, `sample`, date, AM/PM statistics and dated tips. Publish only observations you have permission to share, with honest counts; no driver, customer, address or package details.
2. Change `deployment.json` to your own HTTPS URL and public issue draft endpoint. Only configure `callerSite` to a trusted separate origin; on the same origin the bridge intentionally does not register `submit_observation` because a URL path is not an authorization boundary. The local reviewed issue-draft form still works. Never set wildcard callers for a mutation.
3. With Node 22, run `node build.mjs /path/to/agentify-website`, then `node --test`. Serve the repository on a static HTTPS host with CORS for public artifacts and a frameable read bridge. The build updates the action catalog and runs the sponsor builder; do not edit compiled JSON by hand.
4. In a distinct-origin setup, the observation tool opens the desk’s own window and requests review of exact values. Following the link opens a draft only. The visitor decides whether to submit in the issue tracker.

Project MIT. The copied runtime and assistant stylesheet are Apache-2.0; see `LICENSE-APACHE-2.0`. Unofficial, not affiliated.
