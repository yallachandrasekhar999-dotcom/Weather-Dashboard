import React from 'react';
import { 
  Sun, 
  Moon, 
  Cloud, 
  CloudRain, 
  CloudDrizzle, 
  CloudLightning, 
  Snowflake, 
  CloudSun, 
  CloudMoon
} from 'lucide-react';

interface WeatherIconProps {
  code: number;
  isNight?: boolean;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ 
  code, 
  isNight = false, 
  className = '', 
  size = 24 
}) => {
  // WeatherAPI conditions map:
  // 1000: Clear/Sunny
  // 1003: Partly Cloudy
  // 1006: Cloudy
  // 1009: Overcast
  // 1030: Mist
  // 1063: Patchy Rain
  // 1087: Thunderstorm
  // 1150-1201: Rain/Drizzle
  // 1210-1225: Snow

  const getIcon = () => {
    switch (code) {
      case 1000: // Sunny / Clear
        return isNight 
          ? <Moon size={size} className={`text-blue-300 animate-float ${className}`} /> 
          : <Sun size={size} className={`text-luxury-gold animate-spin-slow ${className}`} />;
      
      case 1003: // Partly Cloudy
        return isNight 
          ? <CloudMoon size={size} className={`text-indigo-200 animate-float ${className}`} /> 
          : <CloudSun size={size} className={`text-luxury-amber animate-float ${className}`} />;

      case 1006: // Cloudy
      case 1009: // Overcast
      case 1030: // Mist
        return <Cloud size={size} className={`text-gray-400 animate-pulse-slow ${className}`} />;

      case 1063: // Patchy rain
      case 1150: // Light drizzle
      case 1153:
      case 1180: // Light rain
      case 1183:
        return <CloudDrizzle size={size} className={`text-blue-400 animate-bounce ${className}`} />;

      case 1087: // Thunderstorm
      case 1273:
      case 1276:
        return <CloudLightning size={size} className={`text-amber-500 animate-pulse ${className}`} />;

      case 1210: // Patchy snow
      case 1213: // Light snow
      case 1219: // Moderate snow
      case 1225: // Heavy snow
        return <Snowflake size={size} className={`text-sky-100 animate-spin-slow ${className}`} />;

      default: // Fallback to Rain / Cloud depending on code
        if (code >= 1180 && code <= 1201) {
          return <CloudRain size={size} className={`text-blue-500 animate-bounce ${className}`} />;
        }
        return <Cloud size={size} className={`text-gray-400 ${className}`} />;
    }
  };

  return <div className="flex items-center justify-center">{getIcon()}</div>;
};
