export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formatTemp(value) {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return `${Math.round(Number(value))}°`;
}

export function formatDate(timestamp, options = {}) {
  if (!timestamp) return "—";
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...options,
  });
}

export function formatTime(timestamp) {
  if (!timestamp) return "—";
  const date = new Date(timestamp * 1000);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function iconUrl(code, size = "@2x") {
  if (!code) return "";
  return `https://openweathermap.org/img/wn/${code}${size}.png`;
}

export function getWeatherTheme(iconCode) {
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

export function formatHeaderDate(date = new Date()) {
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
