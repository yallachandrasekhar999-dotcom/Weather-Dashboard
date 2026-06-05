import axios from 'axios';
import { generateWeatherData, getAutocompleteSuggestions } from './mockData';
import type { WeatherData, CitySuggestion } from './mockData';

const WEATHER_API_BASE = 'https://api.weatherapi.com/v1';

// Open-Meteo & Nominatim Endpoints
const OPEN_METEO_GEO_BASE = 'https://geocoding-api.open-meteo.com/v1';
const OPEN_METEO_FORECAST_BASE = 'https://api.open-meteo.com/v1';
const OPEN_METEO_AQI_BASE = 'https://air-quality-api.open-meteo.com/v1';
const NOMINATIM_SEARCH_BASE = 'https://nominatim.openstreetmap.org';

interface GeocodeResult {
  lat: number;
  lon: number;
  name: string;
  country: string;
  region: string;
}

async function geocodeKeyless(query: string): Promise<GeocodeResult | null> {
  // Try Open-Meteo Geocoder
  try {
    const geoUrl = `${OPEN_METEO_GEO_BASE}/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
    const geoResponse = await axios.get(geoUrl);
    const firstResult = geoResponse.data.results?.[0];
    if (firstResult) {
      return {
        lat: firstResult.latitude,
        lon: firstResult.longitude,
        name: firstResult.name,
        country: firstResult.country || 'Global',
        region: firstResult.admin1 || '',
      };
    }
  } catch (e) {
    console.warn('Open-Meteo geocoding check failed:', e);
  }

  // Try Nominatim Geocoder
  try {
    const nomUrl = `${NOMINATIM_SEARCH_BASE}/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=1`;
    const nomResponse = await axios.get(nomUrl, {
      headers: { 'User-Agent': 'AuraWeatherDashboard/1.0' },
    });
    const nomResult = nomResponse.data?.[0];

    if (nomResult) {
      const addr = nomResult.address || {};
      const name = addr.city || addr.town || addr.village || addr.state || nomResult.name || query;
      const country = addr.country || 'Global';
      const region = addr.state || addr.county || '';
      return {
        lat: parseFloat(nomResult.lat),
        lon: parseFloat(nomResult.lon),
        name,
        country,
        region,
      };
    }
  } catch (e) {
    console.warn('Nominatim fallback geocoding failed:', e);
  }

  return null;
}

async function fetchKeylessSuggestions(query: string): Promise<CitySuggestion[]> {
  let list: CitySuggestion[] = [];
  try {
    const geoUrl = `${OPEN_METEO_GEO_BASE}/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
    const response = await axios.get(geoUrl);
    const results = response.data.results || [];
    list = results.map((item: any) => ({
      name: item.name,
      region: item.admin1 || item.admin2 || '',
      country: item.country || '',
      lat: item.latitude,
      lon: item.longitude,
    }));
  } catch (err) {
    console.warn('Open-Meteo geocoding suggestions failed:', err);
  }

  try {
    const nomUrl = `${NOMINATIM_SEARCH_BASE}/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5`;
    const nomResponse = await axios.get(nomUrl, {
      headers: { 'User-Agent': 'AuraWeatherDashboard/1.0' },
    });
    const nomResults = nomResponse.data || [];

    const nomList: CitySuggestion[] = nomResults.map((item: any) => {
      const addr = item.address || {};
      const name = addr.city || addr.town || addr.village || addr.state || item.name || '';
      const region = addr.state || addr.county || '';
      const country = addr.country || '';
      return {
        name,
        region: region === name ? '' : region,
        country,
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon),
      };
    }).filter((item: any) => item.name);

    return [...list, ...nomList];
  } catch (err) {
    console.warn('Nominatim geocoding suggestions failed:', err);
    return list;
  }
}

