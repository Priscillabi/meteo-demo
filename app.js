const form = document.querySelector("#weather-form");
const latitudeInput = document.querySelector("#latitude");
const longitudeInput = document.querySelector("#longitude");
const submitButton = document.querySelector("#submit-button");
const statusEl = document.querySelector("#status");
const temperatureEl = document.querySelector("#temperature");
const windspeedEl = document.querySelector("#windspeed");
const weathercodeEl = document.querySelector("#weathercode");
const coordinatesEl = document.querySelector("#coordinates");
const conditionEl = document.querySelector("#condition");
const presetButtons = document.querySelectorAll(".preset");

const weatherCodeLabels = {
  0: "Sereno",
  1: "Poco nuvoloso",
  2: "Variabile",
  3: "Coperto",
  45: "Nebbia",
  48: "Nebbia",
  51: "Pioviggine",
  53: "Pioviggine",
  55: "Pioviggine",
  61: "Pioggia",
  63: "Pioggia",
  65: "Pioggia forte",
  71: "Neve",
  73: "Neve",
  75: "Neve forte",
  80: "Rovesci",
  81: "Rovesci",
  82: "Rovesci forti",
  95: "Temporale",
  96: "Temporale",
  99: "Temporale",
};

function setLoading(isLoading) {
  submitButton.disabled = isLoading;
  submitButton.textContent = isLoading ? "Aggiorno..." : "Aggiorna";
}

function formatNumber(value, fractionDigits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "--";
  }

  return Number(value).toLocaleString("it-IT", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  });
}

async function getWeather(latitude, longitude) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", latitude);
  url.searchParams.set("longitude", longitude);
  url.searchParams.set("current_weather", "true");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Errore API: ${response.status}`);
  }

  const data = await response.json();
  const current = data.current_weather ?? {};

  return {
    latitude: data.latitude,
    longitude: data.longitude,
    temperature: current.temperature,
    windspeed: current.windspeed,
    weathercode: current.weathercode,
    temperatureUnit: "celsius",
    windspeedUnit: "km/h",
  };
}

function renderWeather(weather) {
  const code = weather.weathercode;
  const label = weatherCodeLabels[code] ?? "Codice " + (code ?? "--");

  temperatureEl.textContent = `${formatNumber(weather.temperature)} deg`;
  windspeedEl.textContent = `${formatNumber(weather.windspeed)} km/h`;
  weathercodeEl.textContent = code ?? "--";
  coordinatesEl.textContent = `${formatNumber(weather.latitude, 4)}, ${formatNumber(weather.longitude, 4)}`;
  conditionEl.textContent = label;
  statusEl.textContent = "Meteo aggiornato";
  statusEl.classList.remove("error");
}

async function updateWeather() {
  const latitude = latitudeInput.value;
  const longitude = longitudeInput.value;

  setLoading(true);
  statusEl.textContent = "Chiamata a Open-Meteo...";
  statusEl.classList.remove("error");

  try {
    const weather = await getWeather(latitude, longitude);
    renderWeather(weather);
  } catch (error) {
    statusEl.textContent = error.message || "Errore durante la chiamata meteo";
    statusEl.classList.add("error");
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateWeather();
});

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    latitudeInput.value = button.dataset.lat;
    longitudeInput.value = button.dataset.lon;

    presetButtons.forEach((item) => item.classList.toggle("active", item === button));
    updateWeather();
  });
});

updateWeather();
