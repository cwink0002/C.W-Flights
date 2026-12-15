
const exploreBtn = document.getElementById("exploreBtn");
const flightsBtn = document.getElementById("flightsBtn");
const flightForm = document.getElementById("flightForm");

const optionButtons = document.querySelectorAll(".option-btn");
const popups = document.querySelectorAll(".dropdown-popup");

const passengerCounts = {
  adults: 1,
  children: 0,
  infants: 0
};

// =========================================
// NAVIGATION
// =========================================

exploreBtn.addEventListener("click", () => {
  exploreBtn.classList.add("active");
  flightsBtn.classList.remove("active");
});

flightsBtn.addEventListener("click", () => {
  flightsBtn.classList.add("active");
  exploreBtn.classList.remove("active");
});

// =========================================
// ICON SYSTEM
// =========================================

const optionIcons = {
  "Round trip": "arrow-left-right",
  "One way": "arrow-right",
  "Economy": "armchair",
  "Premium Economy": "star",
  "Business": "briefcase-business",
  "First": "gem"
};

function createIcon(name) {
  const icon = document.createElement("i");

  icon.setAttribute("data-lucide", name);
  icon.classList.add("icon");

  return icon;
}

function addIcon(element, name) {
  if (element) {
    element.prepend(createIcon(name));
  }
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// =========================================
// DROPDOWN SYSTEM
// =========================================

function closePopups() {
  popups.forEach(popup => {
    popup.classList.remove("open");
  });

  optionButtons.forEach(button => {
    button.classList.remove("open");
    button.setAttribute("aria-expanded", "false");
  });
}

optionButtons.forEach(button => {
  button.addEventListener("click", event => {
    event.stopPropagation();

    const popup = document.getElementById(
      button.dataset.popup
    );

    const wasOpen = popup.classList.contains("open");

    closePopups();

    if (!wasOpen) {
      popup.classList.add("open");
      button.classList.add("open");
      button.setAttribute("aria-expanded", "true");
    }
  });
});

popups.forEach(popup => {
  popup.addEventListener("click", event => {
    event.stopPropagation();
  });
});

document.addEventListener("click", closePopups);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closePopups();
  }
});

// =========================================
// TRIP AND CABIN SELECTION
// =========================================

document.querySelectorAll(".dropdown-option")
  .forEach(option => {

    option.addEventListener("click", () => {

      const popup = option.closest(".dropdown-popup");
      const dropdown = option.closest(".dropdown");
      const button = dropdown.querySelector(".option-btn");
      const value = option.dataset.value;

      popup.querySelectorAll(".dropdown-option")
        .forEach(item => {
          item.classList.remove("selected");
        });

      option.classList.add("selected");

      const label = button.querySelector(
        "span:not(.chevron)"
      );

      label.textContent = value;
      syncDates();

      const oldIcon = button.querySelector(".icon, .lucide");

      if (oldIcon) {
        oldIcon.remove();
      }

      addIcon(button, optionIcons[value]);

      refreshIcons();
      closePopups();

    });

  });

// =========================================
// PASSENGER COUNTERS
// =========================================

function updatePassengers() {
  const ages = document.getElementById("ages");
  const previous = [...ages.querySelectorAll("select")];
  ages.replaceChildren();
  for (const [type, min, max] of [["children", 2, 11], ["infants", 0, 1]]) {
    for (let i = 1; i <= passengerCounts[type]; i++) {
      const label = document.createElement("label");
      label.textContent = (min ? "Child " : "Infant ") + i + " age at departure ";
      const select = document.createElement("select");
      select.id = type + i;
      select.add(new Option("Age", ""));
      for (let age = min; age <= max; age++) select.add(new Option(age, age));
      select.value = previous.find(item => item.id === select.id)?.value || "";
      label.append(select);
      ages.append(label);
    }
  }

  Object.keys(passengerCounts).forEach(type => {
    document.getElementById(type + "Count").textContent =
      passengerCounts[type];
  });

  const total =
    passengerCounts.adults +
    passengerCounts.children +
    passengerCounts.infants;

  document.getElementById("passengers").textContent =
    `${total} passenger${total === 1 ? "" : "s"}`;

  document.querySelectorAll(".counter-btn")
    .forEach(button => {

      const type = button.dataset.passenger;
      const change = Number(button.dataset.change);

      const minimum = type === "adults" ? 1 : 0;

      button.disabled =
        change < 0
          ? passengerCounts[type] <= minimum || (type === "adults" && passengerCounts.infants >= passengerCounts.adults)
          : total >= 9 || (type === "infants" && passengerCounts.infants >= passengerCounts.adults);

    });
}

