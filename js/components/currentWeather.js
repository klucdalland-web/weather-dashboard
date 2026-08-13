import { escapeHtml, formatTemp, iconUrl } from "../utils/helpers.js";

export function renderWelcome(container) {
  container.innerHTML = `
    <section class="welcome" aria-labelledby="welcome-title">
      <div class="welcome__icon" aria-hidden="true">☁️</div>
      <h2 id="welcome-title" class="welcome__title">Bienvenue sur Weather Dashboard</h2>
      <p class="welcome__text">
        Recherchez une ville pour afficher la météo actuelle et les prévisions sur 5 jours.
      </p>
    </section>
  `;
}

export function renderCurrentWeather(container, data) {
  const { name, main, weather, wind, sys } = data;
  const condition = weather[0];

  container.innerHTML = `
    <article class="weather-card" aria-label="Météo actuelle à ${escapeHtml(name)}">
      <header class="weather-card__head">
        <div>
          <h2 class="weather-card__city">${escapeHtml(name)}</h2>
          <p class="weather-card__country">${escapeHtml(sys.country)}</p>
        </div>
        <img
          class="weather-card__icon"
          src="${iconUrl(condition.icon)}"
          alt="${escapeHtml(condition.description)}"
          width="80"
          height="80"
        />
      </header>

      <p class="weather-card__temp">${formatTemp(main.temp)}</p>
      <p class="weather-card__desc">${escapeHtml(condition.description)}</p>

      <dl class="weather-card__details">
        <div>
          <dt>Ressenti</dt>
          <dd>${formatTemp(main.feels_like)}</dd>
        </div>
        <div>
          <dt>Humidité</dt>
          <dd>${main.humidity}%</dd>
        </div>
        <div>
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
      <h2 class="state-panel__title">Erreur</h2>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
}
