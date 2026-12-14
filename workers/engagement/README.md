# Engagement counters

Separate from the estate pipeline and its SQLite migrations. GitHub Pages can
serve the source files here: never put secrets or local databases in git.
The collector is disabled while `endpoint` in `assets/js/engagement/client.js`
is empty. Do not enable it before testing the service and publishing a privacy notice.

## Provisioning (from this directory, with Wrangler 4 on Workers Free)

1. Copy `wrangler.example.jsonc` to `wrangler.jsonc` and review the custom domain. Run `wrangler login` and confirm the intended account and plan.
2. `wrangler d1 create engagement`. Copy the database ID, not a secret, into
   `wrangler.jsonc`. Check that rate limit namespace 1001 is unused in this account.
3. `wrangler d1 execute engagement --remote --file=schema.sql`.
4. `wrangler deploy` builds the public slug allowlist and deploys the Worker.
   Redeploy after adding or removing articles. No password means no report access.
5. `wrangler secret put REPORT_PASSWORD` and enter a long random ASCII password
   at the private prompt. Never add it to the client, config or documentation.
6. Open `/report` on the HTTPS Worker URL. Sign in as `owner`. Test one event
   from the allowed site origin, verify the count and check anonymous access fails.
7. Set `endpoint` to that HTTPS origin without a trailing slash, then publish the
   static site separately. Clear it to stop browser collection. Disable the Worker
   to stop writes from cached clients. The site does not depend on the service.

## Interpretation and privacy

Each browser document sends each action once per public subject, up to 50 events.
No cookies, storage, URL parameters, search strings or referrer are sent by this
client. Global Privacy Control and Do Not Track suppress it. Cloudflare handles
network metadata; the rate limiter uses the connecting IP transiently (60 valid
requests/minute per location). D1 keeps only UTC day, section, action, public
slug and count. Counters persist until deleted. Provider quotas are shared;
invalid requests still consume Worker requests. Origin checks do not authenticate
clients. Reports can be spoofed. Do not infer bot percentages or unique people.

`engaged` means input at least 15 seconds after first input. `render` means layout
settled. Repository focus includes deep links. Tour starts on the first route stop
seen and completes when all distinct stops have been seen in that document.
Scroll depth and audio ending are proxies, not proof of reading or listening.

Static `llms.txt` and data fetches never require JS and are not observable here.
An authorized agent integration can optionally POST the literal `agent|data-read|`
to `/agent` after reading data, without additional identifiers. No automatic callbacks
are requested. These self-reports are separate, not verified agent traffic.
