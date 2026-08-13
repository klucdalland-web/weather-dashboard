import { escapeHtml } from "../utils/helpers.js";

export function renderHistory(container, items, { onSelect, onClear }) {
  if (!items.length) {
    container.innerHTML = `
      <section class="history history--empty" aria-labelledby="history-title">
        <div class="section__head">
          <h2 id="history-title" class="section__title">Dernières villes</h2>
        </div>
        <p class="history__empty">Rien pour l'instant.</p>
      </section>
    `;
    return;
  }

  const list = items
    .map(
      (city) => `
        <li>
          <button type="button" class="history__item" data-city="${escapeHtml(city)}">
            ${escapeHtml(city)}
          </button>
        </li>
      `
    )
    .join("");

  container.innerHTML = `
    <section class="history" aria-labelledby="history-title">
      <div class="section__head">
        <h2 id="history-title" class="section__title">Dernières villes</h2>
        <button type="button" class="btn btn--ghost" id="history-clear">Tout effacer</button>
      </div>
      <ul class="history__list">${list}</ul>
    </section>
  `;

  container.querySelectorAll("[data-city]").forEach((button) => {
    button.addEventListener("click", () => onSelect(button.dataset.city));
  });

  container.querySelector("#history-clear")?.addEventListener("click", onClear);
}
