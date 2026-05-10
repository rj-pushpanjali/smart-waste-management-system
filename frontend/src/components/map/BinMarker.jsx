import { Marker, Popup } from "react-leaflet";
import L from "leaflet";

// Color per status — matches badge colors used everywhere in the app
const STATUS_COLORS = {
  Empty: "#22c55e",
  Half:  "#f59e0b",
  Full:  "#ef4444",
};

const createIcon = (status) => {
  const color = STATUS_COLORS[status] || "#64748b";

  return L.divIcon({
    className: "",
    html: `
      <div style="
        width: 22px;
        height: 22px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 6px rgba(0,0,0,0.35);
      "></div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -14],
  });
};

const BinMarker = ({ bin }) => {
  const { latitude, longitude, bin_name, location, status, last_updated, assigned_worker } = bin;

  if (!latitude || !longitude) return null;

  const formattedTime = last_updated
    ? new Date(last_updated).toLocaleString()
    : "N/A";

  return (
    <Marker position={[latitude, longitude]} icon={createIcon(status)}>
      <Popup minWidth={200}>
        <div style={{ fontSize: "13px", lineHeight: "1.7" }}>
          <strong style={{ fontSize: "14px", display: "block", marginBottom: "6px" }}>
            {bin_name}
          </strong>
          <span>📍 {location}</span><br />
          <span>
            🟢 Status:{" "}
            <strong
              style={{
                color: STATUS_COLORS[status] || "#333",
              }}
            >
              {status}
            </strong>
          </span><br />
          {assigned_worker && (
            <><span>👷 Worker: {assigned_worker}</span><br /></>
          )}
          <span style={{ color: "#94a3b8", fontSize: "11px" }}>
            🕐 {formattedTime}
          </span>
        </div>
      </Popup>
    </Marker>
  );
};

export default BinMarker;