document.querySelectorAll(".counter-btn")
  .forEach(button => {

    button.addEventListener("click", () => {

      const type = button.dataset.passenger;
      const change = Number(button.dataset.change);

      const minimum = type === "adults" ? 1 : 0;

      passengerCounts[type] = Math.max(
        minimum,
        passengerCounts[type] + change
      );

      updatePassengers();

    });

  });

document.getElementById("doneBtn")
  .addEventListener("click", closePopups);

// =========================================
// INITIALIZE INTERFACE ICONS
// =========================================

addIcon(exploreBtn, "compass");
addIcon(flightsBtn, "plane");

document.getElementById("fromInput")
  .before(createIcon("plane-takeoff"));

document.getElementById("toInput")
  .before(createIcon("plane-landing"));

document.getElementById("dateInput")
  .before(createIcon("calendar-days"));

addIcon(
  document.querySelector(".search-btn"),
  "search"
);

addIcon(
  document.querySelector('[data-popup="tripPopup"]'),
  "arrow-left-right"
);

addIcon(
  document.querySelector('[data-popup="passengerPopup"]'),
  "users"
);

addIcon(
  document.querySelector('[data-popup="cabinPopup"]'),
  "armchair"
);

document.querySelectorAll(".dropdown-option")
  .forEach(option => {
    addIcon(option, optionIcons[option.dataset.value]);
  });

const passengerIcons = [
  "user",
  "accessibility",
  "baby"
];

document.querySelectorAll(".passenger-row")
  .forEach((row, index) => {
    addIcon(row, passengerIcons[index]);
  });

document.querySelectorAll(".counter-btn")
  .forEach(button => {

    const change = Number(button.dataset.change);

    // Preserve text if the icon library is unavailable.

    if (window.lucide) {
      button.textContent = "";
      addIcon(button, change === 1 ? "plus" : "minus");
    }

  });

addIcon(document.getElementById("doneBtn"), "check");

updatePassengers();
refreshIcons();

// =========================================
// AIRPORT DATABASE
// =========================================

let airports = [];
let airportDataStatus = "loading";

const MAX_AIRPORT_RESULTS = 20;

// Additional metropolitan area names.
// Multiple airports can serve the same city.

const airportAliases = {

  LAX: "Los Angeles LA Hollywood",
  BUR: "Los Angeles Burbank Hollywood",
  LGB: "Los Angeles Long Beach",
  SNA: "Los Angeles Orange County Anaheim",
  ONT: "Los Angeles Ontario Inland Empire",

  JFK: "New York NYC Manhattan",
  LGA: "New York NYC Manhattan",
  EWR: "New York NYC Newark Manhattan",

  SFO: "San Francisco Bay Area",
  OAK: "San Francisco Oakland Bay Area",
  SJC: "San Francisco San Jose Silicon Valley",

  LHR: "London Heathrow",
  LGW: "London Gatwick",
  STN: "London Stansted",
  LTN: "London Luton",
  LCY: "London City",
  SEN: "London Southend",

  CDG: "Paris Charles de Gaulle",
  ORY: "Paris Orly",
  BVA: "Paris Beauvais",

  NRT: "Tokyo Narita",
  HND: "Tokyo Haneda",

  ICN: "Seoul Incheon",
  GMP: "Seoul Gimpo",

  PVG: "Shanghai Pudong",
  SHA: "Shanghai Hongqiao",

  PEK: "Beijing Peking",
  PKX: "Beijing Daxing",

  SVO: "Moscow Moskva Sheremetyevo",
  DME: "Moscow Moskva Domodedovo",
  VKO: "Moscow Moskva Vnukovo",
  ZIA: "Moscow Zhukovsky",

  LED: "Saint Petersburg St Petersburg Leningrad",

  IST: "Istanbul Constantinople",
  SAW: "Istanbul Sabiha Gokcen",

  DXB: "Dubai",
  DWC: "Dubai Al Maktoum",

  FCO: "Rome Roma Fiumicino",
  CIA: "Rome Roma Ciampino",

  MXP: "Milan Milano Malpensa",
  LIN: "Milan Milano Linate",
  BGY: "Milan Bergamo",

  IAD: "Washington DC Dulles",
  DCA: "Washington DC Reagan National",
  BWI: "Washington DC Baltimore",

  ORD: "Chicago O Hare",
  MDW: "Chicago Midway",

  HOU: "Houston Hobby",
  IAH: "Houston Intercontinental",

  DFW: "Dallas Fort Worth",
  DAL: "Dallas Love Field",

  BKK: "Bangkok Suvarnabhumi",
  DMK: "Bangkok Don Mueang",

  KIX: "Osaka Kansai",
  ITM: "Osaka Itami",

  MEL: "Melbourne Tullamarine",
  AVV: "Melbourne Avalon"

};

