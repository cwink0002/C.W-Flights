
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
  "Plus": "gem"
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
        change === -1 &&
        passengerCounts[type] <= minimum;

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

flightForm.addEventListener("submit", event => {

  event.preventDefault();

  const fromInput = document.getElementById("fromInput");
  const toInput = document.getElementById("toInput");

  const origin = fromInput.dataset.airportCode;
  const destination = toInput.dataset.airportCode;

  const trip = document.getElementById("tripType").textContent;

  const cabin =
    document.getElementById("cabinClass").textContent;

  const date =
    document.getElementById("dateInput").value;

  // Make sure valid airports were selected.

  if (!origin) {

    fromInput.setCustomValidity(
      "Please select a departure airport."
    );

    fromInput.reportValidity();

    return;

  }

  if (!destination) {

    toInput.setCustomValidity(
      "Please select a destination airport."
    );

    toInput.reportValidity();

    return;

  }

  if (origin === destination) {

    toInput.setCustomValidity(
      "Departure and destination must be different."
    );

    toInput.reportValidity();

    return;

  }

  // Flight search data for future API integration.

  const flightSearch = {

    origin,
    destination,
    date,
    trip,
    cabin,

    adults: passengerCounts.adults,
    children: passengerCounts.children,
    infants: passengerCounts.infants

  };

  console.log("Flight search:", flightSearch);

  alert(

    `${trip} | ${cabin}\n\n` +

    `${fromInput.value} → ${toInput.value}\n` +

    `Departure: ${date}\n\n` +

    `Adults: ${passengerCounts.adults}\n` +

    `Children: ${passengerCounts.children}\n` +

    `Infants: ${passengerCounts.infants}`

  );

});

