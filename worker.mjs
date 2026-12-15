// Cloudflare module Worker. Configure secrets in the Worker dashboard.
const cabins = new Map([
  ["Economy", "economy"], ["Premium Economy", "premium_economy"],
  ["Business", "business"], ["First", "first"]
]);

function validDate(value) {
  return typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}

function buildSearch({origin, destination, date, returnDate, adults, ages, cabin}) {
  const today = new Date(Date.now() - 12 * 3600000).toISOString().slice(0, 10);
  if (![origin, destination].every(code => typeof code === "string" && /^[A-Z]{3}$/.test(code))
      || origin === destination || !validDate(date) || date < today
      || (returnDate !== null && (!validDate(returnDate) || returnDate < date))
      || !cabins.has(cabin) || !Number.isInteger(adults) || adults < 1
      || !Array.isArray(ages) || ages.length + adults > 9
      || ages.some(age => !Number.isInteger(age) || age < 0 || age > 11)
      || ages.filter(age => age < 2).length > adults) return null;

  const slices = [{origin, destination, departure_date: date}];
  if (returnDate) slices.push({origin: destination, destination: origin, departure_date: returnDate});
  const passengers = Array.from({length: adults}, () => ({type: "adult"}));
  return {slices, cabin_class: cabins.get(cabin), passengers: passengers.concat(ages.map(age => ({age})))};
}

// just the bits the cards use
function summarize(offer) {
  return {
    amount: offer.total_amount, currency: offer.total_currency,
    legs: offer.slices.map(slice => ({
      duration: slice.duration,
      segments: slice.segments.map(segment => {
        const carrier = segment.marketing_carrier;
        return {
          airline: carrier.name, logo: carrier.logo_symbol_url,
          number: carrier.iata_code + " " + segment.marketing_carrier_flight_number,
          from: segment.origin.iata_code, to: segment.destination.iata_code,
          departure: segment.departing_at, arrival: segment.arriving_at,
          stops: segment.stops?.length || 0
        };
      })
    }))
  };
}

export default {
  async fetch(request, env) {
    const origin = env.SITE_ORIGIN || "https://cwink0002.github.io";
    if (request.headers.get("Origin") !== origin) return new Response(null, {status:403});
    const headers = {
      "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods":"POST",
      "Access-Control-Allow-Headers":"Content-Type", "Cache-Control":"no-store"
    };
    const reply = (body, status = 200) => Response.json(body, {headers, status});
    if (request.method === "OPTIONS") return new Response(null, {headers});
    if (request.method !== "POST") return reply({}, 405);
    if (!env.DUFFEL_TOKEN) return reply({error:"Flight search needs a server token."}, 503);
    let query;
    try {
      query = buildSearch(await request.json());
    } catch { query = null; }
    if (!query) return reply({error:"Check the route, dates and travelers."}, 400);

    const signal=AbortSignal.timeout(30000);
    async function duffel(path, options = {}) {
      const response = await fetch("https://api.duffel.com/air/" + path, {
        ...options, signal, headers: {
          Authorization: "Bearer " + env.DUFFEL_TOKEN, "Duffel-Version":"v2",
          "Content-Type":"application/json", Accept:"application/json", "Accept-Encoding":"gzip"
        }
      });
      if (!response.ok) throw new Error(String(response.status));
      return (await response.json()).data;
    }
    try {
      const search = await duffel("offer_requests?return_offers=false&supplier_timeout=15000", {
        method:"POST", body:JSON.stringify({data:query})
      });
      const offers = await duffel("offers?limit=30&sort=total_amount&offer_request_id=" + encodeURIComponent(search.id));
      return reply({live:search.live_mode, offers:offers.map(summarize)});
    } catch (error) {
      if (error.message === "429") return reply({error:"Too many searches. Please wait a minute."}, 429);
      return reply({error:"Unable to retrieve fares. Please try again later."}, 502);
    }
  }
};
