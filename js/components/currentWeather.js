import { escapeHtml, formatTemp, getWeatherTheme, iconUrl } from "../utils/helpers.js";

export function renderWelcome(container) {
  container.innerHTML = `
    <section class="welcome" aria-labelledby="welcome-title">
      <h2 id="welcome-title" class="welcome__title">Consultez la météo d'une ville</h2>
      <p class="welcome__text">
        Saisissez un nom de ville ci-dessus. Vous obtiendrez les conditions actuelles,
        les prévisions sur cinq jours et l'historique de vos recherches.
      </p>
    </section>
  `;
}

export function renderCurrentWeather(container, data) {
  const { name, main, weather, wind, sys } = data;
  const condition = weather[0];
  const theme = getWeatherTheme(condition.icon);

  container.innerHTML = `
    <article
      class="weather-card weather-card--${theme}"
      aria-label="Météo actuelle à ${escapeHtml(name)}"
    >
      <header class="weather-card__head">
        <div>
          <h2 class="weather-card__city">${escapeHtml(name)}</h2>
          <p class="weather-card__country">${escapeHtml(sys.country)}</p>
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

      <dl class="weather-card__details">
        <div class="weather-card__stat">
          <dt>Ressenti</dt>
          <dd>${formatTemp(main.feels_like)}</dd>
        </div>
        <div class="weather-card__stat">
          <dt>Humidité</dt>
          <dd>${main.humidity} %</dd>
        </div>
        <div class="weather-card__stat">
          <dt>Vent</dt>
          <dd>${Math.round(wind.speed)} m/s</dd>
        </div>
      </dl>
    </article>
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
