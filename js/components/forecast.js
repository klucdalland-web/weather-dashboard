import {
  escapeHtml,
  formatDate,
  formatTemp,
  formatTime,
  iconUrl,
} from "../utils/helpers.js";

export function renderForecastPlaceholder(container) {
  container.innerHTML = `
    <section class="forecast forecast--empty" aria-labelledby="forecast-title">
      <div class="section__head">
        <h2 id="forecast-title" class="section__title">Prévisions — 5 jours</h2>
      </div>
      <p class="forecast__empty">Aucune donnée pour l'instant.</p>
    </section>
  `;
}

export function renderForecast(container, list) {
  const cards = list
    .map(
      (day) => `
        <article class="forecast-card">
          <h3 class="forecast-card__day">${escapeHtml(day.label)}</h3>
          <p class="forecast-card__time">${escapeHtml(day.time)}</p>
          <img
            class="forecast-card__icon"
            src="${iconUrl(day.icon, "@2x")}"
            alt=""
            width="40"
            height="40"
          />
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

export function groupForecastByDay(items) {
  const days = new Map();

  items.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const key = date.toISOString().slice(0, 10);
    const hour = date.getHours();
    const noonDistance = Math.abs(hour - 12);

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
