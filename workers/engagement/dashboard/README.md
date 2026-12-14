# Private dashboard

`/report` serves the dashboard, `/report/data` supplies daily counters for the active and preceding periods, and `/report/raw` retains the totals view. They share the password check and disable caching. A nonce authorizes the local client; no charting CDN or tracking script runs on this page.

Property bindings isolate D1 data. Apis AI and Glossa remain disabled until separate databases and ingestion are provisioned. The selector is not authorization for multiple tenants. The dashboard compares UTC periods including a partial today, and a missing prior event is not a percentage increase from zero. Browser events are not unique people. Test each endpoint without credentials for 401, then verify dates, search and exports in a signed-in browser.