// =========================================
// CSV PARSER
// =========================================

function parseCSV(text) {

  const rows = [];

  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {

    const char = text[i];

    if (char === '"') {

      if (quoted && text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = !quoted;
      }

    } else if (char === "," && !quoted) {

      row.push(field);
      field = "";

    } else if (char === "\n" && !quoted) {

      row.push(field);
      rows.push(row);

      row = [];
      field = "";

    } else if (char !== "\r") {

      field += char;

    }

  }

  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows;

}

// =========================================
// NORMALIZE SEARCH TEXT
// =========================================

function normalize(text) {

  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

}

// =========================================
// LOAD AIRPORT CSV
// =========================================

async function loadAirports() {

  try {

    const response = await fetch("./airports.csv");

    if (!response.ok) {
      throw new Error(
        `Airport database HTTP error: ${response.status}`
      );
    }

    const csv = await response.text();
    const rows = parseCSV(csv);
    const headers = rows.shift();

    if (!headers) {
      throw new Error("Airport database is empty");
    }

    const columns = {};

    headers.forEach((header, index) => {
      columns[header.replace(/^\uFEFF/, "").trim()] = index;
    });

    if (
      columns.iata_code === undefined ||
      columns.name === undefined
    ) {
      throw new Error("Invalid airport CSV format");
    }

    airports = rows

      .map(row => ({

        city: row[columns.municipality] || "",
        name: row[columns.name] || "",
        code: (row[columns.iata_code] || "").toUpperCase(),
        icao: row[columns.icao_code] || "",
        ident: row[columns.ident] || "",
        country: row[columns.iso_country] || "",
        region: row[columns.iso_region] || "",
        type: row[columns.type] || "",
        scheduled: row[columns.scheduled_service] || "",
        keywords: row[columns.keywords] || ""

      }))

      // Include all airports with valid IATA codes.
      // Do not restrict to scheduled passenger service.

      .filter(airport =>
        /^[A-Z]{3}$/.test(airport.code) &&
        airport.type !== "closed_airport"
      )

      .map(airport => ({

        ...airport,

        searchCity: normalize(airport.city),
        searchName: normalize(airport.name),
        searchCode: normalize(airport.code),
        searchICAO: normalize(airport.icao || airport.ident),
        searchKeywords: normalize(airport.keywords),

        searchAliases: normalize(
          airportAliases[airport.code] || ""
        ),

        searchCountry: normalize(airport.country)

      }));

    if (airports.length === 0) {
      throw new Error("No valid airports found in CSV");
    }

    airportDataStatus = "ready";

    console.log(
      `Airport database loaded: ${airports.length} airports`
    );

    console.log(
      `Total CSV records: ${rows.length}`
    );

  } catch (error) {

    airportDataStatus = "error";

    console.error(
      "Airport database error:",
      error
    );

  }

}

const airportDataReady = loadAirports();

// =========================================
// AIRPORT SEARCH ENGINE
// =========================================

