import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, History, Trash2, Loader2, Navigation } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { fetchAutocomplete } from '../services/weatherService';
import type { CitySuggestion } from '../services/mockData';

export const SearchBar: React.FC = () => {
  const {
    searchCity,
    searchLocationByCoords,
    recentSearches,
    clearHistory,
    useCurrentLocation,
    geoLoading,
    apiMode,
    apiKey,
    theme,
  } = useWeather();

  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  // Close autocomplete drawer when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Debounced search for autocomplete suggestions
  useEffect(() => {
    if (input.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const results = await fetchAutocomplete(input, apiMode, apiKey);
        setSuggestions(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [input, apiMode, apiKey]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      searchCity(input.trim());
      setIsOpen(false);
      setInput('');
    }
  };

  const handleSelectSuggestion = (city: CitySuggestion) => {
    searchLocationByCoords(city.lat, city.lon, city.name);
    setInput('');
    setSuggestions([]);
    setIsOpen(false);
  };

  const handleSelectRecent = (city: string) => {
    searchCity(city);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md z-30">
      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search city or zip..."
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            className={`w-full py-2.5 pl-10 pr-4 rounded-xl text-sm focus:outline-none transition-all duration-300
              ${
                theme === 'dark'
                  ? 'bg-neutral-900/80 text-white border border-neutral-800 focus:border-luxury-gold/50 focus:ring-1 focus:ring-luxury-gold/20'
                  : 'bg-white/80 text-neutral-900 border border-neutral-200 focus:border-luxury-gold focus:ring-1 focus:ring-luxury-gold/30'
              }
            `}
          />
          <Search className="absolute left-3.5 top-3 text-neutral-400" size={16} />
          {loadingSuggestions && (
            <Loader2 className="absolute right-3.5 top-3 text-luxury-gold animate-spin" size={16} />
          )}
        </div>

        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={geoLoading}
          title="Use current location"
          className={`p-2.5 rounded-xl border flex items-center justify-center transition-all duration-300
            ${geoLoading ? 'cursor-not-allowed opacity-50' : 'hover:scale-105 active:scale-95'}
            ${
              theme === 'dark'
                ? 'bg-neutral-900/80 border-neutral-800 text-luxury-gold hover:border-luxury-gold/30'
                : 'bg-white border-neutral-200 text-luxury-gold hover:border-luxury-gold hover:shadow-sm'
            }
          `}
        >
          {geoLoading ? (
            <Loader2 size={18} className="animate-spin text-luxury-gold" />
          ) : (
            <Navigation size={18} className="fill-luxury-gold/10" />
          )}
        </button>
      </form>

      {/* Dropdown Suggestions & History */}
      {isOpen && (
        <div
          className={`absolute top-full mt-2 left-0 right-0 rounded-2xl overflow-hidden shadow-2xl z-40 transition-colors duration-300 border
            ${
              theme === 'dark'
                ? 'bg-[#121212]/95 border-neutral-800/80 text-white backdrop-blur-md'
                : 'bg-white/95 border-neutral-200/80 text-neutral-900 backdrop-blur-md'
            }
          `}
        >
          {/* Autocomplete suggestions */}
          {suggestions.length > 0 && (
            <div className="py-2 border-b border-neutral-800/20">
              <div className="px-4 py-1 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                Matching Cities
              </div>
              {suggestions.map((suggestion, idx) => (
                <button
                  key={`${suggestion.name}-${idx}`}
                  onClick={() => handleSelectSuggestion(suggestion)}
                  className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2.5 transition-colors duration-250
                    ${theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-neutral-100'}
                  `}
                >
                  <MapPin size={14} className="text-luxury-gold shrink-0" />
                  <span className="font-medium">{suggestion.name}</span>
                  <span className="text-xs text-neutral-400 truncate">
                    {suggestion.region}, {suggestion.country}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Autocomplete empty state */}
          {input.trim().length >= 2 && suggestions.length === 0 && !loadingSuggestions && (
            <div className="px-4 py-3 text-xs text-neutral-400 text-center">
              No matching locations found. Press enter to search anyway.
            </div>
          )}

          {/* Recent Searches */}
          <div className="py-2">
            <div className="px-4 py-1.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <History size={11} />
                Recent Queries
              </span>
              {recentSearches.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="text-[10px] text-red-500 hover:text-red-400 flex items-center gap-1 hover:underline"
                >
                  <Trash2 size={10} />
                  Clear
                </button>
              )}
            </div>

            {recentSearches.length > 0 ? (
              <div className="max-h-48 overflow-y-auto">
                {recentSearches.map((city, idx) => (
                  <button
                    key={`${city}-${idx}`}
                    onClick={() => handleSelectRecent(city)}
                    className={`w-full px-4 py-2 text-left text-sm flex items-center justify-between transition-colors duration-250
                      ${theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-neutral-100'}
                    `}
                  >
                    <span className="truncate">{city}</span>
                    <span className="text-[10px] text-neutral-500">Search</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-4 py-3 text-xs text-neutral-500 text-center">
                Search history is empty.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