export async function fetchWeather(
  query: string,
  mode: 'mock' | 'live',
  apiKey?: string,
  coords?: { lat: number; lon: number }
): Promise<WeatherData> {
  // 1. Strict Mock Mode routing: resolve location details via geocoding for realistic global coordinates
  if (mode === 'mock') {
    await new Promise((resolve) => setTimeout(resolve, 600)); // smooth visual skeleton delay
    
    // Check if it is a predefined static mock city
    const staticSuggestions = getAutocompleteSuggestions(query);
    const matchingStatic = staticSuggestions.find(
      (c) => c.name.toLowerCase() === query.toLowerCase()
    );

    let resolvedCoords = coords;
    let resolvedName = query;
    let resolvedCountry = 'Global';
    let resolvedRegion = '';

    if (matchingStatic) {
      resolvedCoords = resolvedCoords || { lat: matchingStatic.lat, lon: matchingStatic.lon };
      resolvedName = matchingStatic.name;
      resolvedCountry = matchingStatic.country;
      resolvedRegion = matchingStatic.region;
    } else if (!resolvedCoords) {
      // Coords are missing (direct search submit), try geocoding
      try {
        const geoResult = await geocodeKeyless(query);
        if (geoResult) {
          resolvedCoords = { lat: geoResult.lat, lon: geoResult.lon };
          resolvedName = geoResult.name;
          resolvedCountry = geoResult.country;
          resolvedRegion = geoResult.region;
        }
      } catch (e) {
        console.warn('Geocoding fallback failed in mock mode:', e);
      }
    } else {
      // Coords are provided (from dropdown select), look up country/region via Nominatim reverse lookup
      try {
        const nomUrl = `${NOMINATIM_SEARCH_BASE}/reverse?lat=${resolvedCoords.lat}&lon=${resolvedCoords.lon}&format=json&addressdetails=1`;
        const nomResponse = await axios.get(nomUrl, {
          headers: { 'User-Agent': 'AuraWeatherDashboard/1.0' },
        });
        const addr = nomResponse.data?.address || {};
        resolvedCountry = addr.country || 'Global';
        resolvedRegion = addr.state || addr.county || '';
      } catch (e) {
        console.warn('Reverse geocoding mock fallback failed:', e);
      }
    }
    // Now, fetch the actual real-time temperature, condition, and timezone from Open-Meteo in the background
    let realTempC: number | undefined = undefined;
    let realCondition: { text: string; code: number } | undefined = undefined;
    let realTimezone: string | undefined = undefined;

    if (resolvedCoords) {
      try {
        const forecastUrl = `${OPEN_METEO_FORECAST_BASE}/forecast`;
        const response = await axios.get(forecastUrl, {
          params: {
            latitude: resolvedCoords.lat,
            longitude: resolvedCoords.lon,
            current: 'temperature_2m,weather_code',
            timezone: 'auto',
          }
        });
        const currentData = response.data.current;
        if (currentData) {
          realTempC = currentData.temperature_2m;
          realCondition = mapWmoCode(currentData.weather_code);
        }
        if (response.data.timezone) {
          realTimezone = response.data.timezone;
        }
      } catch (e) {
        console.warn('Failed to fetch background real-time temperature for mock mode:', e);
      }
    }

    return generateWeatherData(
      resolvedName,
      resolvedCoords,
      resolvedCountry,
      resolvedRegion,
      realTempC,
      realCondition,
      realTimezone
    );
  }

  // 2. Live Mode with API Key (WeatherAPI)
  if (mode === 'live' && apiKey) {
    const searchParam = coords ? `${coords.lat},${coords.lon}` : query;
    try {
      const response = await axios.get(`${WEATHER_API_BASE}/forecast.json`, {
        params: {
          key: apiKey,
          q: searchParam,
          days: 7,
          aqi: 'yes',
          alerts: 'yes',
        },
      });
      return mapApiResponseToWeatherData(response.data);
    } catch (error: any) {
      console.error('Error fetching live WeatherAPI data:', error);
      const msg = error.response?.data?.error?.message || 'Failed to fetch live weather data. Please check your API key.';
      throw new Error(msg);
    }
  }

  // 3. Live Mode without key: Keyless Live Mode (Open-Meteo + Nominatim Geocoding)
  try {
    let lat = coords?.lat;
    let lon = coords?.lon;
    let cityName = query;
    let country = 'Global';
    let region = '';

    if (lat === undefined || lon === undefined) {
      const geoResult = await geocodeKeyless(query);
      if (geoResult) {
        lat = geoResult.lat;
        lon = geoResult.lon;
        cityName = geoResult.name;
        country = geoResult.country;
        region = geoResult.region;
      } else {
        return generateWeatherData(query, coords);
      }
    } else {
      const matchingMock = getAutocompleteSuggestions(query)[0];
      country = matchingMock?.country || 'Global';
      region = matchingMock?.region || '';
    }

    return await fetchOpenMeteoWeather(lat!, lon!, cityName, country, region);
  } catch (error) {
    console.error('Data loading error. Falling back to mock generator:', error);
    return generateWeatherData(query, coords);
  }
}

