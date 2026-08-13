const WMO_WEATHER = {
  0: { description: "ciel dégagé", icon: "01d" },
  1: { description: "plutôt dégagé", icon: "02d" },
  2: { description: "partiellement nuageux", icon: "03d" },
  3: { description: "couvert", icon: "04d" },
  45: { description: "brouillard", icon: "50d" },
  48: { description: "brouillard givrant", icon: "50d" },
  51: { description: "bruine légère", icon: "09d" },
  53: { description: "bruine", icon: "09d" },
  55: { description: "bruine dense", icon: "09d" },
  61: { description: "pluie légère", icon: "10d" },
  63: { description: "pluie", icon: "10d" },
  65: { description: "pluie forte", icon: "10d" },
  71: { description: "neige légère", icon: "13d" },
  73: { description: "neige", icon: "13d" },
  75: { description: "neige forte", icon: "13d" },
  80: { description: "averses", icon: "09d" },
  81: { description: "averses", icon: "09d" },
  82: { description: "fortes averses", icon: "09d" },
  95: { description: "orage", icon: "11d" },
  96: { description: "orage et grêle", icon: "11d" },
  99: { description: "orage et grêle", icon: "11d" },
};

function mapWeather(code, isNight = false) {
  const info = WMO_WEATHER[code] || { description: "variable", icon: "03d" };
  const icon = isNight ? info.icon.replace("d", "n") : info.icon;
  return { description: info.description, icon };
}

function toUnix(isoString) {
  return Math.floor(new Date(isoString).getTime() / 1000);
}

async function geocodeCity(city) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", city.trim());
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "fr");
  url.searchParams.set("format", "json");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Impossible de localiser cette ville.");
  }

  const data = await response.json();
  const place = data.results?.[0];
  if (!place) {
    throw new Error("Ville introuvable. Vérifiez l'orthographe.");
  }

  return place;
}

export async function fetchOpenMeteoWeather(city) {
  const place = await geocodeCity(city);
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(place.latitude));
  url.searchParams.set("longitude", String(place.longitude));
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day");
  url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset");
  url.searchParams.set("wind_speed_unit", "ms");
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "5");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Impossible de récupérer les données météo.");
  }

  const data = await response.json();
  const isNight = data.current.is_day === 0;
  const currentWeather = mapWeather(data.current.weather_code, isNight);

  const current = {
    name: place.name,
    dt: toUnix(data.current.time),
    sys: {
      country: place.country_code?.toUpperCase() || "",
      sunrise: toUnix(data.daily.sunrise[0]),
      sunset: toUnix(data.daily.sunset[0]),
    },
    weather: [currentWeather],
    main: {
      temp: data.current.temperature_2m,
      feels_like: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
    },
    wind: {
      speed: data.current.wind_speed_10m,
    },
  };

  const list = data.daily.time.map((day, index) => {
    const mapped = mapWeather(data.daily.weather_code[index]);
    const noon = toUnix(`${day}T12:00`);
    return {
      dt: noon,
      weather: [mapped],
      main: {
        temp_min: data.daily.temperature_2m_min[index],
        temp_max: data.daily.temperature_2m_max[index],
      },
    };
  });

  return { current, forecast: { list } };
}
