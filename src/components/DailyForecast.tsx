import React from 'react';
import { useWeather } from '../context/WeatherContext';
import { formatTemp } from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';
import { Droplet, Sun } from 'lucide-react';
import { motion } from 'framer-motion';

export const DailyForecast: React.FC = () => {
  const { weather, unit, theme } = useWeather();

  if (!weather) return null;

  const { forecast } = weather;

  // Find the absolute min and max temp of the week to normalize the range bars
  const weekTemps = forecast.flatMap((d) => [d.min_temp_c, d.max_temp_c]);
  const weekMin = Math.min(...weekTemps);
  const weekMax = Math.max(...weekTemps);
  const tempRange = weekMax - weekMin;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      className={`p-6 rounded-3xl border flex flex-col gap-4 h-full transition-all duration-300
        ${
          theme === 'dark'
            ? 'glass-premium-dark'
            : 'glass-premium-light'
        }
      `}
    >
      <div>
        <h2 className={`text-base md:text-lg font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
          7-Day Forecast Grid
        </h2>
        <p className="text-xs text-neutral-400 font-semibold">
          High-precision daily trends & range analytics
        </p>
      </div>

      <div className="flex flex-col divide-y divide-neutral-500/10">
        {forecast.map((day, idx) => {
          // Normalize range values for visual slider bar
          const leftPercent = tempRange > 0 ? ((day.min_temp_c - weekMin) / tempRange) * 100 : 0;
          const widthPercent = tempRange > 0 ? ((day.max_temp_c - day.min_temp_c) / tempRange) * 100 : 100;

          return (
            <div
              key={`${day.date}-${idx}`}
              className="py-3.5 flex items-center justify-between gap-4 first:pt-0 last:pb-0"
            >
              {/* Day Name */}
              <div className="w-24 flex flex-col">
                <span className={`text-sm font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                  {day.day_name}
                </span>
                <span className="text-[10px] text-neutral-400 font-bold">
                  {day.date.substring(5).replace('-', '/')}
                </span>
              </div>

              {/* Condition Icon & Text */}
              <div className="flex items-center gap-3 w-36">
                <div className="p-1.5 rounded-lg bg-neutral-500/5">
                  <WeatherIcon code={day.condition.code} size={20} />
                </div>
                <div className="flex flex-col truncate">
                  <span className={`text-xs font-bold truncate ${theme === 'dark' ? 'text-neutral-300' : 'text-neutral-700'}`}>
                    {day.condition.text}
                  </span>
                  {day.precip_prob > 20 ? (
                    <span className="text-[10px] text-blue-400 font-bold flex items-center gap-0.5">
                      <Droplet size={8} />
                      {day.precip_prob}% Precip
                    </span>
                  ) : (
                    <span className="text-[10px] text-neutral-400 font-semibold flex items-center gap-0.5">
                      <Sun size={8} className="text-amber-500" />
                      UV {day.uv}
                    </span>
                  )}
                </div>
              </div>

              {/* Temperature Range Slider */}
              <div className="flex-1 hidden md:flex items-center gap-3 max-w-[150px]">
                <span className="text-xs font-bold text-neutral-400 w-8 text-right">
                  {formatTemp(day.min_temp_c, unit).replace('°C', '').replace('°F', '')}
                </span>
                <div className="flex-1 h-1.5 bg-neutral-500/10 rounded-full relative overflow-hidden">
                  <div
                    style={{
                      left: `${leftPercent}%`,
                      width: `${Math.max(8, widthPercent)}%`,
                    }}
                    className="absolute h-full rounded-full bg-gradient-to-r from-luxury-gold to-luxury-amber shadow-[0_0_8px_rgba(212,175,55,0.4)]"
                  />
                </div>
                <span className={`text-xs font-extrabold w-8 text-left ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                  {formatTemp(day.max_temp_c, unit).replace('°C', '').replace('°F', '')}
                </span>
              </div>

              {/* Temperature Display for Mobile */}
              <div className="flex md:hidden items-center gap-2 text-right">
                <span className="text-xs font-bold text-neutral-400">
                  {formatTemp(day.min_temp_c, unit)}
                </span>
                <span className={`text-xs font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                  {formatTemp(day.max_temp_c, unit)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
