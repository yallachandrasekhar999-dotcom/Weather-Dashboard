import React from 'react';
import { useWeather } from '../context/WeatherContext';
import { ShieldAlert, Activity, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const AirQuality: React.FC = () => {
  const { weather, theme } = useWeather();

  if (!weather) return null;

  const { current } = weather;
  const { aqi } = current;

  // Pollutant standards for progress bars (max values for charting)
  const pollutantDetails = [
    { name: 'PM2.5', value: aqi.pm2_5, max: 75, unit: 'µg/m³', desc: aqi.pm2_5 > 35 ? 'High' : aqi.pm2_5 > 12 ? 'Moderate' : 'Good' },
    { name: 'PM10', value: aqi.pm10, max: 150, unit: 'µg/m³', desc: aqi.pm10 > 100 ? 'High' : aqi.pm10 > 50 ? 'Moderate' : 'Good' },
    { name: 'CO', value: aqi.co, max: 2000, unit: 'µg/m³', desc: aqi.co > 1000 ? 'High' : aqi.co > 400 ? 'Moderate' : 'Good' },
    { name: 'NO₂', value: aqi.no2, max: 100, unit: 'µg/m³', desc: aqi.no2 > 40 ? 'High' : aqi.no2 > 20 ? 'Moderate' : 'Good' },
    { name: 'O₃', value: aqi.o3, max: 180, unit: 'µg/m³', desc: aqi.o3 > 100 ? 'High' : aqi.o3 > 50 ? 'Moderate' : 'Good' },
    { name: 'SO₂', value: aqi.so2, max: 80, unit: 'µg/m³', desc: aqi.so2 > 20 ? 'High' : aqi.so2 > 5 ? 'Moderate' : 'Good' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className={`p-6 rounded-3xl border flex flex-col gap-5 transition-all duration-300
        ${
          theme === 'dark'
            ? 'glass-premium-dark'
            : 'glass-premium-light'
        }
      `}
    >
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-base md:text-lg font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
            Air Quality Diagnostics
          </h2>
          <p className="text-xs text-neutral-400 font-semibold">
            Real-time atmospheric pollutants audit
          </p>
        </div>
        <Activity className="text-luxury-gold animate-pulse-slow" size={18} />
      </div>

      {/* Main Gauge View */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Metric circle / description */}
        <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-4 rounded-2xl bg-neutral-500/5 border border-neutral-500/10">
          <div
            className="w-16 h-16 rounded-full flex flex-col items-center justify-center font-black text-xl shadow-lg border-2 mb-2"
            style={{
              borderColor: aqi.color,
              color: aqi.color,
              backgroundColor: `${aqi.color}10`,
            }}
          >
            {aqi.aqi}
          </div>
          <span className={`text-sm font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
            {aqi.label}
          </span>
          <span className="text-[10px] font-bold text-neutral-400 mt-0.5">
            US EPA Index
          </span>
        </div>

        {/* Health advisory */}
        <div className="md:col-span-8 flex gap-3 p-4 rounded-2xl border bg-gradient-to-br from-luxury-gold/5 to-luxury-amber/5 border-luxury-gold/15 shadow-gold-glow">
          {aqi.aqi <= 2 ? (
            <CheckCircle className="text-green-500 shrink-0 mt-0.5" size={16} />
          ) : (
            <ShieldAlert className="text-luxury-gold shrink-0 mt-0.5" size={16} />
          )}
          <div className="flex flex-col gap-1">
            <span className={`text-xs font-extrabold ${theme === 'dark' ? 'text-neutral-200' : 'text-neutral-800'}`}>
              Health Advisory Alert
            </span>
            <p className="text-[11px] leading-relaxed text-neutral-400 font-medium">
              {aqi.recommendation}
            </p>
          </div>
        </div>
      </div>

      {/* Pollutants Breakdown Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3.5 mt-2">
        {pollutantDetails.map((p) => {
          const fillWidth = Math.min(100, (p.value / p.max) * 100);
          
          return (
            <div
              key={p.name}
              className={`p-3 rounded-xl border flex flex-col gap-1.5
                ${theme === 'dark' ? 'bg-neutral-900/40 border-neutral-800/60' : 'bg-white/40 border-neutral-200'}
              `}
            >
              <div className="flex items-center justify-between text-[10px] font-extrabold text-neutral-400">
                <span>{p.name}</span>
                <span
                  style={{
                    color: p.desc === 'Good' ? '#10B981' : p.desc === 'Moderate' ? '#F59E0B' : '#EF4444',
                  }}
                >
                  {p.desc}
                </span>
              </div>

              <div className="flex items-baseline gap-0.5">
                <span className={`text-sm font-black ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                  {p.value}
                </span>
                <span className="text-[9px] text-neutral-500 font-bold">{p.unit}</span>
              </div>

              {/* Progress track */}
              <div className="h-1 bg-neutral-500/10 rounded-full overflow-hidden">
                <div
                  style={{ width: `${fillWidth}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-luxury-gold to-luxury-amber"
                />
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