function searchAirports(query) {

  query = normalize(query);

  if (!query) return [];

  const words = query.split(" ");

  return airports

    .map(airport => {

      let score = 0;

      // Exact IATA airport code

      if (airport.searchCode === query) {
        score = 2000;
      }

      // Exact ICAO airport code

      else if (airport.searchICAO === query) {
        score = 1900;
      }

      // Exact municipality

      else if (airport.searchCity === query) {
        score = 1500;
      }

      // Metropolitan area aliases

      else if (
        airport.searchAliases === query ||
        airport.searchAliases.startsWith(query)
      ) {
        score = 1450;
      }

      // City starts with search

      else if (airport.searchCity.startsWith(query)) {
        score = 1300;
      }

      // Exact airport name

      else if (airport.searchName === query) {
        score = 1250;
      }

      // Airport name starts with search

      else if (airport.searchName.startsWith(query)) {
        score = 1100;
      }

      // Airport code starts with search

      else if (airport.searchCode.startsWith(query)) {
        score = 1000;
      }

      // City contains search

      else if (airport.searchCity.includes(query)) {
        score = 900;
      }

      // Alias contains search

      else if (airport.searchAliases.includes(query)) {
        score = 850;
      }

      // Airport name contains search

      else if (airport.searchName.includes(query)) {
        score = 800;
      }

      // Alternative names and keywords

      else if (airport.searchKeywords.includes(query)) {
        score = 700;
      }

      // Match multiple search words

      else {

        const combined = [

          airport.searchCity,
          airport.searchName,
          airport.searchCode,
          airport.searchICAO,
          airport.searchAliases,
          airport.searchKeywords,
          airport.searchCountry

        ].join(" ");

        if (words.every(word => combined.includes(word))) {
          score = 500;
        }

      }

      // Prioritize major commercial airports.

      if (score > 0) {

        if (airport.type === "large_airport") {
          score += 60;
        }

        else if (airport.type === "medium_airport") {
          score += 30;
        }

        if (airport.scheduled === "yes") {
          score += 40;
        }

      }

      return {
        airport,
        score
      };

    })

    .filter(result => result.score > 0)

    .sort((a, b) => b.score - a.score)

    .slice(0, MAX_AIRPORT_RESULTS)

    .map(result => result.airport);

}

// =========================================
// AUTOCOMPLETE SYSTEM
// =========================================

