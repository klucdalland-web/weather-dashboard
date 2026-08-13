import {
  escapeHtml,
  formatTemp,
  formatTime,
  getWeatherTheme,
  iconUrl,
} from "../utils/helpers.js";

export function renderCurrentWeather(mainRoot, statsRoot, data) {
  const { name, main, weather, wind, sys, dt } = data;
  const condition = weather[0];
  const theme = getWeatherTheme(condition.icon);

  mainRoot.innerHTML = `
    <article
      class="weather-card weather-card--${theme}"
      aria-label="Météo actuelle à ${escapeHtml(name)}"
    >
      <header class="weather-card__head">
        <div>
          <h2 class="weather-card__city">${escapeHtml(name)}</h2>
          <p class="weather-card__country">${escapeHtml(sys.country)} · ${formatTime(dt)}</p>
        </div>
      </header>

      <div class="weather-card__main">
        <img
          class="weather-card__icon"
          src="${iconUrl(condition.icon, "@2x")}"
          alt="${escapeHtml(condition.description)}"
          width="72"
          height="72"
        />
        <div class="weather-card__temp-block">
          <p class="weather-card__temp">${formatTemp(main.temp)}</p>
          <p class="weather-card__desc">${escapeHtml(condition.description)}</p>
        </div>
      </div>
    </article>
  `;

  statsRoot.innerHTML = `
    <div class="stat-widgets">
      <article class="stat-widget">
        <h3 class="stat-widget__label">Ressenti</h3>
        <p class="stat-widget__value">${formatTemp(main.feels_like)}</p>
      </article>
      <article class="stat-widget">
        <h3 class="stat-widget__label">Humidité</h3>
        <p class="stat-widget__value">${main.humidity} %</p>
      </article>
      <article class="stat-widget">
        <h3 class="stat-widget__label">Vent</h3>
        <p class="stat-widget__value">${Math.round(wind.speed)} m/s</p>
      </article>
      <article class="stat-widget">
        <h3 class="stat-widget__label">Lever du soleil</h3>
        <p class="stat-widget__value">${formatTime(sys.sunrise)}</p>
      </article>
      <article class="stat-widget">
        <h3 class="stat-widget__label">Coucher du soleil</h3>
        <p class="stat-widget__value">${formatTime(sys.sunset)}</p>
      </article>
    </div>
  `;
}

export function renderError(container, message) {
  container.innerHTML = `
    <div class="state-panel state-panel--error" role="alert">
      <h2 class="state-panel__title">Impossible d'afficher la météo</h2>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
}
