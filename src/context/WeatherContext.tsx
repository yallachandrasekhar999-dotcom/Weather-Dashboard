import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { WeatherData } from '../services/mockData';
import { fetchWeather } from '../services/weatherService';

export type TemperatureUnit = 'C' | 'F';
export type ThemeMode = 'light' | 'dark';
export type ApiMode = 'mock' | 'live';

interface WeatherContextType {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  unit: TemperatureUnit;
  theme: ThemeMode;
  apiMode: ApiMode;
  apiKey: string;
  recentSearches: string[];
  geoLoading: boolean;
  setUnit: (unit: TemperatureUnit) => void;
  setTheme: (theme: ThemeMode) => void;
  setApiMode: (mode: ApiMode) => void;
  setApiKey: (key: string) => void;
  searchCity: (city: string) => Promise<void>;
  searchLocationByCoords: (lat: number, lon: number, cityName: string) => Promise<void>;
  clearHistory: () => void;
  useCurrentLocation: () => void;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export const WeatherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState<boolean>(false);

  // Persisted state
  const [unit, setUnitState] = useState<TemperatureUnit>(() => {
    return (localStorage.getItem('weather_unit') as TemperatureUnit) || 'C';
  });
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('weather_theme') as ThemeMode) || 'dark';
  });
  const [apiMode, setApiModeState] = useState<ApiMode>(() => {
    return (localStorage.getItem('weather_api_mode') as ApiMode) || 'mock';
  });
  const [apiKey, setApiKeyState] = useState<string>(() => {
    return localStorage.getItem('weather_api_key') || '';
  });
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('weather_recent_searches');
      return saved ? JSON.parse(saved) : ['New York', 'London', 'Dubai'];
    } catch {
      return ['New York', 'London', 'Dubai'];
    }
  });

  const [activeQuery, setActiveQuery] = useState<{
    city: string;
    coords?: { lat: number; lon: number };
  }>(() => {
    return { city: 'New York' };
  });

  // Sync state modifications to localStorage
  const setUnit = (u: TemperatureUnit) => {
    setUnitState(u);
    localStorage.setItem('weather_unit', u);
  };

  const setTheme = (t: ThemeMode) => {
    setThemeState(t);
    localStorage.setItem('weather_theme', t);
  };

  const setApiMode = (m: ApiMode) => {
    setApiModeState(m);
    localStorage.setItem('weather_api_mode', m);
  };

  const setApiKey = (k: string) => {
    setApiKeyState(k);
    localStorage.setItem('weather_api_key', k);
  };

  const clearHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem('weather_recent_searches');
  };

  // Sync theme class in document root HTML element for Tailwind dark: modifiers
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.backgroundColor = '#0A0A0A';
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#F8F9FA';
    }
  }, [theme]);

  // Load weather when parameters change
  const loadWeather = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeather(
        activeQuery.city,
        apiMode,
        apiKey,
        activeQuery.coords
      );
      
      setWeather(data);
      
      // Update recent searches
      const cleanedCity = data.location.name;
      setRecentSearches((prev) => {
        const filtered = prev.filter((name) => name.toLowerCase() !== cleanedCity.toLowerCase());
        const updated = [cleanedCity, ...filtered].slice(0, 8); // Keep last 8 searches
        localStorage.setItem('weather_recent_searches', JSON.stringify(updated));
        return updated;
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred while loading weather data.');
    } finally {
      setLoading(false);
    }
  }, [activeQuery, apiMode, apiKey]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  const searchCity = async (city: string) => {
    setActiveQuery({ city, coords: undefined });
  };

  const searchLocationByCoords = async (lat: number, lon: number, cityName: string) => {
    setActiveQuery({ city: cityName, coords: { lat, lon } });
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setGeoLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        // Use coordinates to fetch weather. The city name is set to "Current Location" initially,
        // but the service will update it from coordinates.
        setActiveQuery({
          city: 'Your Location',
          coords: { lat: latitude, lon: longitude },
        });
        setGeoLoading(false);
      },
      (err) => {
        console.error('Geolocation error:', err);
        setError('Permission to access location was denied or timed out.');
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <WeatherContext.Provider
      value={{
        weather,
        loading,
        error,
        unit,
        theme,
        apiMode,
        apiKey,
        recentSearches,
        geoLoading,
        setUnit,
        setTheme,
        setApiMode,
        setApiKey,
        searchCity,
        searchLocationByCoords,
        clearHistory,
        useCurrentLocation,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
};

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (context === undefined) {
    throw new Error('useWeather must be used within a WeatherProvider');
  }
  return context;
};
