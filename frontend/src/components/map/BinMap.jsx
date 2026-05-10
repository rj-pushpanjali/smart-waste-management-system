import { MapContainer, TileLayer, Polyline } from "react-leaflet";
import BinMarker from "./BinMarker";
import "leaflet/dist/leaflet.css";
import "./Map.css";

// Default center — India. Adjusts automatically via bin coordinates.
const DEFAULT_CENTER = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;

const BinMap = ({ bins, showRoute, userRole }) => {
  // If bins have coordinates, center map on first valid bin
  const validBins = bins.filter((b) => b.latitude && b.longitude);

  const center =
    validBins.length > 0
      ? [validBins[0].latitude, validBins[0].longitude]
      : DEFAULT_CENTER;

  const zoom = validBins.length > 0 ? 13 : DEFAULT_ZOOM;

  // Worker route — polyline connecting assigned bins in order
  const routeCoords = validBins.map((b) => [b.latitude, b.longitude]);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className="map-container"
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Render one marker per bin */}
      {validBins.map((bin) => (
        <BinMarker key={bin.id} bin={bin} />
      ))}

      {/* Worker route polyline — only for worker role when showRoute is on */}
      {showRoute && userRole === "worker" && routeCoords.length > 1 && (
        <Polyline
          positions={routeCoords}
          pathOptions={{
            color: "#3b82f6",
            weight: 3,
            dashArray: "8 6",
            opacity: 0.75,
          }}
        />
      )}
    </MapContainer>
  );
};

export default BinMap;