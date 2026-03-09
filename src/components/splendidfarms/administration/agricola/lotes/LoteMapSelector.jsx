import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  useMapEvents,
  Marker,
  Popup,
} from "react-leaflet";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map as MapIcon,
  Trash2,
  RotateCcw,
  Check,
  MapPin,
  Ruler,
  Info,
  MousePointer,
  X,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix para iconos de Leaflet en Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

/**
 * Calcula el área de un polígono usando la fórmula de Shoelace
 * @param {Array} coords - Array de [lat, lng]
 * @returns {number} - Área en hectáreas
 */
const calcularAreaHectareas = (coords) => {
  if (!coords || coords.length < 3) return 0;

  // Convertir a metros usando proyección simple
  const toMeters = (lat, lng, refLat, refLng) => {
    const R = 6371000; // Radio de la Tierra en metros
    const dLat = ((lat - refLat) * Math.PI) / 180;
    const dLng = ((lng - refLng) * Math.PI) / 180;
    const x = dLng * R * Math.cos((refLat * Math.PI) / 180);
    const y = dLat * R;
    return { x, y };
  };

  const refLat = coords[0][0];
  const refLng = coords[0][1];

  // Convertir coordenadas a metros
  const points = coords.map(([lat, lng]) => toMeters(lat, lng, refLat, refLng));

  // Fórmula de Shoelace para calcular área
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }
  area = Math.abs(area) / 2;

  // Convertir m² a hectáreas (1 ha = 10,000 m²)
  return area / 10000;
};

/**
 * Calcula el centro de un polígono
 */
const calcularCentro = (coords) => {
  if (!coords || coords.length === 0) return null;

  const sumLat = coords.reduce((sum, [lat]) => sum + lat, 0);
  const sumLng = coords.reduce((sum, [, lng]) => sum + lng, 0);

  return {
    lat: sumLat / coords.length,
    lng: sumLng / coords.length,
  };
};

/**
 * Componente para capturar clicks en el mapa
 */
const MapClickHandler = ({ onMapClick, isDrawing }) => {
  useMapEvents({
    click: (e) => {
      if (isDrawing) {
        onMapClick([e.latlng.lat, e.latlng.lng]);
      }
    },
  });
  return null;
};

/**
 * Componente selector de mapa para definir polígonos de lotes
 */