export async function fetchAutocomplete(
  query: string,
  mode: 'mock' | 'live',
  apiKey?: string
): Promise<CitySuggestion[]> {
  if (!query || query.length < 2) return [];

  // 1. Mock Mode autocomplete: return matching static cities merged with keyless geocoder suggestions
  if (mode === 'mock') {
    const staticSuggestions = getAutocompleteSuggestions(query);
    try {
      const liveGeocoded = await fetchKeylessSuggestions(query);
      const merged = [...staticSuggestions, ...liveGeocoded];
      return deduplicateSuggestions(merged).slice(0, 8);
    } catch (e) {
      return staticSuggestions;
    }
  }

  // 2. Live Mode with API Key (WeatherAPI)
  if (mode === 'live' && apiKey) {
    try {
      const response = await axios.get(`${WEATHER_API_BASE}/search.json`, {
        params: {
          key: apiKey,
          q: query,
        },
      });

      const mapped = response.data.map((item: any) => ({
        name: item.name,
        region: item.region,
        country: item.country,
        lat: item.lat,
        lon: item.lon,
      }));

      return deduplicateSuggestions(mapped).slice(0, 8);
    } catch (error) {
      console.error('Error fetching WeatherAPI autocomplete:', error);
      return getAutocompleteSuggestions(query);
    }
  }

  // 3. Keyless Live Mode: Open-Meteo Geocoding with Nominatim Fallback
  try {
    const liveGeocoded = await fetchKeylessSuggestions(query);
    return deduplicateSuggestions(liveGeocoded).slice(0, 8);
  } catch (error) {
    console.error('All autocomplete fetch attempts failed. Fallback to local:', error);
    return getAutocompleteSuggestions(query);
  }
}

function deduplicateSuggestions(list: CitySuggestion[]): CitySuggestion[] {
  const seenNames = new Set<string>();
  const result: CitySuggestion[] = [];

  for (const item of list) {
    const name = item.name.trim();
    const region = item.region.trim();
    const country = item.country.trim();

    const key = `${name}|${region}|${country}`.toLowerCase().replace(/\s+/g, '');

    const isCoordinateDuplicate = result.some(
      (r) => Math.abs(r.lat - item.lat) < 0.1 && Math.abs(r.lon - item.lon) < 0.1
    );

    const isTextDuplicate = seenNames.has(key);

    if (!isCoordinateDuplicate && !isTextDuplicate) {
      seenNames.add(key);
      result.push({
        name,
        region,
        country,
        lat: item.lat,
        lon: item.lon,
      });
    }
  }

  return result;
}