function setupAutocomplete(inputId) {

  const input = document.getElementById(inputId);

  if (!input) return;

  let matches = [];
  let highlightedIndex = 0;

  input.autocomplete = "off";
  input.spellcheck = false;

  // Wrap the existing input.

  const wrapper = document.createElement("div");

  wrapper.className = "airport-field";

  input.before(wrapper);
  wrapper.appendChild(input);

  // Create dropdown container.

  const resultsBox = document.createElement("div");

  resultsBox.className = "airport-results";
  resultsBox.id = inputId + "Results";

  wrapper.appendChild(resultsBox);

  // Accessibility

  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", resultsBox.id);
  input.setAttribute("aria-expanded", "false");

  resultsBox.setAttribute("role", "listbox");

  // =======================================
  // OPEN AND CLOSE RESULTS
  // =======================================

  function openResults() {

    closePopups();

    resultsBox.classList.add("open");

    input.setAttribute(
      "aria-expanded",
      "true"
    );

  }

  function closeResults() {

    resultsBox.classList.remove("open");

    input.setAttribute(
      "aria-expanded",
      "false"
    );

    input.removeAttribute("aria-activedescendant");

  }

  // =======================================
  // SELECT AIRPORT
  // =======================================

  function selectAirport(airport, unfocus = true) {

    if (!airport) return;

    input.value =
      `${airport.city || airport.name} (${airport.code})`;

    input.dataset.airportCode = airport.code;
    input.dataset.airportName = airport.name;
    input.dataset.city = airport.city;
    input.dataset.country = airport.country;

    input.setCustomValidity("");

    matches = [];

    closeResults();

    if (unfocus) {
      input.blur();
    }

  }

  // =======================================
  // HIGHLIGHT RESULTS
  // =======================================

  function updateHighlight(scroll = false) {

    const options = resultsBox.querySelectorAll(
      ".airport-result"
    );

    options.forEach((option, index) => {

      const selected = index === highlightedIndex;

      option.classList.toggle(
        "highlighted",
        selected
      );

      option.setAttribute(
        "aria-selected",
        String(selected)
      );

    });

    const selected = options[highlightedIndex];

    if (selected) {

      input.setAttribute(
        "aria-activedescendant",
        selected.id
      );

      if (scroll) {

        const boxRect = resultsBox.getBoundingClientRect();
        const itemRect = selected.getBoundingClientRect();

        if (itemRect.bottom > boxRect.bottom) {

          resultsBox.scrollTop +=
            itemRect.bottom - boxRect.bottom;

        } else if (itemRect.top < boxRect.top) {

          resultsBox.scrollTop -=
            boxRect.top - itemRect.top;

        }

      }

    }

  }

  // =======================================
  // STATUS MESSAGE
  // =======================================

  function showMessage(message) {

    const element = document.createElement("div");

    element.className = "airport-message";
    element.textContent = message;

    resultsBox.replaceChildren(element);

    openResults();

  }

  // =======================================
  // RENDER RESULTS
  // =======================================

  function renderResults() {

    const query = input.value.trim();

    matches = [];
    highlightedIndex = 0;

    resultsBox.replaceChildren();
    resultsBox.scrollTop = 0;

    if (!query || input.dataset.airportCode) {

      closeResults();
      return;

    }

    if (airportDataStatus === "loading") {

      showMessage("Loading airports...");
      return;

    }

    if (airportDataStatus === "error") {

      showMessage("Airport database unavailable");
      return;

    }

    matches = searchAirports(query);

    if (matches.length === 0) {

      showMessage("No airports found");
      return;

    }

    matches.forEach((airport, index) => {

      const option = document.createElement("button");

      option.type = "button";
      option.className = "airport-result";
      option.id = `${inputId}-airport-${index}`;

      option.setAttribute("role", "option");
      option.tabIndex = -1;

      // Airport icon

      const icon = createIcon("plane");

      // Airport information

      const information = document.createElement("div");

      information.className = "airport-information";

      const city = document.createElement("span");

      city.className = "airport-city";
      city.textContent = airport.city || airport.name;

      const name = document.createElement("span");

      name.className = "airport-name";

      name.textContent =
        `${airport.name} · ${airport.country}`;

      information.append(city, name);

      // IATA code

      const code = document.createElement("span");

      code.className = "airport-code";
      code.textContent = airport.code;

      option.append(
        icon,
        information,
        code
      );

      // Prevent blur before clicking a result.

      option.addEventListener("pointerdown", event => {

        event.preventDefault();

      });

      // Select a specific airport.

      option.addEventListener("click", () => {

        selectAirport(airport);

      });

      // Highlight hovered airport.

      option.addEventListener("mouseenter", () => {

        highlightedIndex = index;

        updateHighlight();

      });

      resultsBox.appendChild(option);

    });

    openResults();
    updateHighlight();
    refreshIcons();

  }

  // =======================================
  // INPUT EVENTS
  // =======================================

  input.addEventListener("input", () => {

    delete input.dataset.airportCode;
    delete input.dataset.airportName;
    delete input.dataset.city;
    delete input.dataset.country;

    input.setCustomValidity("");

    renderResults();

  });

  // Clicking an already selected input
  // selects its text for easy replacement.

  input.addEventListener("focus", () => {

    if (input.dataset.airportCode) {

      input.select();

    } else {

      renderResults();

    }

  });

  // Automatically select the first result
  // when clicking outside the input.

  input.addEventListener("blur", () => {

    if (
      !input.dataset.airportCode &&
      matches.length > 0
    ) {

      selectAirport(matches[0], false);

    }

    closeResults();

  });

  // =======================================
  // KEYBOARD CONTROLS
  // =======================================

  input.addEventListener("keydown", event => {

    if (event.key === "Escape") {

      matches = [];
      closeResults();

      return;

    }

    if (!matches.length) return;

    if (event.key === "ArrowDown") {

      event.preventDefault();

      highlightedIndex =
        (highlightedIndex + 1) % matches.length;

      updateHighlight(true);

    }

    if (event.key === "ArrowUp") {

      event.preventDefault();

      highlightedIndex =
        (highlightedIndex - 1 + matches.length)
        % matches.length;

      updateHighlight(true);

    }

    if (event.key === "Enter") {

      event.preventDefault();

      selectAirport(matches[highlightedIndex]);

    }

  });

  // Update results if the database was
  // still loading when the user began typing.

  airportDataReady.then(() => {

    if (document.activeElement === input) {

      renderResults();

    }

  });

}

// =========================================
// INITIALIZE BOTH AIRPORT INPUTS
// =========================================

setupAutocomplete("fromInput");
setupAutocomplete("toInput");

// =========================================
// SEARCH FORM
// =========================================

// Set this public URL to your deployed Worker. Never put a token here.
const searchEndpoint = "https://cw-flights-api.bitter-sun-09ab.workers.dev";
const byId = id => document.getElementById(id);
const departureDate = byId("dateInput");
const returnDate = byId("returnDate");
const results = byId("flightResults");
const feedback = byId("status");
const submit = flightForm.querySelector(".search-btn");

function syncDates() {
  const now = new Date();
  departureDate.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  returnDate.min = departureDate.value || departureDate.min;
  returnDate.disabled = byId("tripType").textContent === "One way";
  byId("returnField").hidden = returnDate.disabled;
}
syncDates();
departureDate.addEventListener("input", syncDates);

