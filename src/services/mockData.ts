export interface WeatherCondition {
  text: string;
  code: number; // 1000: Clear/Sunny, 1003: Cloudy/Partly Cloudy, 1009: Overcast, 1063: Patchy Rain, 1087: Thunderstorm, 1183: Light Rain, 1219: Moderate Snow
}

export interface AirQuality {
  aqi: number; // 1 (Good) - 5 (Very Poor)
  pm2_5: number;
  pm10: number;
  co: number;
  no2: number;
  o3: number;
  so2: number;
  label: string;
  color: string;
  recommendation: string;
}

export interface WeatherAlert {
  event: string;
  sender: string;
  severity: 'Moderate' | 'Severe' | 'Extreme';
  description: string;
  ends: string;
}

export interface HourlyForecast {
  time: string;
  temp_c: number;
  temp_f: number;
  condition: WeatherCondition;
  precip_prob: number;
  wind_kph: number;
  humidity: number;
}

export interface DailyForecast {
  date: string;
  day_name: string;
  max_temp_c: number;
  min_temp_c: number;
  max_temp_f: number;
  min_temp_f: number;
  condition: WeatherCondition;
  precip_prob: number;
  uv: number;
}

export interface CurrentWeather {
  temp_c: number;
  temp_f: number;
  feelslike_c: number;
  feelslike_f: number;
  condition: WeatherCondition;
  humidity: number;
  wind_kph: number;
  wind_dir: string;
  pressure_mb: number;
  visibility_km: number;
  uv: number;
  aqi: AirQuality;
  sunrise: string;
  sunset: string;
}

export interface WeatherData {
  location: {
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
    timezone: string;
    localtime: string;
  };
  current: CurrentWeather;
  hourly: HourlyForecast[];
  forecast: DailyForecast[];
  alerts: WeatherAlert[];
}

export interface CitySuggestion {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  timezone?: string;
}

