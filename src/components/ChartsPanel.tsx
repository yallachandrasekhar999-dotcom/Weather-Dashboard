import React, { useState } from 'react';
import { useWeather } from '../context/WeatherContext';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Thermometer, Droplet, Wind, CloudRain } from 'lucide-react';
import { motion } from 'framer-motion';

type ChartTab = 'temp' | 'precip' | 'wind' | 'humidity';

export const ChartsPanel: React.FC = () => {
  const { weather, unit, theme } = useWeather();
  const [activeTab, setActiveTab] = useState<ChartTab>('temp');

  if (!weather) return null;

  const { hourly } = weather;

  // Prepare chart data (take every 2 hours to prevent clutter on small screens)
  const chartData = hourly.filter((_, i) => i % 2 === 0).map((hour) => ({
    time: hour.time,
    temp: unit === 'F' ? hour.temp_f : hour.temp_c,
    precip: hour.precip_prob,
    wind: hour.wind_kph,
    humidity: hour.humidity,
  }));

  const textCol = theme === 'dark' ? '#A3A3A3' : '#6E6E6E';
  const gridCol = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

  const tabs = [
    { id: 'temp' as ChartTab, name: 'Temperature', icon: <Thermometer size={14} />, color: '#D4AF37' },
    { id: 'precip' as ChartTab, name: 'Precipitation', icon: <CloudRain size={14} />, color: '#3B82F6' },
    { id: 'wind' as ChartTab, name: 'Wind Velocity', icon: <Wind size={14} />, color: '#14B8A6' },
    { id: 'humidity' as ChartTab, name: 'Humidity Index', icon: <Droplet size={14} />, color: '#8B5CF6' },
  ];

  const renderChart = () => {
    switch (activeTab) {
      case 'precip':
        return (
          <BarChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrecip" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridCol} />
            <XAxis dataKey="time" tick={{ fill: textCol, fontSize: 10 }} stroke="transparent" />
            <YAxis tick={{ fill: textCol, fontSize: 10 }} stroke="transparent" domain={[0, 100]} unit="%" />
            <Tooltip
              formatter={(value) => [`${value}% Chance`, 'Precipitation']}
              contentStyle={{ borderRadius: '8px' }}
            />
            <Bar dataKey="precip" fill="url(#colorPrecip)" radius={[4, 4, 0, 0]} barSize={20} />
          </BarChart>
        );

      case 'wind':
        return (
          <LineChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridCol} />
            <XAxis dataKey="time" tick={{ fill: textCol, fontSize: 10 }} stroke="transparent" />
            <YAxis tick={{ fill: textCol, fontSize: 10 }} stroke="transparent" unit=" km" />
            <Tooltip
              formatter={(value) => [`${value} km/h`, 'Wind Speed']}
              contentStyle={{ borderRadius: '8px' }}
            />
            <Line
              type="monotone"
              dataKey="wind"
              stroke="#14B8A6"
              strokeWidth={3}
              activeDot={{ r: 6, strokeWidth: 0 }}
              dot={{ r: 3, fill: '#14B8A6', strokeWidth: 0 }}
            />
          </LineChart>
        );

      case 'humidity':
        return (
          <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorHumidity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridCol} />
            <XAxis dataKey="time" tick={{ fill: textCol, fontSize: 10 }} stroke="transparent" />
            <YAxis tick={{ fill: textCol, fontSize: 10 }} stroke="transparent" domain={[0, 100]} unit="%" />
            <Tooltip
              formatter={(value) => [`${value}%`, 'Humidity']}
              contentStyle={{ borderRadius: '8px' }}
            />
            <Area
              type="monotone"
              dataKey="humidity"
              stroke="#8B5CF6"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorHumidity)"
            />
          </AreaChart>
        );

      case 'temp':
      default:
        return (
          <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridCol} />
            <XAxis dataKey="time" tick={{ fill: textCol, fontSize: 10 }} stroke="transparent" />
            <YAxis tick={{ fill: textCol, fontSize: 10 }} stroke="transparent" />
            <Tooltip
              formatter={(value) => [`${value}°${unit}`, 'Temperature']}
              contentStyle={{ borderRadius: '8px' }}
            />
            <Area
              type="monotone"
              dataKey="temp"
              stroke="#D4AF37"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorTemp)"
            />
          </AreaChart>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25 }}
      className={`p-6 rounded-3xl border flex flex-col gap-5 transition-all duration-300
        ${
          theme === 'dark'
            ? 'glass-premium-dark'
            : 'glass-premium-light'
        }
      `}
    >
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className={`text-base md:text-lg font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
            Atmospheric Metrics & Trends
          </h2>
          <p className="text-xs text-neutral-400 font-semibold">
            24-hour predictive visualization models
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-neutral-500/5 border border-neutral-500/5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-250
                  ${
                    isActive
                      ? theme === 'dark'
                        ? 'bg-white/10 text-white shadow-sm'
                        : 'bg-white text-neutral-900 shadow-sm border border-neutral-200/50'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }
                `}
                style={{
                  color: isActive ? tab.color : '',
                }}
              >
                {tab.icon}
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart container */}
      <div className="h-64 md:h-72 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};
