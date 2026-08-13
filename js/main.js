const CONFIG = {
  API_KEY: "48fb54ae11e9530d25fe701458eaa58d",
  DEFAULT_CITY: "Paris",
  BASE_URL: "https://api.openweathermap.org/data/2.5",
  HISTORY_KEY: "weather_dashboard_history",
  MAX_HISTORY: 5,
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatTemp(value) {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return `${Math.round(Number(value))}°`;
}

function formatDate(timestamp) {
  if (!timestamp) return "—";
  return new Date(timestamp * 1000).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function formatTime(timestamp) {
  if (!timestamp) return "—";
  const date = new Date(timestamp * 1000);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function iconUrl(code) {
  return `https://openweathermap.org/img/wn/${code}@2x.png`;
}

function getWeatherTheme(iconCode) {
  const prefix = iconCode?.slice(0, 2) ?? "01";
  const isNight = iconCode?.endsWith("n");
  if (prefix === "01") return isNight ? "night" : "clear";
  if (prefix === "02" || prefix === "03" || prefix === "04") return isNight ? "night" : "clouds";
  if (prefix === "09" || prefix === "10") return "rain";
  if (prefix === "11") return "thunder";
  if (prefix === "13") return "snow";
  if (prefix === "50") return "mist";
  return "clear";
}

function buildUrl(endpoint, city) {
  return (
    `${CONFIG.BASE_URL}/${endpoint}` +
    `?q=${encodeURIComponent(city)}` +
    `&appid=${CONFIG.API_KEY}` +
    `&units=metric&lang=fr`
  );
}

async function fetchWeather(endpoint, city) {
  const requestOptions = {
    method: "GET",
    redirect: "follow",
  };

  const response = await fetch(buildUrl(endpoint, city), requestOptions);
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "Ville introuvable. Vérifiez l'orthographe."
        : `Erreur API OpenWeather (${response.status}).`
    );
  }
  return response.json();
}

function getHistory() {
  try {
    const raw = localStorage.getItem(CONFIG.HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, CONFIG.MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

function addToHistory(city) {
  const next = [
    city,
    ...getHistory().filter((item) => item.toLowerCase() !== city.toLowerCase()),
  ].slice(0, CONFIG.MAX_HISTORY);
  localStorage.setItem(CONFIG.HISTORY_KEY, JSON.stringify(next));
  return next;
}

function groupForecastByDay(items) {
  const days = new Map();

  items.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const key = date.toISOString().slice(0, 10);
    const noonDistance = Math.abs(date.getHours() - 12);

    if (!days.has(key)) {
      days.set(key, {
        label: formatDate(item.dt),
        time: formatTime(item.dt),
        icon: item.weather[0].icon,
        description: item.weather[0].description,
        min: item.main.temp_min,
        max: item.main.temp_max,
        noonDistance,
      });
      return;
    }

    const day = days.get(key);
    day.min = Math.min(day.min, item.main.temp_min);
    day.max = Math.max(day.max, item.main.temp_max);
    if (noonDistance < day.noonDistance) {
      day.time = formatTime(item.dt);
      day.icon = item.weather[0].icon;
      day.description = item.weather[0].description;
      day.noonDistance = noonDistance;
    }
  });

  return Array.from(days.values()).slice(0, 5);
}

function renderError(container, message) {
  container.innerHTML = `
    <div class="state-panel state-panel--error" role="alert">
      <h2 class="state-panel__title">Impossible d'afficher la météo</h2>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
}

function renderCurrentWeather(mainRoot, statsRoot, data) {
  const { name, main, weather, wind, sys, dt } = data;
  const condition = weather[0];
  const theme = getWeatherTheme(condition.icon);

  mainRoot.innerHTML = `
    <article class="weather-card weather-card--${theme}" aria-label="Météo actuelle à ${escapeHtml(name)}">
      <header class="weather-card__head">
        <div>
          <h2 class="weather-card__city">${escapeHtml(name)}</h2>
          <p class="weather-card__country">${escapeHtml(sys.country)} · ${formatTime(dt)}</p>
        </div>
      </header>
      <div class="weather-card__main">
        <img class="weather-card__icon" src="${iconUrl(condition.icon)}" alt="${escapeHtml(condition.description)}" width="72" height="72" />
        <div class="weather-card__temp-block">
          <p class="weather-card__temp">${formatTemp(main.temp)}</p>
          <p class="weather-card__desc">${escapeHtml(condition.description)}</p>
        </div>
      </div>
    </article>
  `;

  statsRoot.innerHTML = `
    <div class="stat-widgets">
      <article class="stat-widget"><h3 class="stat-widget__label">Ressenti</h3><p class="stat-widget__value">${formatTemp(main.feels_like)}</p></article>
      <article class="stat-widget"><h3 class="stat-widget__label">Humidité</h3><p class="stat-widget__value">${main.humidity} %</p></article>
      <article class="stat-widget"><h3 class="stat-widget__label">Vent</h3><p class="stat-widget__value">${Math.round(wind.speed)} m/s</p></article>
      <article class="stat-widget"><h3 class="stat-widget__label">Lever du soleil</h3><p class="stat-widget__value">${formatTime(sys.sunrise)}</p></article>
      <article class="stat-widget"><h3 class="stat-widget__label">Coucher du soleil</h3><p class="stat-widget__value">${formatTime(sys.sunset)}</p></article>
    </div>
  `;
}

function renderForecast(container, list) {
  const cards = list
    .map(
      (day) => `
        <article class="forecast-card">
          <h3 class="forecast-card__day">${escapeHtml(day.label)}</h3>
          <p class="forecast-card__time">${escapeHtml(day.time)}</p>
          <img class="forecast-card__icon" src="${iconUrl(day.icon)}" alt="" width="40" height="40" />
          <p class="forecast-card__desc">${escapeHtml(day.description)}</p>
          <p class="forecast-card__temps">
            <span class="forecast-card__max">${formatTemp(day.max)}</span>
            <span class="forecast-card__min"> / ${formatTemp(day.min)}</span>
          </p>
        </article>
      `
    )
    .join("");

  container.innerHTML = `
    <section class="forecast" aria-labelledby="forecast-title">
      <div class="section__head">
        <h2 id="forecast-title" class="section__title">Prévisions — 5 jours</h2>
      </div>
      <div class="forecast-grid">${cards}</div>
    </section>
  `;
}

function renderHistory(container, items, onSelect) {
  if (!items.length) {
    container.innerHTML = `
      <section class="history history--empty">
        <div class="section__head"><h2 class="section__title">Dernières villes</h2></div>
        <p class="history__empty">Rien pour l'instant.</p>
      </section>
    `;
    return;
  }

  container.innerHTML = `
    <section class="history">
      <div class="section__head">
        <h2 class="section__title">Dernières villes</h2>
        <button type="button" class="btn btn--ghost" id="history-clear">Tout effacer</button>
      </div>
      <ul class="history__list">
        ${items
          .map(
            (city) => `
              <li>
                <button type="button" class="history__item" data-city="${escapeHtml(city)}">${escapeHtml(city)}</button>
              </li>
            `
          )
          .join("")}
      </ul>
    </section>
  `;

  container.querySelectorAll("[data-city]").forEach((button) => {
    button.addEventListener("click", () => onSelect(button.dataset.city));
  });

  container.querySelector("#history-clear")?.addEventListener("click", () => {
    localStorage.removeItem(CONFIG.HISTORY_KEY);
    renderHistory(container, [], onSelect);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const currentWeatherRoot = document.getElementById("current-weather");
  const weatherStatsRoot = document.getElementById("weather-stats");
  const forecastRoot = document.getElementById("forecast");
  const historyRoot = document.getElementById("history");
  const headerDate = document.getElementById("header-date");

  headerDate.textContent = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  async function loadWeather(city) {
    currentWeatherRoot.innerHTML = `
      <div class="loader" role="status">
        <div class="loader__spinner"></div>
        <p>Chargement…</p>
      </div>
    `;
    weatherStatsRoot.innerHTML = "";
    forecastRoot.innerHTML = `
      <section class="forecast">
        <div class="section__head"><h2 class="section__title">Prévisions — 5 jours</h2></div>
        <p class="forecast__empty">Chargement des prévisions…</p>
      </section>
    `;

    try {
      const requestOptions = { method: "GET", redirect: "follow" };
      const [current, forecast] = await Promise.all([
        fetch(buildUrl("weather", city), requestOptions).then((res) => {
          if (!res.ok) throw new Error(`Erreur API (${res.status})`);
          return res.json();
        }),
        fetch(buildUrl("forecast", city), requestOptions).then((res) => {
          if (!res.ok) throw new Error(`Erreur API (${res.status})`);
          return res.json();
        }),
      ]);

      renderCurrentWeather(currentWeatherRoot, weatherStatsRoot, current);
      renderForecast(forecastRoot, groupForecastByDay(forecast.list || []));
      addToHistory(city);
      renderHistory(historyRoot, getHistory(), loadWeather);
    } catch (error) {
      weatherStatsRoot.innerHTML = "";
      renderError(currentWeatherRoot, error.message);
    }
  }

  renderHistory(historyRoot, getHistory(), loadWeather);

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = searchInput.value.trim();
    if (city) loadWeather(city);
  });

  searchInput.value = CONFIG.DEFAULT_CITY;
  loadWeather(CONFIG.DEFAULT_CITY);
});
