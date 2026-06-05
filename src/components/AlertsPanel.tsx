import React from 'react';
import { useWeather } from '../context/WeatherContext';
import { AlertOctagon, CheckCircle2, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export const AlertsPanel: React.FC = () => {
  const { weather, theme } = useWeather();

  if (!weather) return null;

  const { alerts } = weather;

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'Extreme':
        return {
          border: 'border-red-500/40 bg-red-500/5',
          text: 'text-red-400',
          badge: 'bg-red-500/10 text-red-500 border border-red-500/25',
        };
      case 'Severe':
        return {
          border: 'border-orange-500/40 bg-orange-500/5',
          text: 'text-orange-400',
          badge: 'bg-orange-500/10 text-orange-500 border border-orange-500/25',
        };
      case 'Moderate':
      default:
        return {
          border: 'border-luxury-gold/40 bg-luxury-gold/5',
          text: 'text-luxury-gold',
          badge: 'bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/25',
        };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className={`p-6 rounded-3xl border flex flex-col gap-4 transition-all duration-300 h-full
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
            Meteorological Alert Bulletin
          </h2>
          <p className="text-xs text-neutral-400 font-semibold">
            Active atmospheric hazards and advisories
          </p>
        </div>
        <ShieldAlert className="text-luxury-gold" size={18} />
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center">
        {alerts.length > 0 ? (
          <div className="flex flex-col gap-3">
            {alerts.map((alert, idx) => {
              const styles = getSeverityStyles(alert.severity);
              
              return (
                <div
                  key={`${alert.event}-${idx}`}
                  className={`p-4 rounded-2xl border flex flex-col gap-2.5 transition-all duration-300 ${styles.border} animate-pulse-slow`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertOctagon className={`shrink-0 ${styles.text}`} size={16} />
                      <span className={`text-sm font-extrabold ${styles.text}`}>
                        {alert.event}
                      </span>
                    </div>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${styles.badge}`}>
                      {alert.severity}
                    </span>
                  </div>

                  <p className={`text-[11px] leading-relaxed font-semibold ${theme === 'dark' ? 'text-neutral-300' : 'text-neutral-700'}`}>
                    {alert.description}
                  </p>

                  <div className="flex items-center justify-between mt-1 pt-2 border-t border-neutral-500/10 text-[10px] text-neutral-400 font-bold">
                    <span>Sender: {alert.sender}</span>
                    <span>Ends: {alert.ends}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-6 gap-3">
            <div className="p-3 rounded-full bg-green-500/10 text-green-500 border border-green-500/10 shadow-lg">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <span className={`text-sm font-extrabold ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
                Atmospheric System Stable
              </span>
              <p className="text-xs text-neutral-400 font-semibold mt-1">
                No active meteorological alerts or warnings detected for this sector.
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