export const CITIES_DATABASE: CitySuggestion[] = [
  { name: 'London', region: 'Greater London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278, timezone: 'Europe/London' },
  { name: 'New York', region: 'New York', country: 'United States', lat: 40.7128, lon: -74.0060, timezone: 'America/New_York' },
  { name: 'Tokyo', region: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, timezone: 'Asia/Tokyo' },
  { name: 'Dubai', region: 'Dubai', country: 'United Arab Emirates', lat: 25.2048, lon: 55.2708, timezone: 'Asia/Dubai' },
  { name: 'Paris', region: 'Ile-de-France', country: 'France', lat: 48.8566, lon: 2.3522, timezone: 'Europe/Paris' },
  { name: 'Sydney', region: 'New South Wales', country: 'Australia', lat: -33.8688, lon: 151.2093, timezone: 'Australia/Sydney' },
  { name: 'Singapore', region: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, timezone: 'Asia/Singapore' },
  { name: 'Zurich', region: 'Zurich', country: 'Switzerland', lat: 47.3769, lon: 8.5417, timezone: 'Europe/Zurich' },
  { name: 'Oslo', region: 'Oslo', country: 'Norway', lat: 59.9139, lon: 10.7522, timezone: 'Europe/Oslo' },
  { name: 'Reykjavik', region: 'Capital Region', country: 'Iceland', lat: 64.1466, lon: -21.9426, timezone: 'Atlantic/Reykjavik' },
  { name: 'Cairo', region: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357, timezone: 'Africa/Cairo' },
  { name: 'Sahara Desert', region: 'Adrar', country: 'Algeria', lat: 26.2439, lon: 4.3851, timezone: 'Africa/Algiers' },
  { name: 'Mumbai', region: 'Maharashtra', country: 'India', lat: 19.0760, lon: 72.8777, timezone: 'Asia/Kolkata' },
  { name: 'Rio de Janeiro', region: 'Rio de Janeiro', country: 'Brazil', lat: -22.9068, lon: -43.1729, timezone: 'America/Sao_Paulo' },
  { name: 'Cape Town', region: 'Western Cape', country: 'South Africa', lat: -33.9249, lon: 18.4241, timezone: 'Africa/Johannesburg' },
];

export function getAutocompleteSuggestions(query: string): CitySuggestion[] {
  if (!query) return [];
  const lowerQuery = query.toLowerCase();
  return CITIES_DATABASE.filter(
    (c) =>
      c.name.toLowerCase().startsWith(lowerQuery) ||
      c.country.toLowerCase().startsWith(lowerQuery)
  );
}

// Generate weather data dynamically based on the city name
export function generateWeatherData(
  cityName: string,
  coords?: { lat: number; lon: number },
  countryOverride?: string,
  regionOverride?: string,
  tempOverride?: number,
  conditionOverride?: WeatherCondition,
  timezoneOverride?: string
): WeatherData {
  const matchingCity = CITIES_DATABASE.find(
    (c) => c.name.toLowerCase() === cityName.toLowerCase()
  );

  const lat = coords?.lat ?? matchingCity?.lat ?? 40.7128;
  const lon = coords?.lon ?? matchingCity?.lon ?? -74.0060;
  const country = countryOverride ?? matchingCity?.country ?? 'United States';
  const region = regionOverride ?? matchingCity?.region ?? 'Local Region';
  const timezone = timezoneOverride ?? matchingCity?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Climate Profiles
  let baseTemp = tempOverride ?? 20; // Celsius
  let weatherText = conditionOverride?.text ?? 'Partly Cloudy';
  let weatherCode = conditionOverride?.code ?? 1003;
  let humidity = 65;
  let windSpeed = 15;
  let uv = 5;
  let aqiVal = 2; // Moderate
  let alerts: WeatherAlert[] = [];

  const lowerCity = cityName.toLowerCase();

  if (tempOverride !== undefined) {
    // Dynamically derive simulated parameters from the real weather state for cohesive styling
    const condTextLower = weatherText.toLowerCase();
    const isFreezing = baseTemp <= 2;
    humidity = condTextLower.includes('rain') || condTextLower.includes('drizzle') || condTextLower.includes('storm') ? 85 : isFreezing ? 80 : 55;
    windSpeed = condTextLower.includes('storm') ? 28 : 12;
    uv = baseTemp > 35 ? 10 : baseTemp > 25 ? 7 : baseTemp > 15 ? 4 : 2;
    aqiVal = baseTemp > 35 ? 3 : baseTemp > 25 ? 2 : 1;
    
    if (condTextLower.includes('storm') || condTextLower.includes('thunder')) {
      alerts = [
        {
          event: 'Severe Thunderstorm Advisory',
          sender: 'National Weather Watch',
          severity: 'Severe',
          description: 'A thunderstorm is passing through. Limit outdoor activity, stay indoors, and avoid open structures.',
          ends: 'Tonight, 10:00 PM',
        }
      ];
    } else if (baseTemp >= 38) {
      alerts = [
        {
          event: 'Extreme Heat Watch',
          sender: 'National Climate Bureau',
          severity: 'Extreme',
          description: 'High heat index values of up to 45°C. Stay hydrated and avoid strenuous activities during peak sun hours.',
          ends: 'Today, 7:00 PM',
        }
      ];
    }
  } else if (lowerCity.includes('london')) {
    baseTemp = 14;
    weatherText = 'Light Drizzle';
    weatherCode = 1183;
    humidity = 88;
    windSpeed = 22;
    uv = 3;
    aqiVal = 1; // Good
  } else if (lowerCity.includes('dubai') || lowerCity.includes('sahara')) {
    baseTemp = 42;
    weatherText = 'Clear and Sunny';
    weatherCode = 1000;
    humidity = 20;
    windSpeed = 10;
    uv = 11;
    aqiVal = 4; // Poor
    alerts = [
      {
        event: 'Extreme Heat Advisory',
        sender: 'National Meteorological Service',
        severity: 'Extreme',
        description: 'An extreme heat warning is in effect. Temperatures will reach up to 45°C. Avoid outdoor activity between 10 AM and 4 PM.',
        ends: 'Today, 8:00 PM',
      },
    ];
  } else if (
    lowerCity.includes('oslo') ||
    lowerCity.includes('reykjavik') ||
    lowerCity.includes('snow') ||
    lowerCity.includes('ice') ||
    lowerCity.includes('cold') ||
    lowerCity.includes('winter') ||
    lowerCity.includes('arctic') ||
    lowerCity.includes('antarctica')
  ) {
    baseTemp = -3;
    weatherText = 'Light Snow Showers';
    weatherCode = 1219;
    humidity = 82;
    windSpeed = 22;
    uv = 1;
    aqiVal = 1;
  } else if (lowerCity.includes('mumbai') || lowerCity.includes('rio')) {
    baseTemp = 31;
    weatherText = 'Thunderstorm warning';
    weatherCode = 1087;
    humidity = 90;
    windSpeed = 30;
    uv = 8;
    aqiVal = 3; // Unhealthy for Sensitive Groups
    alerts = [
      {
        event: 'Severe Thunderstorm Warning',
        sender: 'Regional Weather Center',
        severity: 'Severe',
        description: 'Severe convective storms are producing wind gusts up to 55 km/h, intense lightning, and torrential downpours. Flash flooding is highly probable in low-lying sectors.',
        ends: 'Tonight, 11:30 PM',
      },
    ];
  } else if (lowerCity.includes('tokyo') || lowerCity.includes('singapore')) {
    baseTemp = 26;
    weatherText = 'Patchy Rain Nearby';
    weatherCode = 1063;
    humidity = 80;
    windSpeed = 12;
    uv = 6;
    aqiVal = 2;
  } else {
    // Default dynamic profile based on name hashing for stable mock values
    const hash = cityName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    baseTemp = 10 + (hash % 25); // 10 to 35 C
    const conditionIndex = hash % 5;
    if (conditionIndex === 0) {
      weatherText = 'Clear & Sunny';
      weatherCode = 1000;
      humidity = 40;
      uv = 8;
    } else if (conditionIndex === 1) {
      weatherText = 'Partly Cloudy';
      weatherCode = 1003;
      humidity = 60;
      uv = 5;
    } else if (conditionIndex === 2) {
      weatherText = 'Overcast Sky';
      weatherCode = 1009;
      humidity = 75;
      uv = 3;
    } else if (conditionIndex === 3) {
      weatherText = 'Rainy Conditions';
      weatherCode = 1183;
      humidity = 85;
      windSpeed = 24;
      uv = 2;
    } else {
      weatherText = 'Heavy Thunderstorms';
      weatherCode = 1087;
      humidity = 90;
      windSpeed = 32;
      uv = 4;
      alerts = [
        {
          event: 'Flash Flood Watch',
          sender: 'National Weather Bureau',
          severity: 'Moderate',
          description: 'A flash flood watch is in effect due to persistent heavy rainfall. Drive with caution and avoid mountain passes.',
          ends: 'Tomorrow, 6:00 AM',
        },
      ];
    }
  }

  // Calculate AQI Pollutants
  const aqiLabels = ['Excellent', 'Good', 'Moderate', 'Poor', 'Very Poor'];
  const aqiColors = ['#10B981', '#84CC16', '#F59E0B', '#EF4444', '#7C3AED'];
  const recommendations = [
    'Air quality is excellent. Ideal for outdoor exercises and activities.',
    'Air quality is acceptable. No health risk for normal individuals.',
    'Sensitive groups may experience minor health impacts. Consider reducing intense outdoor exercises.',
    'Active children and adults, and people with respiratory disease, should avoid prolonged outdoor exertion.',
    'Everyone should avoid outdoor activities. High health hazard warning.'
  ];

  const pm2_5 = aqiVal * 12.5 + (lat % 5);
  const pm10 = aqiVal * 22.1 + (lon % 7);
  const co = 200 * aqiVal + (lat % 20);
  const no2 = 12 * aqiVal + (lon % 12);
  const o3 = 30 * aqiVal + 5;
  const so2 = 4 * aqiVal;

  const aqi: AirQuality = {
    aqi: aqiVal,
    pm2_5: Math.round(pm2_5 * 10) / 10,
    pm10: Math.round(pm10 * 10) / 10,
    co: Math.round(co),
    no2: Math.round(no2),
    o3: Math.round(o3),
    so2: Math.round(so2),
    label: aqiLabels[aqiVal - 1],
    color: aqiColors[aqiVal - 1],
    recommendation: recommendations[aqiVal - 1]
  };

  // Generate sunrise and sunset times based on location latitude
  const sunriseHour = 5 + Math.floor((Math.abs(lat) % 3));
  const sunsetHour = 18 + Math.floor((Math.abs(lat) % 4));
  const formatTime = (hour: number, minute: number) => {
    const isPm = hour >= 12;
    const h = hour % 12 === 0 ? 12 : hour % 12;
    const m = minute.toString().padStart(2, '0');
    return `${h.toString().padStart(2, '0')}:${m} ${isPm ? 'PM' : 'AM'}`;
  };

  const sunrise = formatTime(sunriseHour, Math.floor(Math.abs(lon) % 60));
  const sunset = formatTime(sunsetHour, Math.floor(Math.abs(lat) % 60));

  // Generate 7-day forecast
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayIndex = new Date().getDay();

  const forecast: DailyForecast[] = Array.from({ length: 7 }).map((_, i) => {
    const forecastDate = new Date();
    forecastDate.setDate(forecastDate.getDate() + i);
    const dayName = weekdays[(todayIndex + i) % 7];
    const dateStr = forecastDate.toISOString().split('T')[0];

    // Create variance around base temperature
    const tempVariance = Math.sin(i * 0.8) * 4;
    const max_c = Math.round(baseTemp + tempVariance + 3);
    const min_c = Math.round(baseTemp + tempVariance - 4);

    let dayText = weatherText;
    let dayCode = weatherCode;
    let pProb = 0;

    if (i > 0) {
      // Rotate weather for variety in daily forecast
      const cycle = (weatherCode + i) % 4;
      if (cycle === 0) {
        dayText = 'Clear and Sunny';
        dayCode = 1000;
        pProb = 5;
      } else if (cycle === 1) {
        dayText = 'Partly Cloudy';
        dayCode = 1003;
        pProb = 20;
      } else if (cycle === 2) {
        dayText = 'Overcast';
        dayCode = 1009;
        pProb = 40;
      } else {
        dayText = 'Light Showers';
        dayCode = 1183;
        pProb = 75;
      }
    } else {
      pProb = weatherCode === 1087 ? 95 : weatherCode === 1183 ? 80 : weatherCode === 1219 ? 70 : 10;
    }

    return {
      date: dateStr,
      day_name: i === 0 ? 'Today' : dayName,
      max_temp_c: max_c,
      min_temp_c: min_c,
      max_temp_f: Math.round((max_c * 9) / 5 + 32),
      min_temp_f: Math.round((min_c * 9) / 5 + 32),
      condition: {
        text: dayText,
        code: dayCode,
      },
      precip_prob: pProb,
      uv: Math.max(1, Math.min(11, Math.round(uv + Math.sin(i) * 2))),
    };
  });

  // Generate 24 hourly forecast points
  const currentHour = new Date().getHours();
  const hourly: HourlyForecast[] = Array.from({ length: 24 }).map((_, i) => {
    const targetHour = (currentHour + i) % 24;
    const isAm = targetHour < 12;
    const displayHour = targetHour % 12 === 0 ? 12 : targetHour % 12;
    const amPm = isAm ? 'AM' : 'PM';
    const timeLabel = `${displayHour} ${amPm}`;

    // Temperature changes based on solar position (highest around 2 PM - 14:00)
    const timeFactor = Math.sin((targetHour - 6) * (Math.PI / 12)); // peak at 14:00
    const hourlyTempC = Math.round(baseTemp + timeFactor * 5);
    const precipChance = Math.max(0, Math.min(100, Math.round((weatherCode === 1183 || weatherCode === 1087 ? 60 : 15) + (timeFactor < 0 ? 20 : 0))));

    let hourText = weatherText;
    let hourCode = weatherCode;

    // Night condition adjustments
    const isNight = targetHour < sunriseHour || targetHour > sunsetHour;
    if (isNight && weatherCode === 1000) {
      hourText = 'Clear';
      hourCode = 1000; // night version will render stars
    }

    return {
      time: timeLabel,
      temp_c: hourlyTempC,
      temp_f: Math.round((hourlyTempC * 9) / 5 + 32),
      condition: {
        text: hourText,
        code: hourCode,
      },
      precip_prob: precipChance,
      wind_kph: Math.max(5, Math.round(windSpeed + Math.cos(i * 0.5) * 5)),
      humidity: Math.max(10, Math.min(100, Math.round(humidity - timeFactor * 15))),
    };
  });

  return {
    location: {
      name: cityName,
      region,
      country,
      lat,
      lon,
      timezone,
      localtime: (() => {
        try {
          const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });
          const parts = formatter.formatToParts(new Date());
          const year = parts.find(p => p.type === 'year')?.value;
          const month = parts.find(p => p.type === 'month')?.value;
          const day = parts.find(p => p.type === 'day')?.value;
          const hour = parts.find(p => p.type === 'hour')?.value;
          const minute = parts.find(p => p.type === 'minute')?.value;
          return `${year}-${month}-${day} ${hour}:${minute}`;
        } catch {
          return new Date().toISOString().replace('T', ' ').substring(0, 16);
        }
      })(),
    },
    current: {
      temp_c: Math.round(baseTemp),
      temp_f: Math.round((baseTemp * 9) / 5 + 32),
      feelslike_c: Math.round(baseTemp + (weatherCode === 1087 || weatherCode === 1183 ? -2 : 1)),
      feelslike_f: Math.round(((baseTemp + (weatherCode === 1087 || weatherCode === 1183 ? -2 : 1)) * 9) / 5 + 32),
      condition: {
        text: weatherText,
        code: weatherCode,
      },
      humidity,
      wind_kph: windSpeed,
      wind_dir: lon > 0 ? 'ENE' : 'WNW',
      pressure_mb: 1013 - Math.round(lat / 10),
      visibility_km: weatherCode === 1087 || weatherCode === 1219 ? 4 : weatherCode === 1183 ? 8 : 10,
      uv,
      aqi,
      sunrise,
      sunset,
    },
    hourly,
    forecast,
    alerts,
  };
}
