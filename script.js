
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

// Navigation

exploreBtn.addEventListener("click", () => {
  exploreBtn.classList.add("active");
  flightsBtn.classList.remove("active");
});

flightsBtn.addEventListener("click", () => {
  flightsBtn.classList.add("active");
  exploreBtn.classList.remove("active");
});

// Close all dropdowns

function closePopups() {
  popups.forEach(popup => {
    popup.classList.remove("open");
  });

  optionButtons.forEach(button => {
    button.classList.remove("open");
    button.setAttribute("aria-expanded", "false");
  });
}

// Open dropdowns

optionButtons.forEach(button => {
  button.addEventListener("click", event => {
    event.stopPropagation();

    const popup = document.getElementById(button.dataset.popup);
    const wasOpen = popup.classList.contains("open");

    closePopups();

    if (!wasOpen) {
      popup.classList.add("open");
      button.classList.add("open");
      button.setAttribute("aria-expanded", "true");
    }
  });
});

// Prevent clicks inside popups from closing them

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

// Icons for trip types and cabin classes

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
    lucide.createIcons();
  }
}

// Select trip type or cabin class

document.querySelectorAll(".dropdown-option").forEach(option => {
  option.addEventListener("click", () => {
    const popup = option.closest(".dropdown-popup");
    const dropdown = option.closest(".dropdown");
    const button = dropdown.querySelector(".option-btn");
    const value = option.dataset.value;

    popup.querySelectorAll(".dropdown-option").forEach(item => {
      item.classList.remove("selected");
    });

    option.classList.add("selected");

    const label = button.querySelector("span:not(.chevron)");
    label.textContent = value;

    const oldIcon = button.querySelector(".icon");

    if (oldIcon) {
      oldIcon.remove();
    }

    addIcon(button, optionIcons[value]);

    refreshIcons();
    closePopups();
  });
});

// Passenger counters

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

  document.querySelectorAll(".counter-btn").forEach(button => {
    const type = button.dataset.passenger;
    const change = Number(button.dataset.change);
    const minimum = type === "adults" ? 1 : 0;

    button.disabled =
      change === -1 && passengerCounts[type] <= minimum;
  });
}

