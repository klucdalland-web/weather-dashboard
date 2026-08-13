import { CONFIG } from "../config.js";

function readHistory() {
  try {
    const raw = localStorage.getItem(CONFIG.HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeHistory(items) {
  localStorage.setItem(CONFIG.HISTORY_KEY, JSON.stringify(items));
}

export function getHistory() {
  return readHistory().slice(0, CONFIG.MAX_HISTORY);
}

export function addToHistory(city) {
  const normalized = city.trim();
  if (!normalized) return readHistory();

  const next = [
    normalized,
    ...readHistory().filter(
      (item) => item.toLowerCase() !== normalized.toLowerCase()
    ),
  ].slice(0, CONFIG.MAX_HISTORY);

  writeHistory(next);
  return next;
}

export function clearHistory() {
  localStorage.removeItem(CONFIG.HISTORY_KEY);
  return [];
}
