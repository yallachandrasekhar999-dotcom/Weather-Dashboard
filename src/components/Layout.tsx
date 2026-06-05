import React, { useState } from 'react';
import { useWeather } from '../context/WeatherContext';
import { exportWeatherReportPDF } from '../services/pdfService';
import { SearchBar } from './SearchBar';
import {
  CloudSun,
  Sun,
  Moon,
  Settings,
  Download,
  Menu,
  X,
  Key,
  Database,
  Info,
  CheckCircle,
  HelpCircle,
  Activity,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const {
    weather,
    unit,
    setUnit,
    theme,
    setTheme,
    apiMode,
    setApiMode,
    apiKey,
    setApiKey,
  } = useWeather();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);
  const [keySaved, setKeySaved] = useState(false);

  const handleSaveKey = () => {
    setApiKey(tempKey);
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 2000);
  };

  const handleExportPDF = async () => {
    if (!weather) return;
    setPdfLoading(true);
    try {
      // Export element with id 'dashboard-analytics'
      await exportWeatherReportPDF(weather.location.name, 'dashboard-analytics', theme === 'dark');
      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 3000);
    } catch (err) {
      alert('Could not export PDF. Please try again.');
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-all duration-1000 relative
      ${theme === 'dark' ? 'bg-black/55 text-white' : 'bg-white/10 text-neutral-900'}
    `}>
      {/* 1. Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col justify-between w-64 p-6 border-r shrink-0 transition-colors duration-300 z-20 backdrop-blur-md
        ${theme === 'dark' ? 'bg-black/30 border-neutral-800/30' : 'bg-white/35 border-white/20'}
      `}>
        <div className="flex flex-col gap-8">
          {/* Logo Branding */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-gradient-to-br from-luxury-gold to-luxury-amber shadow-gold-glow flex items-center justify-center">
              <CloudSun className="text-black shrink-0" size={22} />
            </div>
            <div>
              <span className={`text-lg font-black tracking-wider ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                AURA<span className="text-luxury-gold">WEATHER</span>
              </span>
              <p className="text-[9px] text-neutral-400 font-extrabold tracking-widest uppercase mt-0.5">
                Enterprise Edition
              </p>
            </div>
          </div>

          {/* Nav Controls */}
          <div className="flex flex-col gap-4">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
              Control Panel
            </span>

            {/* Units Toggle */}
            <div className="flex items-center justify-between py-1 px-1.5 rounded-xl border border-neutral-500/10 bg-neutral-500/5">
              <span className="text-xs font-semibold text-neutral-400 pl-2">System Units</span>
              <div className="flex gap-1">
                <button
                  onClick={() => setUnit('C')}
                  className={`w-8 py-1 rounded-lg text-xs font-extrabold transition-all
                    ${unit === 'C' ? 'bg-luxury-gold text-black shadow-sm' : 'text-neutral-400 hover:text-neutral-200'}
                  `}
                >
                  °C
                </button>
                <button
                  onClick={() => setUnit('F')}
                  className={`w-8 py-1 rounded-lg text-xs font-extrabold transition-all
                    ${unit === 'F' ? 'bg-luxury-gold text-black shadow-sm' : 'text-neutral-400 hover:text-neutral-200'}
                  `}
                >
                  °F
                </button>
              </div>
            </div>

            {/* Dark/Light Mode Toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`flex items-center justify-between p-2.5 rounded-xl border border-neutral-500/10 bg-neutral-500/5 transition-all text-xs font-semibold
                ${theme === 'dark' ? 'text-neutral-300 hover:bg-white/5' : 'text-neutral-700 hover:bg-neutral-100'}
              `}
            >
              <span>Color Interface</span>
              {theme === 'dark' ? (
                <Sun className="text-luxury-gold" size={16} />
              ) : (
                <Moon className="text-neutral-700" size={16} />
              )}
            </button>

            {/* Settings Trigger */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className={`flex items-center gap-3 p-2.5 rounded-xl border border-neutral-500/10 bg-neutral-500/5 transition-all text-xs font-semibold text-left
                ${theme === 'dark' ? 'text-neutral-300 hover:bg-white/5' : 'text-neutral-700 hover:bg-neutral-100'}
              `}
            >
              <Settings size={16} className="text-luxury-gold" />
              <span>API Credentials</span>
            </button>
          </div>
        </div>

        {/* Sidebar Footer Actions */}
        <div className="flex flex-col gap-4">
          {/* Export PDF Button */}
          <button
            onClick={handleExportPDF}
            disabled={pdfLoading || !weather}
            className={`w-full py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-md
              ${
                pdfLoading
                  ? 'bg-neutral-500/20 text-neutral-400 cursor-not-allowed border border-neutral-800'
                  : 'bg-gradient-to-br from-luxury-gold to-luxury-amber text-black border border-luxury-goldDark/20 shadow-gold-glow'
              }
            `}
          >
            <Download size={14} className={pdfLoading ? 'animate-bounce' : ''} />
            <span>{pdfLoading ? 'Generating Report...' : 'Export Weather PDF'}</span>
          </button>

          {/* Technical Stamp */}
          <div className="flex items-center gap-2 px-1 text-[10px] text-neutral-400 font-bold border-t border-neutral-500/10 pt-4">
            <Info size={12} className="text-luxury-gold" />
            <span>Mode: {apiMode === 'live' ? 'Live WeatherAPI' : 'Mock Analytics Engine'}</span>
          </div>
        </div>
      </aside>

      {/* 2. Mobile Nav Header */}
      <header className={`md:hidden flex items-center justify-between p-4 border-b transition-colors duration-300 sticky top-0 z-30 backdrop-blur-md
        ${theme === 'dark' ? 'bg-black/30 border-neutral-800/20' : 'bg-white/35 border-white/20'}
      `}>
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-xl bg-gradient-to-br from-luxury-gold to-luxury-amber flex items-center justify-center">
            <CloudSun className="text-black" size={16} />
          </div>
          <span className={`text-sm font-black tracking-wider ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
            AURA<span className="text-luxury-gold">WEATHER</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* PDF button for mobile */}
          <button
            onClick={handleExportPDF}
            disabled={pdfLoading || !weather}
            title="Export Report"
            className="p-2 rounded-xl bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/25"
          >
            <Download size={15} className={pdfLoading ? 'animate-bounce' : ''} />
          </button>
          
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`p-2 rounded-xl border border-neutral-500/15 bg-neutral-500/5
              ${theme === 'dark' ? 'text-white' : 'text-neutral-800'}
            `}
          >
            {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </header>

      {/* 3. Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`md:hidden border-b flex flex-col p-5 gap-4 z-20 transition-colors duration-300 backdrop-blur-md
              ${theme === 'dark' ? 'bg-black/60 border-neutral-800/30' : 'bg-white/60 border-neutral-200/30'}
            `}
          >
            {/* Units Toggle */}
            <div className="flex items-center justify-between py-1.5 px-3 rounded-xl border border-neutral-500/10 bg-neutral-500/5 text-xs font-semibold">
              <span className="text-neutral-400">Temperature Unit</span>
              <div className="flex gap-1">
                <button
                  onClick={() => setUnit('C')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${unit === 'C' ? 'bg-luxury-gold text-black' : 'text-neutral-400'}`}
                >
                  °C
                </button>
                <button
                  onClick={() => setUnit('F')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${unit === 'F' ? 'bg-luxury-gold text-black' : 'text-neutral-400'}`}
                >
                  °F
                </button>
              </div>
            </div>

            {/* Dark/Light mode */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`flex items-center justify-between p-3 rounded-xl border border-neutral-500/10 bg-neutral-500/5 text-xs font-semibold
                ${theme === 'dark' ? 'text-neutral-300' : 'text-neutral-700'}
              `}
            >
              <span>Color Interface</span>
              {theme === 'dark' ? <Sun className="text-luxury-gold" size={14} /> : <Moon className="text-neutral-700" size={14} />}
            </button>

            {/* Settings trigger */}
            <button
              onClick={() => {
                setIsSettingsOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className={`flex items-center gap-2.5 p-3 rounded-xl border border-neutral-500/10 bg-neutral-500/5 text-xs font-semibold text-left
                ${theme === 'dark' ? 'text-neutral-300' : 'text-neutral-700'}
              `}
            >
              <Settings size={14} className="text-luxury-gold" />
              <span>API Credentials</span>
            </button>

            <div className="text-[10px] text-neutral-400 font-bold border-t border-neutral-500/10 pt-3 flex items-center justify-between">
              <span>Mode: {apiMode === 'live' ? 'Live WeatherAPI' : 'Mock Analytics Engine'}</span>
              <span className="text-luxury-gold">AURAWEATHER V1.0</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Settings Modal (API Key configuration) */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl relative
                ${theme === 'dark' ? 'bg-[#121212] border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'}
              `}
            >
              {/* Close Button */}
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-xl bg-neutral-500/10 text-neutral-400 hover:text-white transition-all"
              >
                <X size={16} />
              </button>

              {/* Title */}
              <div className="flex items-center gap-2.5 mb-5">
                <Database className="text-luxury-gold" size={20} />
                <div>
                  <h3 className="text-base font-extrabold">Data Source Settings</h3>
                  <p className="text-[10px] text-neutral-400 font-semibold">Configure REST endpoints and API credentials</p>
                </div>
              </div>

              {/* Selector */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                    API Provider Source
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl border border-neutral-500/10 bg-neutral-500/5">
                    <button
                      onClick={() => setApiMode('mock')}
                      className={`py-2 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1.5
                        ${apiMode === 'mock' ? 'bg-luxury-gold text-black shadow-sm' : 'text-neutral-400 hover:text-neutral-200'}
                      `}
                    >
                      <Activity size={12} />
                      <span>Mock Analytics</span>
                    </button>
                    <button
                      onClick={() => setApiMode('live')}
                      className={`py-2 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1.5
                        ${apiMode === 'live' ? 'bg-luxury-gold text-black shadow-sm' : 'text-neutral-400 hover:text-neutral-200'}
                      `}
                    >
                      <Key size={12} />
                      <span>Live API</span>
                    </button>
                  </div>
                </div>

                {/* API Key input (shown only in live mode) */}
                <AnimatePresence>
                  {apiMode === 'live' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex flex-col gap-3 overflow-hidden"
                    >
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
                          <span>WeatherAPI.com Key</span>
                          <a
                            href="https://www.weatherapi.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-luxury-gold hover:underline flex items-center gap-0.5 font-bold"
                          >
                            Get Key <ArrowRight size={8} />
                          </a>
                        </label>
                        <input
                          type="password"
                          value={tempKey}
                          onChange={(e) => setTempKey(e.target.value)}
                          placeholder="e.g. 52a13e89df904322bd8..."
                          className={`w-full py-2.5 px-4 rounded-xl text-xs focus:outline-none transition-all duration-300
                            ${
                              theme === 'dark'
                                ? 'bg-neutral-900 text-white border border-neutral-800 focus:border-luxury-gold/50'
                                : 'bg-neutral-50 text-neutral-900 border border-neutral-200 focus:border-luxury-gold'
                            }
                          `}
                        />
                      </div>

                      <button
                        onClick={handleSaveKey}
                        className="w-full py-2.5 bg-neutral-500/10 hover:bg-neutral-500/20 text-xs font-extrabold rounded-xl border border-neutral-500/10 transition-all flex items-center justify-center gap-1.5"
                      >
                        {keySaved ? (
                          <>
                            <CheckCircle size={14} className="text-green-500" />
                            <span className="text-green-500">API Key Saved</span>
                          </>
                        ) : (
                          <span>Save Credentials</span>
                        )}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Info Bulletin */}
                <div className={`p-4 rounded-2xl border text-[11px] leading-relaxed font-semibold flex gap-2.5
                  ${theme === 'dark' ? 'bg-neutral-900/40 border-neutral-800/80 text-neutral-400' : 'bg-neutral-50 border-neutral-200 text-neutral-600'}
                `}>
                  <HelpCircle className="text-luxury-gold shrink-0 mt-0.5" size={14} />
                  <div>
                    {apiMode === 'mock' ? (
                      <p>
                        <strong>Mock Analytics Mode</strong> generates complete climate metrics dynamically. Ideal for testing alerts, AQI ratings, map overlays, and weekly charts.
                      </p>
                    ) : (
                      <p>
                        <strong>Live API Mode</strong> requires a free key from WeatherAPI. All search autocomplete options and weather layers will fetch real meteorological data.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Toast PDF Overlay feedback */}
      <AnimatePresence>
        {pdfSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-5 right-5 z-50 p-4 rounded-2xl bg-green-500 text-black border border-green-600 flex items-center gap-2 shadow-2xl font-black text-xs"
          >
            <CheckCircle size={16} />
            <span>Weather Report PDF exported successfully!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. Main Dashboard Viewport */}
      <main className="flex-1 flex flex-col overflow-y-auto relative z-10">
        {/* Top Floating Dashboard Search Header */}
        <header className="hidden md:flex items-center justify-between p-6 border-b border-neutral-500/10">
          <div>
            <span className="text-xs text-neutral-400 font-extrabold uppercase tracking-widest">
              Meteorological Dashboard
            </span>
            <h2 className={`text-lg font-extrabold mt-0.5 ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
              Analytics Workbench
            </h2>
          </div>

          <SearchBar />
        </header>

        {/* Mobile Search header overlay */}
        <div className="md:hidden px-4 pt-4 pb-2 flex justify-center border-b border-neutral-500/10">
          <SearchBar />
        </div>

        {/* Dashboard Grid Content Slot */}
        <div className="flex-1 p-4 md:p-6">
          {children}
        </div>
      </main>
    </div>
  );
};
