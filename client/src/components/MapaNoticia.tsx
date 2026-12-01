import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';

// Fix clásico de Leaflet con bundlers (Vite): los íconos por defecto apuntan a
// rutas relativas que el bundler no reescribe, así que los importamos directamente.
import iconoUrl from 'leaflet/dist/images/marker-icon.png';
import iconoSombra from 'leaflet/dist/images/marker-shadow.png';

const ICONO_MARCADOR = new L.Icon({
  iconUrl: iconoUrl,
  shadowUrl: iconoSombra,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

interface MapaNoticiaProps {
  latitud: number;
  longitud: number;
  /** Nombre de la ubicación para el popup del marcador */
  ubicacion?: string;
}

/**
 * Mapa interactivo de la noticia con teselas de OpenStreetMap (sin llave).
 * Se centra en las coordenadas y muestra un marcador con su popup.
 * Uso: <MapaNoticia latitud={n.latitud} longitud={n.longitud} ubicacion={n.ubicacion_nombre} />
 */
export const MapaNoticia = ({ latitud, longitud, ubicacion }: MapaNoticiaProps) => (
  <MapContainer
    // La posición inicial de Leaflet solo se aplica al montar: la key fuerza a
    // re-montar el mapa cuando cambian las coordenadas (p. ej. de una noticia a otra).
    key={`${latitud},${longitud}`}
    center={[latitud, longitud]}
    zoom={12}
    scrollWheelZoom={false}
    className="h-64 w-full rounded-xl z-0"
  >
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
    <Marker position={[latitud, longitud]} icon={ICONO_MARCADOR}>
      <Popup>{ubicacion || 'Ubicación de la noticia'}</Popup>
    </Marker>
  </MapContainer>
);