document.querySelectorAll(".counter-btn").forEach(button => {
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

// Navigation icons

addIcon(exploreBtn, "compass");
addIcon(flightsBtn, "plane");

// Search bar icons

document.getElementById("fromInput")
  .before(createIcon("plane-takeoff"));

document.getElementById("toInput")
  .before(createIcon("plane-landing"));

document.getElementById("dateInput")
  .before(createIcon("calendar-days"));

addIcon(document.querySelector(".search-btn"), "search");

// Dropdown button icons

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

// Dropdown option icons

document.querySelectorAll(".dropdown-option").forEach(option => {
  addIcon(option, optionIcons[option.dataset.value]);
});

// Passenger category icons

const passengerIcons = ["user", "accessibility", "baby"];

document.querySelectorAll(".passenger-row").forEach((row, index) => {
  addIcon(row, passengerIcons[index]);
});

// Plus and minus icons

document.querySelectorAll(".counter-btn").forEach(button => {
  const change = Number(button.dataset.change);

  button.textContent = "";

  addIcon(button, change === 1 ? "plus" : "minus");
});

addIcon(document.getElementById("doneBtn"), "check");

// Initialize

updatePassengers();
refreshIcons();

// Search form

flightForm.addEventListener("submit", event => {
  event.preventDefault();

  const trip = document.getElementById("tripType").textContent;
  const cabin = document.getElementById("cabinClass").textContent;

  const from = document.getElementById("fromInput").value;
  const to = document.getElementById("toInput").value;
  const date = document.getElementById("dateInput").value;

  alert(
    `${trip} | ${cabin}\n` +
    `${from} → ${to}\n` +
    `Departure: ${date}\n\n` +
    `Adults: ${passengerCounts.adults}\n` +
    `Children: ${passengerCounts.children}\n` +
    `Infants: ${passengerCounts.infants}`
  );
});


// =========================================
// AIRPORT AUTOCOMPLETE SYSTEM
// =========================================

(() => {

  let airports = [];
  let airportDataStatus = "loading";

  // Convert CSV into rows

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

  // Normalize search text

  function normalize(text) {
    return text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  // Load airport database

  async function loadAirports() {
    try {
      const response = await fetch("./airports.csv");

      if (!response.ok) {
        throw new Error("Airport database not found");
      }

      const csv = await response.text();
      const rows = parseCSV(csv);
      const headers = rows.shift();

      const columns = {};

      headers.forEach((header, index) => {
        columns[header.trim()] = index;
      });

      airports = rows
        .map(row => ({
          city: row[columns.municipality] || "",
          name: row[columns.name] || "",
          code: row[columns.iata_code] || "",
          country: row[columns.iso_country] || "",
          type: row[columns.type] || "",
          scheduled: row[columns.scheduled_service]
        }))
        .filter(airport =>
          airport.code &&
          airport.scheduled === "yes" &&
          ["large_airport",
           "medium_airport",
           "small_airport"].includes(airport.type)
        )
        .map(airport => ({
          ...airport,
          searchCity: normalize(airport.city),
          searchName: normalize(airport.name),
          searchCode: normalize(airport.code)
        }));

      airportDataStatus = "ready";

      console.log(
        `Loaded ${airports.length} airports`
      );

    } catch (error) {
      airportDataStatus = "error";
      console.error("Airport database error:", error);
    }
  }

  const airportDataReady = loadAirports();

  // =========================================
  // SEARCH AND RANK AIRPORTS
  // =========================================

  function searchAirports(query) {
    query = normalize(query);

    if (!query) return [];

    return airports
      .map(airport => {
        let score = 0;

        // Exact airport code

        if (airport.searchCode === query) {
          score = 1000;
        }

        // Exact city

        else if (airport.searchCity === query) {
          score = 900;
        }

        // City starts with query

        else if (airport.searchCity.startsWith(query)) {
          score = 800;
        }

        // Airport code starts with query

        else if (airport.searchCode.startsWith(query)) {
          score = 700;
        }

        // City contains query

        else if (airport.searchCity.includes(query)) {
          score = 600;
        }

        // Airport name contains query

        else if (airport.searchName.includes(query)) {
          score = 400;
        }

        // Prioritize larger airports

        if (score > 0) {
          if (airport.type === "large_airport") {
            score += 30;
          } else if (airport.type === "medium_airport") {
            score += 15;
          }
        }

        return { airport, score };
      })
      .filter(result => result.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map(result => result.airport);
  }

  // =========================================
  // CREATE AUTOCOMPLETE FOR AN INPUT
  // =========================================

  function setupAutocomplete(inputId) {

    const input = document.getElementById(inputId);

    if (!input) return;

    let matches = [];
    let highlightedIndex = 0;

    input.autocomplete = "off";

    // Create wrapper

    const wrapper = document.createElement("div");
    wrapper.className = "airport-field";

    input.before(wrapper);
    wrapper.appendChild(input);

    // Create dropdown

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

    // Open dropdown

    function openResults() {
      resultsBox.classList.add("open");
      input.setAttribute("aria-expanded", "true");
    }

    // Close dropdown

    function closeResults() {
      resultsBox.classList.remove("open");
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }

    // Select an airport

    function selectAirport(airport, unfocus = true) {
      if (!airport) return;

      input.value =
        `${airport.city || airport.name} (${airport.code})`;

      // Store airport data for future flight searches

      input.dataset.airportCode = airport.code;
      input.dataset.city = airport.city;
      input.dataset.airportName = airport.name;
      input.dataset.country = airport.country;

      matches = [];

      closeResults();

      if (unfocus) {
        input.blur();
      }
    }

    // Highlight a suggestion

    function updateHighlight() {
      const options = resultsBox.querySelectorAll(
        ".airport-result"
      );

      options.forEach((option, index) => {
        const selected = index === highlightedIndex;

        option.classList.toggle("highlighted", selected);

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

        selected.scrollIntoView({
          block: "nearest"
        });
      }
    }

    // Display loading or no results

    function showMessage(message) {
      const element = document.createElement("div");

      element.className = "airport-message";
      element.textContent = message;

      resultsBox.replaceChildren(element);
      openResults();
    }

    // Display matching airports

    function renderResults() {

      const query = input.value.trim();

      matches = [];
      highlightedIndex = 0;

      resultsBox.replaceChildren();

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

        // Plane icon

        const icon = document.createElement("i");

        icon.setAttribute("data-lucide", "plane");
        icon.className = "icon";

        // Airport details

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

        // Airport code

        const code = document.createElement("span");

        code.className = "airport-code";
        code.textContent = airport.code;

        option.append(icon, information, code);

        // Prevent input blur before selection

        option.addEventListener("pointerdown", event => {
          event.preventDefault();
        });

        // Select clicked airport

        option.addEventListener("click", () => {
          selectAirport(airport);
        });

        option.addEventListener("mouseenter", () => {
          highlightedIndex = index;
          updateHighlight();
        });

        resultsBox.appendChild(option);
      });

      openResults();
      updateHighlight();

      if (window.lucide) {
        window.lucide.createIcons();
      }
    }

    // Search while typing

    input.addEventListener("input", () => {

      delete input.dataset.airportCode;
      delete input.dataset.city;
      delete input.dataset.airportName;
      delete input.dataset.country;

      renderResults();
    });

    // Show dropdown when focused

    input.addEventListener("focus", () => {

      if (input.dataset.airportCode) {
        input.select();
      } else {
        renderResults();
      }
    });

    // Automatically select first match
    // when clicking outside the input

    input.addEventListener("blur", () => {

      if (
        !input.dataset.airportCode &&
        matches.length > 0
      ) {
        selectAirport(matches[0], false);
      }

      closeResults();
    });

    // Keyboard navigation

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

        updateHighlight();
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();

        highlightedIndex =
          (highlightedIndex - 1 + matches.length)
          % matches.length;

        updateHighlight();
      }

      if (event.key === "Enter") {
        event.preventDefault();

        selectAirport(matches[highlightedIndex]);
      }
    });

    // Refresh after database finishes loading

    airportDataReady.then(() => {
      if (document.activeElement === input) {
        renderResults();
      }
    });

  }

  // Enable autocomplete on both inputs

  setupAutocomplete("fromInput");
  setupAutocomplete("toInput");

})();
