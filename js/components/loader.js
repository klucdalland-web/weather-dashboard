export function renderLoader(container, message = "Chargement…") {
  container.innerHTML = `
    <div class="loader" role="status" aria-live="polite">
      <div class="loader__spinner" aria-hidden="true"></div>
      <p>${message}</p>
    </div>
  `;
}
