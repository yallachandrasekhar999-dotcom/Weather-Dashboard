import React, { useEffect, useState } from 'react';
import { useWeather } from '../context/WeatherContext';
import { getWeatherTheme } from '../utils/formatters';
import type { WeatherTheme } from '../utils/formatters';

export const WeatherBackground: React.FC = () => {
  const { weather } = useWeather();
  const [activeTheme, setActiveTheme] = useState<WeatherTheme>('sunny');
  const [lightningActive, setLightningActive] = useState(false);
  const isHot = weather ? weather.current.temp_c >= 30 : false;

  // Synchronize weather changes with active background theme
  useEffect(() => {
    if (!weather) return;
    const themeName = getWeatherTheme(weather.current.condition.text, weather.current.temp_c);
    setActiveTheme(themeName);
  }, [weather]);

  // Handle thunderstorm random lightning flashes (every 5-10 seconds)
  useEffect(() => {
    if (activeTheme !== 'storm') {
      setLightningActive(false);
      return;
    }

    let flashTimeout: number;
    
    const triggerFlash = () => {
      // Flash screen by enabling overlay
      setLightningActive(true);
      
      // Turn off first flash
      flashTimeout = window.setTimeout(() => {
        setLightningActive(false);
        
        // Double-flash occasionally for realism
        if (Math.random() > 0.5) {
          flashTimeout = window.setTimeout(() => {
            setLightningActive(true);
            flashTimeout = window.setTimeout(() => {
              setLightningActive(false);
            }, 80);
          }, 150);
        }
      }, 120);

      // Schedule next flash (between 5 and 10 seconds)
      const nextDelay = 5000 + Math.random() * 5000;
      intervalId = window.setTimeout(triggerFlash, nextDelay);
    };

    let intervalId = window.setTimeout(triggerFlash, 6000);

    return () => {
      clearTimeout(intervalId);
      clearTimeout(flashTimeout);
    };
  }, [activeTheme]);

  const themesList: WeatherTheme[] = ['sunny', 'partly_cloudy', 'cloudy', 'rain', 'storm', 'snow', 'fog'];

  return (
    <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none transition-colors duration-1000">
      {themesList.map((themeKey) => {
        const isCurrent = activeTheme === themeKey;
        
        return (
          <div
            key={themeKey}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out
              ${isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0'}
            `}
          >
            {/* 1. ☀️ Clear / Sunny Background */}
            {themeKey === 'sunny' && (
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#4A90E2_0%,#7CB4F5_50%,#AFCFFF_100%)]">
                {/* Sun Glow in top-right */}
                <div 
                  className="absolute pointer-events-none rounded-full transition-all duration-1000"
                  style={{
                    top: isHot ? '-150px' : '-100px',
                    right: isHot ? '-150px' : '-100px',
                    width: isHot ? '800px' : '600px',
                    height: isHot ? '800px' : '600px',
                    background: isHot 
                      ? 'radial-gradient(circle at center, rgba(255, 255, 255, 1.0) 0%, rgba(253, 224, 71, 0.8) 20%, rgba(251, 191, 36, 0.5) 45%, rgba(111, 174, 247, 0.15) 70%, transparent 90%)'
                      : 'radial-gradient(circle at center, rgba(255, 255, 255, 0.85) 0%, rgba(111, 174, 247, 0.4) 30%, rgba(245, 249, 255, 0.06) 60%, transparent 90%)'
                  }}
                />
                
                {/* Floating Bokeh Hexagonal particles */}
                <div className="absolute top-[15%] right-[25%] w-12 h-12 bg-white/8 rounded-full border border-white/20 rotate-45 animate-float pointer-events-none" />
                <div className="absolute top-[28%] right-[35%] w-8 h-8 bg-white/5 rounded-full border border-white/10 animate-pulse-slow pointer-events-none" />
                <div className="absolute top-[8%] right-[15%] w-16 h-16 bg-white/6 rounded-full border border-white/15 animate-float pointer-events-none" style={{ animationDelay: '3s' }} />

                {/* Soft volumetric clouds bottom */}
                <div className="absolute bottom-[-100px] left-[-10%] w-[120%] h-[300px] bg-white/20 rounded-full filter blur-[50px] opacity-70" />
                <div className="absolute bottom-[-150px] right-[-10%] w-[80%] h-[250px] bg-[#F5F9FF]/25 rounded-full filter blur-[40px] opacity-80" />
              </div>
            )}

            {/* 2. 🌤️ Partly Cloudy Background */}
            {themeKey === 'partly_cloudy' && (
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#4A90E2_0%,#6FAEF7_50%,#AFCFFF_100%)]">
                {/* Sun rays behind clouds */}
                <div 
                  className="absolute pointer-events-none rounded-full transition-all duration-1000"
                  style={{
                    top: isHot ? '-100px' : '-50px',
                    right: isHot ? '-100px' : '-50px',
                    width: isHot ? '700px' : '500px',
                    height: isHot ? '700px' : '500px',
                    background: isHot
                      ? 'radial-gradient(circle at center, rgba(255, 255, 255, 0.95) 0%, rgba(253, 224, 71, 0.65) 25%, rgba(111, 174, 247, 0.3) 55%, transparent 80%)'
                      : 'radial-gradient(circle at center, rgba(253, 224, 71, 0.22) 0%, rgba(111, 174, 247, 0.25) 35%, transparent 75%)'
                  }}
                />
                
                {/* Volumetric clouds and shadows */}
                <div className="absolute bottom-[-50px] left-[-20%] w-[140%] h-[320px] bg-white/30 rounded-full filter blur-[45px] opacity-75" />
                <div className="absolute bottom-[-100px] right-[-10%] w-[90%] h-[260px] bg-white/20 rounded-full filter blur-[35px] opacity-70" style={{ animationDelay: '1s' }} />
                
                {/* Drifting cloud shadow */}
                <div className="absolute top-[20%] left-[-10%] w-[400px] h-[150px] bg-white/10 rounded-full filter blur-[35px] opacity-40 animate-float" />
              </div>
            )}

            {/* 3. ☁️ Cloudy Background */}
            {themeKey === 'cloudy' && (
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#1E293B_0%,#334155_50%,#475569_100%)]">
                {/* Overhead cloudy glow */}
                <div className="absolute top-0 left-0 right-0 h-[400px] bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.18)_0%,transparent_60%)] pointer-events-none" />
                
                {/* Moving cloud layers and shadows */}
                <div className="absolute bottom-[-40px] left-[-15%] w-[130%] h-[300px] bg-white/12 rounded-full filter blur-[55px] opacity-60" />
                <div className="absolute bottom-[-100px] right-[-15%] w-[95%] h-[260px] bg-white/10 rounded-full filter blur-[45px] opacity-70" />
                <div className="absolute top-[15%] left-[10%] w-[500px] h-[200px] bg-black/10 rounded-full filter blur-[60px] opacity-25 animate-float" />
              </div>
            )}

            {/* 4. 🌧️ Rain Background */}
            {themeKey === 'rain' && (
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#1F2937_0%,#2D3748_50%,#4A5568_100%)]">
                {/* Overhead dark storm cloud shadows */}
                <div className="absolute top-0 left-0 right-0 h-[320px] bg-[radial-gradient(circle_at_50%_0%,rgba(15,23,42,0.5)_0%,transparent_75%)] pointer-events-none" />
                
                {/* Rain mists near floor */}
                <div className="absolute bottom-[-50px] left-[-20%] w-[140%] h-[320px] bg-[#374151]/30 rounded-full filter blur-[55px] opacity-75" />
                <div className="absolute bottom-[-90px] right-[-10%] w-[90%] h-[250px] bg-[#4B5563]/40 rounded-full filter blur-[45px] opacity-80" />
              </div>
            )}

            {/* 5. ⛈️ Thunderstorm Background */}
            {themeKey === 'storm' && (
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#0B0F19_0%,#111827_50%,#1F2937_100%)]">
                {/* Storm cloud cover overhead */}
                <div className="absolute top-0 left-0 right-0 h-[400px] bg-[radial-gradient(circle_at_50%_0%,rgba(3,7,18,0.7)_0%,transparent_70%)] pointer-events-none" />
                
                {/* Heavy storm cloud shadows bottom */}
                <div className="absolute bottom-[-80px] left-[-10%] w-[120%] h-[300px] bg-black/45 rounded-full filter blur-[65px] opacity-80" />
                
                {/* Thunderstorm lightning overlay (illuminates sky on flash) */}
                <div
                  className={`absolute inset-0 bg-white/20 transition-opacity duration-75 pointer-events-none
                    ${lightningActive ? 'opacity-100' : 'opacity-0'}
                  `}
                />
              </div>
            )}

            {/* 6. ❄️ Snow Background */}
            {themeKey === 'snow' && (
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#475569_0%,#64748B_50%,#94A3B8_100%)]">
                {/* Cool white ice reflection */}
                <div className="absolute top-0 left-0 right-0 h-[400px] bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.25)_0%,transparent_60%)] pointer-events-none" />
                
                {/* Icy mist banks */}
                <div className="absolute bottom-[-60px] left-[-20%] w-[140%] h-[320px] bg-white/30 rounded-full filter blur-[45px] opacity-75 animate-pulse-slow" />
                <div className="absolute bottom-[-90px] right-[-10%] w-[90%] h-[260px] bg-white/20 rounded-full filter blur-[35px] opacity-80" />
              </div>
            )}

            {/* 7. 🌫️ Mist / Fog Background */}
            {themeKey === 'fog' && (
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#334155_0%,#475569_50%,#64748B_100%)]">
                {/* Soft ambient white fog overlay */}
                <div className="absolute inset-0 bg-white/[0.03] backdrop-blur-[5px]" />
                
                {/* Floating fog layers */}
                <div className="absolute bottom-[-40px] left-[-20%] w-[140%] h-[300px] bg-white/20 rounded-full filter blur-[50px] opacity-90 animate-float" />
                <div className="absolute top-[20%] right-[-10%] w-[500px] h-[250px] bg-white/12 rounded-full filter blur-[40px] opacity-60 animate-float" style={{ animationDelay: '2s' }} />
              </div>
            )}
          </div>
        );
      })}

      {/* 4. Light frosted-glass effect across the center area with very low opacity */}
      <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-[2px] pointer-events-none z-10" />
    </div>
  );
};