// Open-Meteo weather and air quality fetching and mapping
async function fetchOpenMeteoWeather(
  lat: number,
  lon: number,
  cityName: string,
  country: string,
  region: string
): Promise<WeatherData> {
  const forecastUrl = `${OPEN_METEO_FORECAST_BASE}/forecast`;
  const forecastParams = {
    latitude: lat,
    longitude: lon,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,uv_index',
    hourly: 'temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset',
    timezone: 'auto',
  };

  const aqiUrl = `${OPEN_METEO_AQI_BASE}/air-quality`;
  const aqiParams = {
    latitude: lat,
    longitude: lon,
    current: 'pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi',
  };

  const [weatherResponse, aqiResponse] = await Promise.all([
    axios.get(forecastUrl, { params: forecastParams }),
    axios.get(aqiUrl, { params: aqiParams }).catch(() => null),
  ]);

  const wData = weatherResponse.data;
  const aData = aqiResponse?.data;

  const mappedCondition = mapWmoCode(wData.current.weather_code);

  const usAqi = aData?.current?.us_aqi || 30;
  let aqiVal = 1;
  if (usAqi <= 50) aqiVal = 1;
  else if (usAqi <= 100) aqiVal = 2;
  else if (usAqi <= 150) aqiVal = 3;
  else if (usAqi <= 200) aqiVal = 4;
  else aqiVal = 5;

  const aqiLabels = ['Excellent', 'Good', 'Moderate', 'Poor', 'Very Poor'];
  const aqiColors = ['#10B981', '#84CC16', '#F59E0B', '#EF4444', '#7C3AED'];
  const recommendations = [
    'Air quality is excellent. Ideal for outdoor exercises and activities.',
    'Air quality is acceptable. No health risk for normal individuals.',
    'Sensitive groups may experience minor health impacts. Consider reducing intense outdoor exercises.',
    'Active children and adults, and people with respiratory disease, should avoid prolonged outdoor exertion.',
    'Everyone should avoid outdoor activities. High health hazard warning.'
  ];

  const mappedAqi = {
    aqi: aqiVal,
    pm2_5: Math.round((aData?.current?.pm2_5 || 8.5) * 10) / 10,
    pm10: Math.round((aData?.current?.pm10 || 12.0) * 10) / 10,
    co: Math.round(aData?.current?.carbon_monoxide || 240),
    no2: Math.round(aData?.current?.nitrogen_dioxide || 8.2),
    o3: Math.round(aData?.current?.ozone || 42),
    so2: Math.round(aData?.current?.sulphur_dioxide || 2.4),
    label: aqiLabels[aqiVal - 1],
    color: aqiColors[aqiVal - 1],
    recommendation: recommendations[aqiVal - 1],
  };

  const formatOpenMeteoTime = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      let h = date.getHours();
      const m = date.getMinutes().toString().padStart(2, '0');
      const isPm = h >= 12;
      h = h % 12 === 0 ? 12 : h % 12;
      return `${h.toString().padStart(2, '0')}:${m} ${isPm ? 'PM' : 'AM'}`;
    } catch {
      return '06:00 AM';
    }
  };

  const sunrise = formatOpenMeteoTime(wData.daily.sunrise?.[0]);
  const sunset = formatOpenMeteoTime(wData.daily.sunset?.[0]);

  const getWindDirectionStr = (deg: number) => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(((deg %= 360) < 0 ? deg + 360 : deg) / 22.5) % 16;
    return directions[index];
  };

  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayIndex = new Date().getDay();

  const forecast = wData.daily.time.map((dateStr: string, idx: number) => {
    const dayCond = mapWmoCode(wData.daily.weather_code[idx]);
    const max_c = Math.round(wData.daily.temperature_2m_max[idx]);
    const min_c = Math.round(wData.daily.temperature_2m_min[idx]);
    const dayName = weekdays[(todayIndex + idx) % 7];

    return {
      date: dateStr,
      day_name: idx === 0 ? 'Today' : dayName,
      max_temp_c: max_c,
      min_temp_c: min_c,
      max_temp_f: Math.round((max_c * 9) / 5 + 32),
      min_temp_f: Math.round((min_c * 9) / 5 + 32),
      condition: dayCond,
      precip_prob: Math.round(wData.hourly.precipitation_probability.slice(idx * 24, (idx + 1) * 24).reduce((acc: number, val: number) => Math.max(acc, val), 0)),
      uv: Math.round(wData.daily.uv_index_max[idx] || 3),
    };
  });

  const currentHour = new Date(wData.current.time).getHours();
  const hourly = Array.from({ length: 24 }).map((_, i) => {
    const targetIdx = currentHour + i;
    const targetIso = wData.hourly.time[targetIdx];
    const targetHourVal = new Date(targetIso).getHours();
    const isAm = targetHourVal < 12;
    const displayHour = targetHourVal % 12 === 0 ? 12 : targetHourVal % 12;
    const timeLabel = `${displayHour} ${isAm ? 'AM' : 'PM'}`;
    const hTemp = Math.round(wData.hourly.temperature_2m[targetIdx]);

    return {
      time: timeLabel,
      temp_c: hTemp,
      temp_f: Math.round((hTemp * 9) / 5 + 32),
      condition: mapWmoCode(wData.hourly.weather_code[targetIdx]),
      precip_prob: Math.round(wData.hourly.precipitation_probability[targetIdx] || 0),
      wind_kph: Math.round(wData.hourly.wind_speed_10m[targetIdx] || 0),
      humidity: Math.round(wData.hourly.relative_humidity_2m[targetIdx] || 60),
    };
  });

  const alerts = [];
  if (wData.current.temperature_2m > 38) {
    alerts.push({
      event: 'Extreme Heat Advisory',
      sender: 'Global Met Agency',
      severity: 'Extreme' as const,
      description: `Temperature is extremely high (${wData.current.temperature_2m.toFixed(1)}°C). Prolonged sun exposure should be avoided. Stay hydrated.`,
      ends: 'Today, 7:00 PM',
    });
  } else if (wData.current.temperature_2m < -5) {
    alerts.push({
      event: 'Severe Freeze Advisory',
      sender: 'Global Met Agency',
      severity: 'Severe' as const,
      description: `Extreme freezing weather is present (${wData.current.temperature_2m.toFixed(1)}°C). Protect water pipes and limit outdoor exposure.`,
      ends: 'Tomorrow, 9:00 AM',
    });
  }
  
  if (wData.current.weather_code === 95 || wData.current.weather_code === 96 || wData.current.weather_code === 99) {
    alerts.push({
      event: 'Thunderstorm Watch',
      sender: 'National Severe Convective Center',
      severity: 'Severe' as const,
      description: 'Severe electrical storm is passing. High winds, dangerous lightning strikes, and localized downpours are highly probable.',
      ends: 'Tonight, 11:00 PM',
    });
  }

  return {
    location: {
      name: cityName,
      region,
      country,
      lat,
      lon,
      timezone: wData.timezone,
      localtime: wData.current.time.replace('T', ' '),
    },
    current: {
      temp_c: Math.round(wData.current.temperature_2m),
      temp_f: Math.round(wData.current.temperature_2m * 1.8 + 32),
      feelslike_c: Math.round(wData.current.apparent_temperature),
      feelslike_f: Math.round(wData.current.apparent_temperature * 1.8 + 32),
      condition: mappedCondition,
      humidity: wData.current.relative_humidity_2m,
      wind_kph: Math.round(wData.current.wind_speed_10m),
      wind_dir: getWindDirectionStr(wData.current.wind_direction_10m),
      pressure_mb: Math.round(wData.current.pressure_msl),
      visibility_km: wData.current.weather_code >= 70 ? 5 : 10,
      uv: Math.round(wData.current.uv_index || 3),
      aqi: mappedAqi,
      sunrise,
      sunset,
    },
    hourly,
    forecast,
    alerts,
  };
}