function element(tag, className, text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function endpoint(type, airport, time) {
  const box = element("div", type);
  box.append(element("span", type + "Time", time.slice(11,16)),
    element("span", type + "Airport", airport), element("small", "", time.slice(0,10)));
  return box;
}

function renderLeg({segments, duration}) {
  const leg = element("div", "leg");
  const airlines = element("div", "airline");
  const first = segments[0];
  const last = segments.at(-1);
  for (const segment of segments) {
    const row = element("div", "airlineName", segment.airline);
    if (segment.logo?.startsWith("https://assets.duffel.com/")) {
      const logo = element("img", "airlineLogo");
      logo.alt = "";
      logo.loading = "lazy";
      logo.onerror = () => logo.remove();
      logo.src = segment.logo;
      row.prepend(logo);
    }
    airlines.append(row, element("span", "flightNumber", segment.number));
  }
  const route = element("div", "flightRoute");
  const count = segments.reduce((n, s) => n + s.stops, segments.length - 1);
  const via = segments.slice(1).map(s => s.from).join(", ");
  const elapsed = duration?.replace(/^P/, "").replace("T", "").toLowerCase().replace(/([dh])/g, "$1 ");
  route.append(element("span", "duration", elapsed || "Duration unavailable"),
    element("div", "routeLine"), element("span", "stops", count ? count + (count === 1 ? " stop" : " stops") : "Nonstop"),
    element("small", "", via));
  leg.append(airlines, endpoint("departure", first.from, first.departure), route,
    endpoint("arrival", last.to, last.arrival));
  return leg;
}

function renderOffer({amount, currency, legs}) {
  const card = element("article", "flightCard");
  const price = element("div", "flightPrice");
  const total = new Intl.NumberFormat("en-US", {style:"currency", currency, currencyDisplay:"code"});
  price.append("Trip total", element("span", "price", total.format(amount)));
  card.append(...legs.map(renderLeg), price);
  return card;
}

let pending;
function resetSearch() {
  pending?.abort();
  pending = null;
  submit.disabled = false;
  results.replaceChildren();
  feedback.textContent = "";
}
flightForm.addEventListener("input", resetSearch);
document.querySelector(".flight-options").addEventListener("change", resetSearch);
document.querySelectorAll(".dropdown-option, .counter-btn").forEach(button =>
  button.addEventListener("click", resetSearch));

flightForm.addEventListener("submit", async event => {
  event.preventDefault();
  resetSearch();
  syncDates();
  if (!flightForm.reportValidity()) return;
  const origin = byId("fromInput").dataset.airportCode;
  const destination = byId("toInput").dataset.airportCode;
  if (!origin || !destination || origin === destination) {
    feedback.textContent = "Select two different airports from the suggestions.";
    return;
  }
  const ages = [...document.querySelectorAll("#ages select")].map(field => field.value);
  if (ages.includes("")) {
    feedback.textContent = "Choose each child’s and infant’s age in the passenger menu.";
    return;
  }
  if (!searchEndpoint) {
    feedback.textContent = "Flight search is awaiting server setup.";
    return;
  }
  const controller = pending = new AbortController();
  const timer = setTimeout(() => controller.abort(), 35000);
  submit.disabled = true;
  feedback.textContent = "Searching for flights…";
  try {
    const response = await fetch(searchEndpoint, {
      method:"POST", headers:{"Content-Type":"application/json"}, signal:controller.signal,
      body:JSON.stringify({origin, destination, date:departureDate.value,
        returnDate:returnDate.disabled ? null : returnDate.value,
        adults:passengerCounts.adults, ages:ages.map(Number), cabin:byId("cabinClass").textContent})
    });
    const data = await response.json();
    if (pending !== controller) return;
    if (!response.ok) {
      feedback.textContent = data.error || "Search failed. Please try again.";
      return;
    }
    results.replaceChildren(...data.offers.map(renderOffer));
    results.scrollTop = 0;
    feedback.textContent = (data.live ? "" : "Test mode · ") + (data.offers.length
      ? data.offers.length + " offers · Local times · Prices for all travelers"
      : "No flights found. Try other dates or airports.");
  } catch {
    if (pending === controller) feedback.textContent = controller.signal.aborted
      ? "Search timed out. Please retry." : "Could not load flights. Please try again.";
  } finally {
    clearTimeout(timer);
    if (pending === controller) {
      pending = null;
      submit.disabled = false;
    }
  }
});
