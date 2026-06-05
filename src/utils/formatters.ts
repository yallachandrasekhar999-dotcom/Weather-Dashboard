import type { TemperatureUnit } from '../context/WeatherContext';

export function formatTemp(tempC: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    const tempF = Math.round((tempC * 9) / 5 + 32);
    return `${tempF}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function formatWind(speedKph: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    const speedMph = Math.round(speedKph * 0.621371);
    return `${speedMph} mph`;
  }
  return `${Math.round(speedKph)} km/h`;
}

export function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function formatTime(timeStr: string): string {
  // e.g. "2026-06-05 09:30" -> "9:30 AM"
  try {
    const date = new Date(timeStr.replace(' ', 'T'));
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return timeStr;
  }
}

export function getHumidityDescription(humidity: number): string {
  if (humidity < 30) return 'Dry (Comfortable)';
  if (humidity >= 30 && humidity <= 60) return 'Optimal (Healthy)';
  if (humidity > 60 && humidity <= 80) return 'Humid (Sticky)';
  return 'Highly Humid (Uncomfortable)';
}

export type WeatherTheme = 'sunny' | 'partly_cloudy' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'fog';

export function getWeatherTheme(conditionText?: string, tempC?: number): WeatherTheme {
  if (!conditionText) return 'sunny';
  const text = conditionText.toLowerCase();
  
  if (text.includes('thunder') || text.includes('storm')) {
    return 'storm';
  }
  
  // Decide if the temperature is freezing (typically 2°C / 35.6°F or below)
  const isFreezing = tempC !== undefined && tempC <= 2;
  
  if (text.includes('snow') || text.includes('blizzard') || text.includes('sleet') || text.includes('hail') || text.includes('ice') || text.includes('freeze')) {
    return isFreezing ? 'snow' : 'rain'; // Fallback to rain if it's too warm for snow
  }
  if (text.includes('rain') || text.includes('drizzle') || text.includes('shower') || text.includes('precip')) {
    return isFreezing ? 'snow' : 'rain'; // Show snow instead of rain if freezing
  }
  if (text.includes('mist') || text.includes('fog') || text.includes('haze') || text.includes('smoke') || text.includes('dust')) {
    return 'fog';
  }
  if (text.includes('partly') || text.includes('scattered')) {
    return 'partly_cloudy';
  }
  if (text.includes('cloud') || text.includes('overcast')) {
    return 'cloudy';
  }
  if (text.includes('clear') || text.includes('sunny') || text.includes('fair')) {
    return 'sunny';
  }
  return 'sunny';
}
