import { CONFIG } from "../config.js";

function buildUrl(endpoint, city) {
  const url = new URL(`${CONFIG.BASE_URL}/${endpoint}`);
  url.searchParams.set("q", city);
  url.searchParams.set("appid", CONFIG.API_KEY);
  url.searchParams.set("units", CONFIG.UNITS);
  url.searchParams.set("lang", CONFIG.LANGUAGE);
  return url.toString();
}

async function fetchWeather(endpoint, city) {
  const requestOptions = {
    method: "GET",
    redirect: "follow",
  };

  const response = await fetch(buildUrl(endpoint, city), requestOptions);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        "Clé API invalide ou pas encore activée. Une nouvelle clé OpenWeatherMap peut mettre jusqu'à 2 heures à fonctionner."
      );
    }
    if (response.status === 404) {
      throw new Error("Ville introuvable. Vérifiez l'orthographe.");
    }
    throw new Error(`Impossible de récupérer les données météo (${response.status}).`);
  }

  return response.json();
}

export function fetchCurrentWeather(city) {
  return fetchWeather("weather", city.trim());
}

export function fetchForecast(city) {
  return fetchWeather("forecast", city.trim());
}
