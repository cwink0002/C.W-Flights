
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
