import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import API from "../services/api";
import { getUser } from "../utils/auth";
import BinMap from "../components/map/BinMap";
import MapFilters from "../components/map/MapFilters";
import useSocket from "../hooks/useSocket";
import "../components/map/Map.css";

const MapView = () => {
  const user = getUser();
  const [bins, setBins] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [showRoute, setShowRoute] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchBins = async () => {
    try {
      const res = await API.get("/bins/map-data");
      setBins(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // Fetch unread alert count so sidebar badge stays accurate on map page
  const fetchUnreadCount = async () => {
    try {
      const res = await API.get("/alerts/unread-count");
      setUnreadCount(res.data.count);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchBins();
    fetchUnreadCount();
  }, []);

  // Real-time — when worker updates a bin status,
  // update that bin's marker color instantly without full refetch
  useSocket({
    onBinUpdated: (data) => {
      setBins((prev) =>
        prev.map((b) =>
          b.id === data.bin_id
            ? { ...b, status: data.status, last_updated: data.last_updated }
            : b
        )
      );
    },
    // Keep sidebar badge in sync when new alerts arrive while on map page
    onNewAlert: () => {
      setUnreadCount((prev) => prev + 1);
    },
    onAlertResolved: () => {
      fetchUnreadCount();
    },
  });

  // Filter bins based on active filter
  const filteredBins =
    activeFilter === "all"
      ? bins
      : bins.filter((b) => b.status === activeFilter);

  // Count per status for filter badges
  const counts = {
    total: bins.length,
    empty: bins.filter((b) => b.status === "Empty").length,
    half:  bins.filter((b) => b.status === "Half").length,
    full:  bins.filter((b) => b.status === "Full").length,
  };

  const validBins = filteredBins.filter((b) => b.latitude && b.longitude);

  return (
    <MainLayout unreadCount={unreadCount}>
      <div className="map-page">

        {/* Header */}
        <div className="map-header">
          <div>
            <h2>Bin Map</h2>
            <p>
              {user?.role === "admin"
                ? `Showing ${validBins.length} of ${bins.length} bins`
                : `Your assigned bins — ${validBins.length} on map`}
            </p>
          </div>

          <MapFilters
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            counts={counts}
          />
        </div>

        {/* Map + side panel */}
        {validBins.length === 0 ? (
          <div className="map-empty">
            <p>
              {bins.length === 0
                ? "No bins found. Add bins with coordinates to see them on the map."
                : `No ${activeFilter !== "all" ? activeFilter : ""} bins to display.`}
            </p>
          </div>
        ) : (
          <div className="map-body">
            {/* Map */}
            <BinMap
              bins={filteredBins}
              showRoute={showRoute}
              userRole={user?.role}
            />

            {/* Right panel — legend + worker route */}
            <div className="map-sidebar">

              {/* Legend */}
              <div className="map-legend">
                <h4>Legend</h4>
                <div className="legend-item">
                  <span className="legend-dot" style={{ background: "#22c55e" }} />
                  Empty
                </div>
                <div className="legend-item">
                  <span className="legend-dot" style={{ background: "#f59e0b" }} />
                  Half Full
                </div>
                <div className="legend-item">
                  <span className="legend-dot" style={{ background: "#ef4444" }} />
                  Full
                </div>
              </div>

              {/* Worker route panel */}
              {user?.role === "worker" && validBins.length > 1 && (
                <div className="route-panel">
                  <h4>Collection Route</h4>
                  <button
                    className={`route-toggle ${showRoute ? "active" : ""}`}
                    onClick={() => setShowRoute((prev) => !prev)}
                  >
                    {showRoute ? "Hide Route" : "Show Route"}
                  </button>

                  {validBins.map((bin, index) => (
                    <div key={bin.id} className="route-stop">
                      <span className="stop-number">{index + 1}</span>
                      <div>
                        <strong>{bin.bin_name}</strong>
                        <br />
                        <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                          {bin.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </MainLayout>
  );
};

export default MapView;