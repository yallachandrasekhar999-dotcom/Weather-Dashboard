import React, { useState, useEffect } from 'react';
import { useWeather } from '../context/WeatherContext';
import { formatTemp } from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export const WeatherHero: React.FC = () => {
  const { weather, unit, theme } = useWeather();
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    if (!weather) return;

    const tz = weather.location.timezone;

    const updateTime = () => {
      try {
        const now = new Date();
        const formattedTime = now.toLocaleTimeString('en-US', {
          timeZone: tz,
          hour: 'numeric',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });

        const formattedDate = now.toLocaleDateString('en-US', {
          timeZone: tz,
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        });

        setTimeStr(formattedTime);
        setDateStr(formattedDate);
      } catch (e) {
        // Fallback if timezone string is invalid
        const local = weather.location.localtime; // e.g. "2026-06-05 09:30"
        try {
          const parts = local.split(' ');
          setTimeStr(parts[1] || '');
          setDateStr(parts[0] || '');
        } catch {
          setTimeStr(new Date().toLocaleTimeString());
          setDateStr(new Date().toLocaleDateString());
        }
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [weather]);

  if (!weather) return null;

  const { location, current } = weather;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`p-6 md:p-8 rounded-3xl border overflow-hidden relative flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all duration-300
        ${
          theme === 'dark'
            ? 'glass-premium-dark'
            : 'glass-premium-light'
        }
      `}
    >
      {/* Background visual elements */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-luxury-gold/5 rounded-full filter blur-[80px] -z-10 pointer-events-none" />

      {/* Left Area: Location & Date/Time */}
      <div className="flex flex-col gap-4">
        {/* City Info */}
        <div className="flex items-start gap-2.5">
          <MapPin className="text-luxury-gold shrink-0 mt-1" size={20} />
          <div>
            <h1 className={`text-2xl md:text-3xl font-extrabold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
              {location.name}
            </h1>
            <p className="text-sm text-neutral-400 font-medium">
              {location.region ? `${location.region}, ` : ''}{location.country}
            </p>
          </div>
        </div>

        {/* Date Time Widget */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-xs md:text-sm font-semibold text-neutral-400">
          <div className="flex items-center gap-1.5 bg-luxury-gold/10 text-luxury-gold py-1 px-3 rounded-full border border-luxury-gold/20">
            <Clock size={13} />
            <span>{timeStr || 'Loading local time...'}</span>
          </div>
          <div className="flex items-center gap-1.5 py-1 px-3 rounded-full bg-neutral-500/10 border border-neutral-500/10">
            <Calendar size={13} />
            <span>{dateStr || 'Loading date...'}</span>
          </div>
        </div>
      </div>

      {/* Right Area: Temperature & Main Icon */}
      <div className="flex items-center gap-6 md:gap-8 self-end md:self-auto">
        <div className="text-right">
          <div className="flex items-start justify-end">
            <span className="text-5xl md:text-6xl font-black tracking-tighter bg-gradient-to-r from-white to-[#FACC15] bg-clip-text text-transparent">
              {formatTemp(current.temp_c, unit).replace('°C', '').replace('°F', '')}
            </span>
            <span className="text-xl md:text-2xl font-extrabold text-luxury-gold mt-1.5 ml-0.5">
              °{unit}
            </span>
          </div>
          <p className={`text-sm md:text-base font-semibold uppercase tracking-wider ${theme === 'dark' ? 'text-neutral-300' : 'text-neutral-700'}`}>
            {current.condition.text}
          </p>
          <p className="text-xs text-neutral-400 font-semibold mt-1">
            Feels like <span className="text-luxury-gold font-bold">{formatTemp(current.feelslike_c, unit)}</span>
          </p>
        </div>

        {/* Animated main icon */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-luxury-gold/10 to-luxury-amber/15 border border-luxury-gold/20 shadow-gold-glow">
          <WeatherIcon code={current.condition.code} size={68} className="filter drop-shadow-[0_4px_8px_rgba(212,175,55,0.4)]" />
        </div>
      </div>
    </motion.div>
  );
};
