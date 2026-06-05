import React, { useEffect, useState } from 'react';
import { useWeather } from '../context/WeatherContext';
import { Sunrise, Sunset } from 'lucide-react';
import { motion } from 'framer-motion';

export const SunCycle: React.FC = () => {
  const { weather, theme } = useWeather();
  const [progress, setProgress] = useState(0.5); // 0 (sunrise) to 1 (sunset)
  const [isDay, setIsDay] = useState(true);
  const [dayLength, setDayLength] = useState('');
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    if (!weather) return;

    const parseTimeToMinutes = (tStr: string) => {
      const [time, modifier] = tStr.split(' ');
      let [h, m] = time.split(':').map(Number);
      if (modifier === 'PM' && h < 12) h += 12;
      if (modifier === 'AM' && h === 12) h = 0;
      return h * 60 + m;
    };

    const updateSunPosition = () => {
      try {
        const srMin = parseTimeToMinutes(weather.current.sunrise);
        const ssMin = parseTimeToMinutes(weather.current.sunset);
        
        // Calculate Day Length
        const diffMin = ssMin - srMin;
        const dlH = Math.floor(diffMin / 60);
        const dlM = diffMin % 60;
        setDayLength(`${dlH}h ${dlM}m`);

        // Get local time of city in minutes
        let localHour = new Date().getHours();
        let localMin = new Date().getMinutes();

        try {
          const tz = weather.location.timezone;
          const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: tz,
            hour: 'numeric',
            minute: 'numeric',
            hour12: false,
          });
          const parts = formatter.format(new Date()).split(':');
          localHour = Number(parts[0]);
          localMin = Number(parts[1]);
        } catch {}

        const currentMin = localHour * 60 + localMin;

        if (currentMin < srMin) {
          setProgress(0);
          setIsDay(false);
          const timeToSunrise = srMin - currentMin;
          const h = Math.floor(timeToSunrise / 60);
          const m = timeToSunrise % 60;
          setTimeRemaining(`${h}h ${m}m until Sunrise`);
        } else if (currentMin > ssMin) {
          setProgress(1);
          setIsDay(false);
          const timeToSunrise = (24 * 60 - currentMin) + srMin;
          const h = Math.floor(timeToSunrise / 60);
          const m = timeToSunrise % 60;
          setTimeRemaining(`${h}h ${m}m until Sunrise`);
        } else {
          // Daytime
          const elapsed = currentMin - srMin;
          const ratio = elapsed / diffMin;
          setProgress(ratio);
          setIsDay(true);

          const timeToSunset = ssMin - currentMin;
          const h = Math.floor(timeToSunset / 60);
          const m = timeToSunset % 60;
          setTimeRemaining(`${h}h ${m}m of Daylight left`);
        }
      } catch (err) {
        console.error('Error calculating sun position:', err);
      }
    };

    updateSunPosition();
    const timer = setInterval(updateSunPosition, 30000); // update every 30 seconds
    return () => clearInterval(timer);
  }, [weather]);

  if (!weather) return null;

  const { current } = weather;

  // Trig calculation for placing the sun along the SVG arc
  // Arc angle goes from Math.PI (180 deg, left) to 0 (0 deg, right)
  const angle = Math.PI - progress * Math.PI;
  const cx = 90 + Math.cos(angle) * 70; // 90 is center X, 70 is radius
  const cy = 90 - Math.sin(angle) * 70; // 90 is center Y, 70 is radius

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.22 }}
      className={`p-6 rounded-3xl border flex flex-col gap-4 transition-all duration-300 h-full
        ${
          theme === 'dark'
            ? 'glass-premium-dark'
            : 'glass-premium-light'
        }
      `}
    >
      <div>
        <h2 className={`text-base md:text-lg font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
          Sunrise & Sunset Cycle
        </h2>
        <p className="text-xs text-neutral-400 font-semibold">
          Solar trajectory and daylight availability
        </p>
      </div>

      <div className="flex flex-col items-center justify-center flex-1 py-4">
        {/* SVG Sun Path */}
        <div className="relative w-48 h-24 overflow-hidden">
          <svg viewBox="0 0 180 90" className="w-full h-full">
            {/* Background Arc */}
            <path
              d="M 15,90 A 75,75 0 0,1 165,90"
              fill="none"
              stroke={theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}
              strokeWidth="2.5"
              strokeDasharray="4,4"
            />
            {/* Elapsed Arc */}
            {isDay && (
              <path
                d="M 15,90 A 75,75 0 0,1 165,90"
                fill="none"
                stroke="url(#sun-gradient)"
                strokeWidth="2.5"
                strokeDasharray="471" // Circumference of semicircle (pi * 75) ~ 235
                strokeDashoffset={235 - progress * 235}
                className="transition-all duration-1000"
              />
            )}
            
            {/* Gradients definitions */}
            <defs>
              <linearGradient id="sun-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#FACC15" />
              </linearGradient>
            </defs>

            {/* Semicircle horizon floor */}
            <line x1="0" y1="90" x2="180" y2="90" stroke={theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'} strokeWidth="1.5" />

            {/* Floating Sun Dot */}
            {isDay && (
              <circle
                cx={cx}
                cy={cy}
                r="6"
                fill="#FACC15"
                stroke="#D4AF37"
                strokeWidth="1.5"
                className="transition-all duration-1000 shadow-gold-glow"
                filter="drop-shadow(0px 0px 5px rgba(250, 204, 21, 0.8))"
              />
            )}
          </svg>

          {/* Clock Widget centered in Semicircle */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex flex-col items-center text-center">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
              Day Length
            </span>
            <span className={`text-sm font-black ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
              {dayLength}
            </span>
          </div>
        </div>

        {/* Timings row */}
        <div className="w-full flex items-center justify-between border-t border-neutral-500/10 pt-4 mt-2">
          {/* Sunrise */}
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Sunrise size={15} />
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Sunrise</span>
              <span className={`text-xs font-extrabold ${theme === 'dark' ? 'text-neutral-200' : 'text-neutral-800'}`}>
                {current.sunrise}
              </span>
            </div>
          </div>

          {/* Sunset */}
          <div className="flex items-center gap-2">
            <div className="flex flex-col text-right">
              <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Sunset</span>
              <span className={`text-xs font-extrabold ${theme === 'dark' ? 'text-neutral-200' : 'text-neutral-800'}`}>
                {current.sunset}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500">
              <Sunset size={15} />
            </div>
          </div>
        </div>

        {/* Remaining Indicator */}
        <div className="w-full text-center mt-3 text-[10px] md:text-xs font-semibold text-neutral-400 bg-neutral-500/5 py-1.5 rounded-xl border border-neutral-500/5">
          {timeRemaining}
        </div>
      </div>
    </motion.div>
  );
};
