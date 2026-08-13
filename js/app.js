import { CONFIG } from "../config.js";
import { fetchCurrentWeather, fetchForecast } from "./api/openweather.js";
import { fetchOpenMeteoWeather } from "./api/openmeteo.js";
import { initSearch, setSearchValue } from "./components/search.js";
import { renderCurrentWeather, renderError } from "./components/currentWeather.js";
import {
  renderForecast,
  renderForecastPlaceholder,
  groupForecastByDay,
} from "./components/forecast.js";
import { renderHistory } from "./components/history.js";
import { renderLoader } from "./components/loader.js";
import { addToHistory, clearHistory, getHistory } from "./services/history.js";
import { formatHeaderDate } from "./utils/helpers.js";

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const currentWeatherRoot = document.getElementById("current-weather");
const weatherStatsRoot = document.getElementById("weather-stats");
const forecastRoot = document.getElementById("forecast");
const historyRoot = document.getElementById("history");
const headerDate = document.getElementById("header-date");

function refreshHistory(onSelect) {
  renderHistory(historyRoot, getHistory(), {
    onSelect,
    onClear: () => {
      clearHistory();
      refreshHistory(onSelect);
    },
  });
}

function showError(message) {
  weatherStatsRoot.innerHTML = "";
  renderError(currentWeatherRoot, message);
  renderForecastPlaceholder(forecastRoot);
}

async function fetchWeatherBundle(city) {
  try {
    const [current, forecast] = await Promise.all([
      fetchCurrentWeather(city),
      fetchForecast(city),
    ]);
    return { current, forecast };
  } catch (openWeatherError) {
    const fallback = await fetchOpenMeteoWeather(city);
    return fallback;
  }
}

async function loadWeather(city) {
  renderLoader(currentWeatherRoot);
  weatherStatsRoot.innerHTML = "";
  renderForecastPlaceholder(forecastRoot);

  try {
    const { current, forecast } = await fetchWeatherBundle(city);
    renderCurrentWeather(currentWeatherRoot, weatherStatsRoot, current);
    renderForecast(forecastRoot, groupForecastByDay(forecast.list));
    addToHistory(city);
    refreshHistory(loadWeather);
  } catch (error) {
    showError(error.message);
  }
}

function init() {
  if (window.location.protocol === "file:") {
    showError(
      "Ouvre le projet via un serveur local : python3 -m http.server 5501 puis http://localhost:5501"
    );
    return;
  }

  headerDate.textContent = formatHeaderDate();
  refreshHistory(loadWeather);

  initSearch({
    form: searchForm,
    input: searchInput,
    onSubmit: (city) => {
      setSearchValue(searchInput, city);
      loadWeather(city);
    },
  });

  setSearchValue(searchInput, CONFIG.DEFAULT_CITY);
  loadWeather(CONFIG.DEFAULT_CITY);
}

init();
