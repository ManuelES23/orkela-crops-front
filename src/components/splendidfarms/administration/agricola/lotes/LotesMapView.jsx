import React, { useState, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Layers,
  Eye,
  EyeOff,
  User,
  Ruler,
  Grid3X3,
  Info,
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

// Colores para diferentes productores
const COLORES_PRODUCTORES = [
  { fill: "#22c55e", stroke: "#16a34a" }, // verde
  { fill: "#3b82f6", stroke: "#2563eb" }, // azul
  { fill: "#f59e0b", stroke: "#d97706" }, // amber
  { fill: "#ef4444", stroke: "#dc2626" }, // rojo
  { fill: "#8b5cf6", stroke: "#7c3aed" }, // violeta
  { fill: "#ec4899", stroke: "#db2777" }, // rosa
  { fill: "#14b8a6", stroke: "#0d9488" }, // teal
  { fill: "#f97316", stroke: "#ea580c" }, // naranja
];

/**
 * Componente para ajustar la vista del mapa a los bounds
 */
const FitBounds = ({ bounds }) => {
  const map = useMap();

  React.useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [bounds, map]);

  return null;
};

/**
 * Vista de mapa con todos los lotes
 */
export const LotesMapView = ({
  lotes = [],
  onLoteClick,
  selectedLoteId = null,
  className = "",
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [filtroProductor, setFiltroProductor] = useState(null);
  const [hoveredLote, setHoveredLote] = useState(null);
  const [tipoMapa, setTipoMapa] = useState("satelital"); // "satelital" | "terreno" | "hibrido" | "calles"

  // Centro por defecto (Los Mochis, Sinaloa)
  const defaultCenter = [25.7922, -108.9939];

  // Obtener lista de productores únicos
  const productores = useMemo(() => {
    const map = new Map();
    lotes.forEach((lote) => {
      if (lote.productor && !map.has(lote.productor.id)) {
        map.set(lote.productor.id, lote.productor);
      }
    });
    return Array.from(map.values());
  }, [lotes]);

  // Asignar color a cada productor
  const colorPorProductor = useMemo(() => {
    const map = new Map();
    productores.forEach((prod, index) => {
      map.set(prod.id, COLORES_PRODUCTORES[index % COLORES_PRODUCTORES.length]);
    });
    return map;
  }, [productores]);

  // Filtrar lotes
  const lotesFiltrados = useMemo(() => {
    return lotes.filter((lote) => {
      if (!lote.coordenadas || lote.coordenadas.length < 3) return false;
      if (filtroProductor && lote.productor_id !== filtroProductor)
        return false;
      return true;
    });
  }, [lotes, filtroProductor]);

  // Calcular bounds para ajustar la vista
  const bounds = useMemo(() => {
    const allPoints = lotesFiltrados.flatMap((lote) => lote.coordenadas || []);
    if (allPoints.length === 0) return null;
    return allPoints;
  }, [lotesFiltrados]);

  // Calcular centro del mapa
  const mapCenter = useMemo(() => {
    if (!bounds || bounds.length === 0) return defaultCenter;
    const sumLat = bounds.reduce((sum, [lat]) => sum + lat, 0);
    const sumLng = bounds.reduce((sum, [, lng]) => sum + lng, 0);
    return [sumLat / bounds.length, sumLng / bounds.length];
  }, [bounds]);

  const totalLotesConMapa = lotes.filter(
    (l) => l.coordenadas && l.coordenadas.length >= 3,
  ).length;

  return (
    <motion.div
      layout
      className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden ${
        isExpanded ? "fixed inset-4 z-50" : ""
      } ${className}`}
    >
      {/* Header */}
      <div className='bg-linear-to-r from-green-600 to-emerald-600 p-4 flex items-center justify-between'>
        <div className='flex items-center gap-3 text-white'>
          <div className='p-2 bg-white/20 rounded-lg'>
            <MapIcon className='w-5 h-5' />
          </div>
          <div>
            <h3 className='font-semibold'>Mapa de Lotes</h3>
            <p className='text-sm text-green-100'>
              {lotesFiltrados.length} de {totalLotesConMapa} lotes con ubicación
            </p>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          {/* Toggle labels */}
          <button
            onClick={() => setShowLabels(!showLabels)}
            className={`p-2 rounded-lg transition-colors ${
              showLabels
                ? "bg-white/20 text-white"
                : "bg-white/10 text-white/60"
            }`}
            title={showLabels ? "Ocultar etiquetas" : "Mostrar etiquetas"}
          >
            {showLabels ? (
              <Eye className='w-5 h-5' />
            ) : (
              <EyeOff className='w-5 h-5' />
            )}
          </button>

          {/* Expand/Collapse */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className='p-2 bg-white/20 rounded-lg text-white hover:bg-white/30 transition-colors'
            title={isExpanded ? "Minimizar" : "Expandir"}
          >
            {isExpanded ? (
              <Minimize2 className='w-5 h-5' />
            ) : (
              <Maximize2 className='w-5 h-5' />
            )}
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className='p-3 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex flex-wrap items-center gap-2'>
        <span className='text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1'>
          <Layers className='w-4 h-4' />
          Filtrar:
        </span>
        <button
          onClick={() => setFiltroProductor(null)}
          className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
            !filtroProductor
              ? "bg-green-600 text-white"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 border border-gray-200 dark:border-gray-700"
          }`}
        >
          Todos
        </button>
        {productores.map((prod) => {
          const color = colorPorProductor.get(prod.id);
          return (
            <button
              key={prod.id}
              onClick={() =>
                setFiltroProductor(filtroProductor === prod.id ? null : prod.id)
              }
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center gap-2 ${
                filtroProductor === prod.id
                  ? "text-white"
                  : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 border border-gray-200 dark:border-gray-700"
              }`}
              style={
                filtroProductor === prod.id
                  ? { backgroundColor: color.stroke }
                  : {}
              }
            >
              <div
                className='w-3 h-3 rounded-full'
                style={{ backgroundColor: color.fill }}
              />
              {prod.nombre} {prod.apellido || ""}
            </button>
          );
        })}
      </div>

      {/* Mapa */}
      <div className={isExpanded ? "h-[calc(100%-140px)]" : "h-[500px]"}>
        <MapContainer
          center={mapCenter}
          zoom={totalLotesConMapa > 0 ? 14 : 12}
          className='w-full h-full'
          style={{ zIndex: 1 }}
        >
          {/* Toggle de tipo de mapa */}
          <div className='absolute top-3 right-3 z-1000 bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden'>
            <button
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
            <>
              {/* Mapa topográfico con detalles de terreno */}
              <TileLayer
                attribution='Map data: &copy; OpenStreetMap, SRTM | Map style: &copy; OpenTopoMap'
                url='https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
              />
            </>
          )}

          {tipoMapa === "hibrido" && (
            <>
              {/* Vista satélite con relieve y etiquetas */}
              <TileLayer
                attribution='Tiles &copy; Esri'
                url='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
              />
              {/* Capa de topografía semitransparente */}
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

          {bounds && bounds.length > 0 && <FitBounds bounds={bounds} />}

          {/* Mensaje si no hay lotes con ubicación */}
          {totalLotesConMapa === 0 && (
            <div className='absolute inset-0 z-500 flex items-center justify-center pointer-events-none'>
              <div className='bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-6 text-center max-w-sm pointer-events-auto'>
                <MapIcon className='w-12 h-12 text-gray-400 mx-auto mb-3' />
                <p className='font-medium text-gray-900 dark:text-white'>
                  No hay lotes con ubicación
                </p>
                <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                  Edita un lote y dibuja su área en el mapa para verlo aquí
                </p>
              </div>
            </div>
          )}

          {/* Renderizar polígonos de lotes */}
          {lotesFiltrados.map((lote) => {
            const color =
              colorPorProductor.get(lote.productor_id) ||
              COLORES_PRODUCTORES[0];
            const isSelected = selectedLoteId === lote.id;
            const isHovered = hoveredLote === lote.id;

            return (
              <React.Fragment key={lote.id}>
                <Polygon
                  positions={lote.coordenadas}
                  pathOptions={{
                    color: isSelected ? "#000" : color.stroke,
                    fillColor: color.fill,
                    fillOpacity: isSelected ? 0.5 : isHovered ? 0.4 : 0.25,
                    weight: isSelected ? 4 : 2,
                  }}
                  eventHandlers={{
                    click: () => onLoteClick?.(lote),
                    mouseover: () => setHoveredLote(lote.id),
                    mouseout: () => setHoveredLote(null),
                  }}
                >
                  <Popup>
                    <div className='min-w-[200px]'>
                      <div className='flex items-center gap-2 mb-2 pb-2 border-b border-gray-100 dark:border-gray-700'>
                        <span className='px-2 py-0.5 bg-green-600 text-white text-xs rounded-full font-mono font-bold'>
                          #{lote.numero_lote}
                        </span>
                        <span className='font-semibold text-gray-900 dark:text-white'>
                          {lote.nombre}
                        </span>
                      </div>

                      {lote.productor && (
                        <div className='flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2'>
                          <User className='w-4 h-4' />
                          <span>
                            {lote.productor.nombre}{" "}
                            {lote.productor.apellido || ""}
                          </span>
                        </div>
                      )}

                      <div className='flex items-center gap-4 text-sm'>
                        <div className='flex items-center gap-1 text-green-700'>
                          <Ruler className='w-4 h-4' />
                          <span className='font-medium'>
                            {lote.superficie_calculada
                              ? Number(lote.superficie_calculada).toFixed(2)
                              : lote.superficie || "N/A"}{" "}
                            ha
                          </span>
                        </div>
                        {lote.tipo_suelo && (
                          <span className='text-gray-500 dark:text-gray-400'>
                            {lote.tipo_suelo}
                          </span>
                        )}
                      </div>

                      {onLoteClick && (
                        <button
                          onClick={() => onLoteClick(lote)}
                          className='mt-3 w-full py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors'
                        >
                          Ver detalles
                        </button>
                      )}
                    </div>
                  </Popup>
                </Polygon>

                {/* Etiqueta del lote con nombre */}
                {showLabels && lote.centro_lat && lote.centro_lng && (
                  <Marker
                    position={[lote.centro_lat, lote.centro_lng]}
                    icon={L.divIcon({
                      className: "lote-label",
                      html: `
                          <div style="
                            background: white;
                            padding: 4px 8px;
                            border-radius: 6px;
                            font-size: 11px;
                            font-weight: 600;
                            color: ${color.stroke};
                            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                            white-space: nowrap;
                            border: 2px solid ${color.stroke};
                            text-align: center;
                            line-height: 1.3;
                          ">
                            <div style="font-weight: 700;">${lote.nombre}</div>
                            <div style="font-size: 9px; opacity: 0.8;">#${lote.numero_lote}${lote.zona_cultivo ? " · " + lote.zona_cultivo.nombre : ""}</div>
                          </div>
                        `,
                      iconSize: [120, 40],
                      iconAnchor: [60, 20],
                    })}
                  />
                )}
              </React.Fragment>
            );
          })}
        </MapContainer>
      </div>

      {/* Leyenda */}
      {totalLotesConMapa > 0 && productores.length > 1 && (
        <div className='p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'>
          <div className='flex flex-wrap items-center gap-4 text-sm'>
            <span className='font-medium text-gray-600 dark:text-gray-400'>Leyenda:</span>
            {productores.map((prod) => {
              const color = colorPorProductor.get(prod.id);
              const count = lotes.filter(
                (l) =>
                  l.productor_id === prod.id &&
                  l.coordenadas &&
                  l.coordenadas.length >= 3,
              ).length;
              return (
                <div key={prod.id} className='flex items-center gap-2'>
                  <div
                    className='w-4 h-4 rounded'
                    style={{
                      backgroundColor: color.fill,
                      border: `2px solid ${color.stroke}`,
                    }}
                  />
                  <span className='text-gray-700 dark:text-gray-300'>
                    {prod.nombre} ({count})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Backdrop para modo expandido */}
      {isExpanded && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className='fixed inset-0 bg-black/50 -z-10'
          onClick={() => setIsExpanded(false)}
        />
      )}
    </motion.div>
  );
};

export default LotesMapView;