export const LoteMapSelector = ({
  coordenadas = [],
  centroLat = null,
  centroLng = null,
  onChange,
  readonly = false,
  className = "",
}) => {
  const [points, setPoints] = useState(coordenadas || []);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [tipoMapa, setTipoMapa] = useState("satelital"); // "satelital" | "terreno" | "hibrido" | "calles"
  const mapRef = useRef(null);

  // Centro por defecto (Los Mochis, Sinaloa)
  const defaultCenter = [25.7922, -108.9939];
  const [mapCenter, setMapCenter] = useState(
    centroLat && centroLng ? [centroLat, centroLng] : defaultCenter,
  );

  // Sincronizar con props externas
  useEffect(() => {
    if (coordenadas && coordenadas.length > 0) {
      setPoints(coordenadas);
      const centro = calcularCentro(coordenadas);
      if (centro) {
        setMapCenter([centro.lat, centro.lng]);
      }
      // Notificar al padre el área calculada al montar con coordenadas existentes
      if (coordenadas.length >= 3 && onChange) {
        const area = calcularAreaHectareas(coordenadas);
        onChange({
          coordenadas,
          centroLat: centro?.lat,
          centroLng: centro?.lng,
          superficieCalculada: parseFloat(area.toFixed(4)),
        });
      }
    }
  }, []); // Solo al montar

  // Manejar click en el mapa
  const handleMapClick = useCallback(
    (latlng) => {
      if (readonly) return;

      const newPoints = [...points, latlng];
      setPoints(newPoints);

      // Calcular centro y área
      const centro = calcularCentro(newPoints);
      const area = calcularAreaHectareas(newPoints);

      onChange?.({
        coordenadas: newPoints,
        centroLat: centro?.lat,
        centroLng: centro?.lng,
        superficieCalculada: parseFloat(area.toFixed(4)),
      });
    },
    [points, readonly, onChange],
  );

  // Limpiar polígono
  const handleClear = () => {
    setPoints([]);
    onChange?.({
      coordenadas: [],
      centroLat: null,
      centroLng: null,
      superficieCalculada: null,
    });
  };

  // Eliminar último punto
  const handleUndo = () => {
    if (points.length === 0) return;

    const newPoints = points.slice(0, -1);
    setPoints(newPoints);

    const centro = newPoints.length > 0 ? calcularCentro(newPoints) : null;
    const area = calcularAreaHectareas(newPoints);

    onChange?.({
      coordenadas: newPoints,
      centroLat: centro?.lat,
      centroLng: centro?.lng,
      superficieCalculada:
        newPoints.length >= 3 ? parseFloat(area.toFixed(4)) : null,
    });
  };

  // Cerrar polígono (conectar último punto con el primero)
  const handleClosePolygon = () => {
    if (points.length < 3) return;
    setIsDrawing(false);
  };

  const areaCalculada = calcularAreaHectareas(points);
  const centro = calcularCentro(points);

  return (
    <div className={`relative ${className}`}>
      {/* Controles superiores */}
      <div className='absolute top-3 left-3 right-3 z-1000 flex items-center justify-between gap-2 pointer-events-none'>
        <div className='flex items-center gap-2 pointer-events-auto'>
          {!readonly && (
            <>
              <button
                type='button'
                onClick={() => setIsDrawing(!isDrawing)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg shadow-lg transition-all ${
                  isDrawing
                    ? "bg-green-600 text-white ring-2 ring-green-300"
                    : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                <MousePointer className='w-4 h-4' />
                <span className='text-sm font-medium'>
                  {isDrawing ? "Dibujando..." : "Dibujar"}
                </span>
              </button>

              {points.length > 0 && (
                <>
                  <button
                    type='button'
                    onClick={handleUndo}
                    className='p-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                    title='Deshacer último punto'
                  >
                    <RotateCcw className='w-4 h-4' />
                  </button>
                  <button
                    type='button'
                    onClick={handleClear}
                    className='p-2 bg-white dark:bg-gray-700 text-red-600 rounded-lg shadow-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors'
                    title='Limpiar todo'
                  >
                    <Trash2 className='w-4 h-4' />
                  </button>
                </>
              )}

              {points.length >= 3 && isDrawing && (
                <button
                  type='button'
                  onClick={handleClosePolygon}
                  className='flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg shadow-lg hover:bg-green-700 transition-colors'
                >
                  <Check className='w-4 h-4' />
                  <span className='text-sm font-medium'>Cerrar</span>
                </button>
              )}
            </>
          )}
        </div>

        {/* Info de área */}
        {points.length >= 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className='bg-white/95 backdrop-blur-sm rounded-lg shadow-lg px-4 py-2 pointer-events-auto'
          >
            <div className='flex items-center gap-3 text-sm'>
              <div className='flex items-center gap-1.5 text-green-700'>
                <Ruler className='w-4 h-4' />
                <span className='font-semibold'>
                  {areaCalculada.toFixed(4)} ha
                </span>
              </div>
              <div className='w-px h-4 bg-gray-300' />
              <div className='flex items-center gap-1.5 text-gray-600 dark:text-gray-400'>
                <MapPin className='w-4 h-4' />
                <span>{points.length} puntos</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Instrucciones */}
      <AnimatePresence>
        {showInstructions && !readonly && points.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className='absolute bottom-3 left-3 right-3 z-1000 bg-blue-50/95 backdrop-blur-sm border border-blue-200 dark:border-gray-700 rounded-xl p-4 shadow-lg'
          >
            <div className='flex items-start gap-3'>
              <div className='p-2 bg-blue-100 rounded-lg'>
                <Info className='w-5 h-5 text-blue-600' />
              </div>
              <div className='flex-1'>
                <h4 className='font-semibold text-blue-900 mb-1'>
                  ¿Cómo dibujar el lote?
                </h4>
                <ol className='text-sm text-blue-700 space-y-1'>
                  <li>
                    1. Haz clic en <strong>Dibujar</strong> para activar el modo
                    de dibujo
                  </li>
                  <li>
                    2. Haz clic en el mapa para agregar puntos del perímetro
                  </li>
                  <li>3. Agrega al menos 3 puntos para formar el polígono</li>
                  <li>
                    4. Haz clic en <strong>Cerrar</strong> para completar
                  </li>
                </ol>
              </div>
              <button
                type='button'
                onClick={() => setShowInstructions(false)}
                className='p-1 text-blue-400 hover:text-blue-600 transition-colors'
              >
                <X className='w-4 h-4' />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mapa */}
      <MapContainer
        center={mapCenter}
        zoom={15}
        ref={mapRef}
        className={`w-full h-[400px] rounded-xl overflow-hidden ${
          isDrawing ? "cursor-crosshair" : ""
        }`}
        style={{ zIndex: 1 }}
      >
        {/* Toggle de tipo de mapa */}
        <div className='absolute top-3 right-3 z-1000 bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden'>
          <button
            type='button'
            onClick={() => setTipoMapa("satelital")}
            className={`px-3 py-2 text-xs font-medium transition-colors ${
              tipoMapa === "satelital"
                ? "bg-green-600 text-white"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100"
            }`}
          >
            Satélite
          </button>
          <button
            type='button'
            onClick={() => setTipoMapa("calles")}
            className={`px-3 py-2 text-xs font-medium transition-colors ${
              tipoMapa === "calles"
                ? "bg-green-600 text-white"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100"
            }`}
          >
            Calles
          </button>
          <button
            type='button'
            onClick={() => setTipoMapa("terreno")}
            className={`px-3 py-2 text-xs font-medium transition-colors ${
              tipoMapa === "terreno"
                ? "bg-green-600 text-white"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100"
            }`}
          >
            Terreno
          </button>
          <button
            type='button'
            onClick={() => setTipoMapa("hibrido")}
            className={`px-3 py-2 text-xs font-medium transition-colors ${
              tipoMapa === "hibrido"
                ? "bg-green-600 text-white"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100"
            }`}
          >
            Híbrido
          </button>
        </div>

        {/* Capas de mapa según el tipo seleccionado */}
        {tipoMapa === "satelital" && (
          <>
            <TileLayer
              attribution='Tiles &copy; Esri'
              url='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
            />
            {/* Etiquetas de CartoDB con nombres de comunidades, ejidos y localidades */}
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url='https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png'
            />
          </>
        )}

        {tipoMapa === "terreno" && (
          <TileLayer
            attribution='Map data: &copy; OpenStreetMap, SRTM | Map style: &copy; OpenTopoMap'
            url='https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
          />
        )}

        {tipoMapa === "hibrido" && (
          <>
            <TileLayer
              attribution='Tiles &copy; Esri'
              url='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
            />
            <TileLayer
              attribution=''
              url='https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}'
              opacity={0.3}
            />
            {/* Etiquetas detalladas con comunidades y ejidos */}
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url='https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png'
            />
          </>
        )}

        {tipoMapa === "calles" && (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          />
        )}

        <MapClickHandler onMapClick={handleMapClick} isDrawing={isDrawing} />

        {/* Polígono */}
        {points.length >= 3 && (
          <Polygon
            positions={points}
            pathOptions={{
              color: "#16a34a",
              fillColor: "#22c55e",
              fillOpacity: 0.3,
              weight: 3,
            }}
          />
        )}

        {/* Marcadores de puntos */}
        {points.map((point, index) => (
          <Marker key={index} position={point}>
            <Popup>
              <div className='text-sm'>
                <strong>Punto {index + 1}</strong>
                <br />
                Lat: {point[0].toFixed(6)}
                <br />
                Lng: {point[1].toFixed(6)}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Marcador del centro */}
        {centro && points.length >= 3 && (
          <Marker
            position={[centro.lat, centro.lng]}
            icon={L.divIcon({
              className: "custom-center-marker",
              html: `<div style="background: #16a34a; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>`,
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            })}
          >
            <Popup>
              <div className='text-sm'>
                <strong>Centro del Lote</strong>
                <br />
                Lat: {centro.lat.toFixed(6)}
                <br />
                Lng: {centro.lng.toFixed(6)}
                <br />
                <span className='text-green-600 font-semibold'>
                  Área: {areaCalculada.toFixed(4)} ha
                </span>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Indicador de modo */}
      {isDrawing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className='absolute inset-0 pointer-events-none border-4 border-green-500 rounded-xl'
        />
      )}
    </div>
  );
};

export default LoteMapSelector;
