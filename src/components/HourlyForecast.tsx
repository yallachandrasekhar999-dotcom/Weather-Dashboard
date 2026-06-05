import React, { useRef } from 'react';
import { useWeather } from '../context/WeatherContext';
import { formatTemp, formatWind } from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';
import { Droplet, Wind, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export const HourlyForecast: React.FC = () => {
  const { weather, unit, theme } = useWeather();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  if (!weather) return null;

  const { hourly } = weather;

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.75;
      scrollRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className={`p-6 rounded-3xl border relative flex flex-col gap-4 transition-all duration-300
        ${
          theme === 'dark'
            ? 'glass-premium-dark'
            : 'glass-premium-light'
        }
      `}
    >
      {/* Header and Scroll Buttons */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-base md:text-lg font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
            Hourly Forecast (24 Hours)
          </h2>
          <p className="text-xs text-neutral-400 font-semibold">
            Chronological wind and moisture details
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll('left')}
            className={`p-1.5 rounded-xl border flex items-center justify-center hover:scale-105 active:scale-95 transition-all
              ${
                theme === 'dark'
                  ? 'bg-white/5 border-neutral-800 text-neutral-300 hover:bg-white/10'
                  : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50 shadow-sm'
              }
            `}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => scroll('right')}
            className={`p-1.5 rounded-xl border flex items-center justify-center hover:scale-105 active:scale-95 transition-all
              ${
                theme === 'dark'
                  ? 'bg-white/5 border-neutral-800 text-neutral-300 hover:bg-white/10'
                  : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50 shadow-sm'
              }
            `}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Hourly Scrolling Track */}
      <div
        ref={scrollRef}
        className="flex overflow-x-auto gap-4 pb-2 scroll-smooth select-none"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {hourly.map((hour, idx) => {
          return (
            <div
              key={`${hour.time}-${idx}`}
              className={`flex-shrink-0 w-24 p-3 rounded-2xl border flex flex-col items-center gap-2.5 text-center transition-all duration-300
                ${
                  theme === 'dark'
                    ? 'bg-neutral-900/40 border-neutral-800/60 hover:border-luxury-gold/25'
                    : 'bg-white/40 border-neutral-200 hover:border-luxury-gold/40 hover:shadow-sm'
                }
              `}
            >
              {/* Time */}
              <span className="text-[11px] font-bold text-neutral-400">
                {hour.time}
              </span>

              {/* Icon */}
              <div className="p-2 rounded-xl bg-neutral-500/5">
                <WeatherIcon code={hour.condition.code} size={28} />
              </div>

              {/* Temp */}
              <span className={`text-sm md:text-base font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                {formatTemp(hour.temp_c, unit)}
              </span>

              {/* Info Metrics */}
              <div className="flex flex-col gap-1 w-full text-[10px] font-semibold text-neutral-400">
                {/* Rain Probability */}
                <div className="flex items-center justify-center gap-0.5">
                  <Droplet size={10} className="text-blue-400 shrink-0" />
                  <span>{hour.precip_prob}%</span>
                </div>
                {/* Wind */}
                <div className="flex items-center justify-center gap-0.5">
                  <Wind size={10} className="text-teal-400 shrink-0" />
                  <span>{formatWind(hour.wind_kph, unit).replace(' km/h', '').replace(' mph', '')}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
