import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { useWeather } from '../context/WeatherContext';
import { Map, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';

// Helper component to handle flying to new coordinates when city changes
const ChangeMapView: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 10, {
      duration: 1.5,
    });
  }, [center, map]);
  return null;
};

export const WeatherMap: React.FC = () => {
  const { weather, theme } = useWeather();

  if (!weather) return null;

  const { location, current } = weather;
  const center: [number, number] = [location.lat, location.lon];

  // Dynamic Map Tiles based on dark/light mode
  const tileUrl =
    theme === 'dark'
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  const tileAttribution =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.28 }}
      className={`p-6 rounded-3xl border flex flex-col gap-4 transition-all duration-300 h-[380px]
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
            Radar Positioning & Satellite
          </h2>
          <p className="text-xs text-neutral-400 font-semibold">
            Geographical station locator map
          </p>
        </div>
        <Map className="text-luxury-gold" size={18} />
      </div>

      {/* Map Element */}
      <div className="flex-1 rounded-2xl overflow-hidden border border-neutral-500/10 relative z-10 shadow-inner">
        <MapContainer
          center={center}
          zoom={10}
          zoomControl={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer attribution={tileAttribution} url={tileUrl} />
          
          <ChangeMapView center={center} />

          <CircleMarker
            center={center}
            radius={10}
            fillColor="#D4AF37"
            color="#FACC15"
            weight={2.5}
            fillOpacity={0.6}
          >
            <Popup>
              <div className="text-xs font-sans text-neutral-900 leading-normal">
                <p className="font-bold flex items-center gap-1">
                  <Navigation size={10} className="fill-luxury-gold/20 text-luxury-gold" />
                  {location.name} Station
                </p>
                <p className="font-medium text-neutral-600 mt-0.5">
                  Temp: {current.temp_c}°C ({current.condition.text})
                </p>
                <p className="text-[10px] text-neutral-400">
                  Coords: {location.lat.toFixed(4)}°, {location.lon.toFixed(4)}°
                </p>
              </div>
            </Popup>
          </CircleMarker>
        </MapContainer>
      </div>
    </motion.div>
  );
};
