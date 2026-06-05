import React from 'react';
import { WeatherProvider, useWeather } from './context/WeatherContext';
import { ParticleCanvas } from './components/ParticleCanvas';
import { Layout } from './components/Layout';
import { WeatherHero } from './components/WeatherHero';
import { MetricGrid } from './components/MetricGrid';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { AirQuality } from './components/AirQuality';
import { SunCycle } from './components/SunCycle';
import { WeatherMap } from './components/WeatherMap';
import { AlertsPanel } from './components/AlertsPanel';
import { ChartsPanel } from './components/ChartsPanel';
import { WeatherBackground } from './components/WeatherBackground';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

// Loading skeleton loader to preserve premium UX states
const DashboardSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 animate-pulse select-none">
      {/* Hero card skeleton */}
      <div className="h-44 w-full bg-neutral-500/10 border border-neutral-500/10 rounded-3xl" />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Col */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="h-48 w-full bg-neutral-500/10 border border-neutral-500/10 rounded-3xl" />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 bg-neutral-500/10 border border-neutral-500/10 rounded-2xl" />
            ))}
          </div>
          <div className="h-72 w-full bg-neutral-500/10 border border-neutral-500/10 rounded-3xl" />
        </div>

        {/* Right Col */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          <div className="h-[420px] w-full bg-neutral-500/10 border border-neutral-500/10 rounded-3xl" />
          <div className="h-[280px] w-full bg-neutral-500/10 border border-neutral-500/10 rounded-3xl" />
        </div>
      </div>
    </div>
  );
};

const DashboardContent: React.FC = () => {
  const { weather, loading, error, searchCity } = useWeather();

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center text-center p-8 rounded-3xl border border-red-500/20 bg-red-500/5 my-12 max-w-lg mx-auto gap-4"
      >
        <div className="p-3 rounded-full bg-red-500/10 text-red-500 border border-red-500/10 shadow-lg">
          <AlertCircle size={36} />
        </div>
        <div>
          <h3 className="text-lg font-black text-red-400">Data Query Failure</h3>
          <p className="text-xs text-neutral-400 font-semibold mt-1">
            {error}
          </p>
        </div>
        <button
          onClick={() => searchCity(weather?.location?.name || 'New York')}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-neutral-500/10 hover:bg-neutral-500/20 text-neutral-300 rounded-xl border border-neutral-500/10 transition-all active:scale-95"
        >
          <RefreshCw size={12} />
          <span>Reload Server Connection</span>
        </button>
      </motion.div>
    );
  }

  if (!weather) return null;

  return (
    <div id="dashboard-analytics" className="flex flex-col gap-6 relative">
      {/* Row 1: Primary Weather Banner */}
      <WeatherHero />

      {/* Row 2: Secondary Grid panels */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column (Main Metrics and Trends Charts) */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Hourly Forecast scrolling carousel */}
          <HourlyForecast />
          
          {/* Main metrics grid */}
          <MetricGrid />

          {/* Interactive Recharts trends panel */}
          <ChartsPanel />

          {/* Map and Alerts side-by-side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WeatherMap />
            <AlertsPanel />
          </div>
        </div>

        {/* Right Column (Sidebar Widgets) */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          {/* 7-day outlook grid */}
          <DailyForecast />

          {/* Air Quality Index diagnostic board */}
          <AirQuality />

          {/* Solar trajectory widget */}
          <SunCycle />
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <WeatherProvider>
      {/* Live Atmospheric Canvas Particles */}
      <ParticleCanvas />
      
      {/* Dynamic Weather Background */}
      <WeatherBackground />
      
      {/* Shell Layout Wrapper */}
      <Layout>
        <DashboardContent />
      </Layout>
    </WeatherProvider>
  );
}
