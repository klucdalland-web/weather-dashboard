import { fetchCurrentWeather, fetchForecast } from "./api/openweather.js";
import { initSearch, setSearchValue } from "./components/search.js";
import {
  renderWelcome,
  renderCurrentWeather,
  renderError,
} from "./components/currentWeather.js";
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

async function loadWeather(city) {
  renderLoader(currentWeatherRoot);
  renderForecastPlaceholder(forecastRoot);

  try {
    const [current, forecast] = await Promise.all([
      fetchCurrentWeather(city),
      fetchForecast(city),
    ]);

    renderCurrentWeather(currentWeatherRoot, current);
    renderForecast(forecastRoot, groupForecastByDay(forecast.list));
    addToHistory(city);
    refreshHistory(loadWeather);
  } catch (error) {
    renderError(currentWeatherRoot, error.message);
  }
}

function init() {
  headerDate.textContent = formatHeaderDate();
  renderWelcome(currentWeatherRoot);
  renderForecastPlaceholder(forecastRoot);
  refreshHistory(loadWeather);

  initSearch({
    form: searchForm,
    input: searchInput,
    onSubmit: (city) => {
      setSearchValue(searchInput, city);
      loadWeather(city);
    },
  });
}

init();
