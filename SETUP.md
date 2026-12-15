# C.W-Flights setup

1. Create a Duffel account and obtain a test access token. Real fares require live access and a live token. Check search fees and quotas before enabling public access.
2. Create a Cloudflare Worker using the module code in worker.mjs. Set DUFFEL_TOKEN as an encrypted Worker secret. Never put the token in the repository or browser. The default allowed origin is https://cwink0002.github.io. Set SITE_ORIGIN to override it (scheme and host only, no trailing slash or project path).
3. Configure rate limiting on the public Worker before going live. Origin checks restrict browsers but cannot prevent scripted requests. Deploy the Worker and set searchEndpoint in script.js to its public HTTPS URL.
4. Publish index.html, style.css, script.js and airports.csv together on GitHub Pages. No build step is required. For local testing serve the directory with python3 -m http.server 8000 and use http://localhost:8000 as SITE_ORIGIN on a test Worker.
5. Search LAX to JFK on future dates. Check both directions, one way, cabin changes and traveler ages. Test offers are marked Test mode. Switch the Worker secret to a live token and verify real routes and currencies before launch.

Search returns up to 30 offers, with local dates and times and total prices for the party. Availability may change. No ticket purchase or reservation is made.

[Duffel offer requests](https://duffel.com/docs/api/v2/offer-requests/create-offer-request)