function mapWmoCode(wmoCode: number): { text: string; code: number } {
  switch (wmoCode) {
    case 0:
      return { text: 'Clear Sky', code: 1000 };
    case 1:
    case 2:
      return { text: 'Partly Cloudy', code: 1003 };
    case 3:
      return { text: 'Overcast Sky', code: 1009 };
    case 45:
    case 48:
      return { text: 'Dense Fog', code: 1030 };
    case 51:
    case 53:
    case 55:
      return { text: 'Light Drizzle', code: 1063 };
    case 56:
    case 57:
    case 66:
    case 67:
      return { text: 'Freezing Drizzle', code: 1219 };
    case 61:
    case 80:
      return { text: 'Light Rain Showers', code: 1183 };
    case 63:
    case 81:
      return { text: 'Moderate Rain', code: 1183 };
    case 65:
    case 82:
      return { text: 'Heavy Rain Showers', code: 1183 };
    case 71:
    case 73:
    case 85:
      return { text: 'Light Snow', code: 1219 };
    case 75:
    case 86:
      return { text: 'Heavy Snowfall', code: 1219 };
    case 77:
      return { text: 'Snow Grains', code: 1219 };
    case 95:
      return { text: 'Thunderstorms', code: 1087 };
    case 96:
    case 99:
      return { text: 'Severe Thunderstorms', code: 1087 };
    default:
      return { text: 'Partly Cloudy', code: 1003 };
  }
}

