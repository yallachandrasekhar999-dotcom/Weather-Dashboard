import React from 'react';
import { useWeather } from '../context/WeatherContext';
import { formatTemp, formatWind, getHumidityDescription } from '../utils/formatters';
import { Thermometer, Wind, Droplets, Sun, Eye, Gauge } from 'lucide-react';
import { motion } from 'framer-motion';

export const MetricGrid: React.FC = () => {
  const { weather, unit, theme } = useWeather();

  if (!weather) return null;

  const { current } = weather;

  // Determine UV level description
  const getUvLevel = (uv: number) => {
    if (uv <= 2) return 'Low (No risk)';
    if (uv <= 5) return 'Moderate (Spf 15+)';
    if (uv <= 7) return 'High (Spf 30+)';
    if (uv <= 10) return 'Very High (Take shade)';
    return 'Extreme (Avoid sun)';
  };

  const getVisibilityDesc = (vis: number) => {
    if (vis >= 9) return 'Clear View';
    if (vis >= 6) return 'Moderate Haze';
    if (vis >= 3) return 'Mist / Foggy';
    return 'Severe Visibility Hazard';
  };

  const metrics = [
    {
      id: 'feels_like',
      label: 'Feels Like',
      value: formatTemp(current.feelslike_c, unit),
      icon: <Thermometer className="text-orange-400" size={20} />,
      subtext: `Actual: ${formatTemp(current.temp_c, unit)}`,
    },
    {
      id: 'wind',
      label: 'Wind Analytics',
      value: formatWind(current.wind_kph, unit),
      icon: <Wind className="text-teal-400" size={20} />,
      subtext: `Direction: ${current.wind_dir}`,
    },
    {
      id: 'humidity',
      label: 'Humidity Levels',
      value: `${current.humidity}%`,
      icon: <Droplets className="text-blue-400" size={20} />,
      subtext: getHumidityDescription(current.humidity),
    },
    {
      id: 'uv',
      label: 'UV Radiation',
      value: `${current.uv} / 11`,
      icon: <Sun className="text-yellow-400 animate-pulse-slow" size={20} />,
      subtext: getUvLevel(current.uv),
    },
    {
      id: 'visibility',
      label: 'Horizontal Visibility',
      value: `${current.visibility_km} km`,
      icon: <Eye className="text-purple-400" size={20} />,
      subtext: getVisibilityDesc(current.visibility_km),
    },
    {
      id: 'pressure',
      label: 'Barometric Pressure',
      value: `${current.pressure_mb} hPa`,
      icon: <Gauge className="text-pink-400" size={20} />,
      subtext: current.pressure_mb > 1013 ? 'High Pressure System' : 'Low Pressure System',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
      {metrics.map((metric, idx) => (
        <motion.div
          key={metric.id}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: idx * 0.05 }}
          whileHover={{ scale: 1.02 }}
          className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-36
            ${
              theme === 'dark'
                ? 'glass-premium-dark hover:border-luxury-gold/30 hover:shadow-gold-glow'
                : 'glass-premium-light hover:border-luxury-gold/40 hover:shadow-gold-glow-hover'
            }
          `}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs md:text-sm font-semibold text-neutral-400">
              {metric.label}
            </span>
            <div className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-white/5' : 'bg-neutral-100'}`}>
              {metric.icon}
            </div>
          </div>

          <div className="mt-2">
            <h3 className={`text-xl md:text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
              {metric.value}
            </h3>
            <p className="text-[10px] md:text-xs text-neutral-400 font-semibold truncate mt-1">
              {metric.subtext}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