function mapApiResponseToWeatherData(data: any): WeatherData {
  const epaIndex = data.current.air_quality?.['us-epa-index'] || 1;
  const aqiVal = Math.min(5, Math.max(1, epaIndex));
  
  const aqiLabels = ['Excellent', 'Good', 'Moderate', 'Poor', 'Very Poor'];
  const aqiColors = ['#10B981', '#84CC16', '#F59E0B', '#EF4444', '#7C3AED'];
  const recommendations = [
    'Air quality is excellent. Ideal for outdoor exercises and activities.',
    'Air quality is acceptable. No health risk for normal individuals.',
    'Sensitive groups may experience minor health impacts. Consider reducing intense outdoor exercises.',
    'Active children and adults, and people with respiratory disease, should avoid prolonged outdoor exertion.',
    'Everyone should avoid outdoor activities. High health hazard warning.'
  ];

  const mappedAqi = {
    aqi: aqiVal,
    pm2_5: Math.round((data.current.air_quality?.pm2_5 || 0) * 10) / 10,
    pm10: Math.round((data.current.air_quality?.pm10 || 0) * 10) / 10,
    co: Math.round(data.current.air_quality?.co || 0),
    no2: Math.round(data.current.air_quality?.no2 || 0),
    o3: Math.round(data.current.air_quality?.o3 || 0),
    so2: Math.round(data.current.air_quality?.so2 || 0),
    label: aqiLabels[aqiVal - 1],
    color: aqiColors[aqiVal - 1],
    recommendation: recommendations[aqiVal - 1],
  };

  const todayForecast = data.forecast?.forecastday?.[0];
  const sunrise = todayForecast?.astro?.sunrise || '06:00 AM';
  const sunset = todayForecast?.astro?.sunset || '06:00 PM';

  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const forecast = (data.forecast?.forecastday || []).map((dayItem: any) => {
    const fDate = new Date(dayItem.date + 'T00:00:00');
    const dayName = weekdays[fDate.getDay()];
    
    return {
      date: dayItem.date,
      day_name: dayName,
      max_temp_c: Math.round(dayItem.day.maxtemp_c),
      min_temp_c: Math.round(dayItem.day.mintemp_c),
      max_temp_f: Math.round(dayItem.day.maxtemp_f),
      min_temp_f: Math.round(dayItem.day.mintemp_f),
      condition: {
        text: dayItem.day.condition.text,
        code: dayItem.day.condition.code,
      },
      precip_prob: dayItem.day.daily_chance_of_rain || dayItem.day.daily_chance_of_snow || 0,
      uv: Math.round(dayItem.day.uv || 0),
    };
  });

  const allHours = (data.forecast?.forecastday || []).flatMap((d: any) => d.hour || []);
  const currentLocalTime = new Date(data.location.localtime.replace(' ', 'T'));
  const currentHourTimestamp = new Date(currentLocalTime.getFullYear(), currentLocalTime.getMonth(), currentLocalTime.getDate(), currentLocalTime.getHours()).getTime();
  
  const hourly = allHours
    .filter((h: any) => {
      const hTime = new Date(h.time.replace(' ', 'T')).getTime();
      return hTime >= currentHourTimestamp;
    })
    .slice(0, 24)
    .map((h: any) => {
      const hDate = new Date(h.time.replace(' ', 'T'));
      const hourVal = hDate.getHours();
      const isAm = hourVal < 12;
      const displayHour = hourVal % 12 === 0 ? 12 : hourVal % 12;
      const timeLabel = `${displayHour} ${isAm ? 'AM' : 'PM'}`;

      return {
        time: timeLabel,
        temp_c: Math.round(h.temp_c),
        temp_f: Math.round(h.temp_f),
        condition: {
          text: h.condition.text,
          code: h.condition.code,
        },
        precip_prob: h.chance_of_rain || h.chance_of_snow || 0,
        wind_kph: Math.round(h.wind_kph),
        humidity: h.humidity,
      };
    });

  const alerts = (data.alerts?.alert || []).map((alt: any) => ({
    event: alt.event || 'Weather Alert',
    sender: alt.sender || 'Meteorological Office',
    severity: alt.severity?.toLowerCase().includes('extreme') 
      ? 'Extreme' 
      : alt.severity?.toLowerCase().includes('severe') 
        ? 'Severe' 
        : 'Moderate',
    description: alt.desc || alt.headline || '',
    ends: alt.ends || 'N/A',
  }));

  return {
    location: {
      name: data.location.name,
      region: data.location.region,
      country: data.location.country,
      lat: data.location.lat,
      lon: data.location.lon,
      timezone: data.location.tz_id,
      localtime: data.location.localtime,
    },
    current: {
      temp_c: Math.round(data.current.temp_c),
      temp_f: Math.round(data.current.temp_f),
      feelslike_c: Math.round(data.current.feelslike_c),
      feelslike_f: Math.round(data.current.feelslike_f),
      condition: {
        text: data.current.condition.text,
        code: data.current.condition.code,
      },
      humidity: data.current.humidity,
      wind_kph: Math.round(data.current.wind_kph),
      wind_dir: data.current.wind_dir,
      pressure_mb: Math.round(data.current.pressure_mb),
      visibility_km: Math.round(data.current.vis_km),
      uv: Math.round(data.current.uv),
      aqi: mappedAqi,
      sunrise,
      sunset,
    },
    hourly: hourly.length > 0 ? hourly : Array.from({ length: 24 }).map((_, i) => ({
      time: `${(i % 12) || 12} ${i < 12 ? 'AM' : 'PM'}`,
      temp_c: Math.round(data.current.temp_c),
      temp_f: Math.round(data.current.temp_f),
      condition: data.current.condition,
      precip_prob: 0,
      wind_kph: Math.round(data.current.wind_kph),
      humidity: data.current.humidity,
    })),
    forecast,
    alerts,
  };
}
