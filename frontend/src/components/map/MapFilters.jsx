import "./Map.css";

const FILTERS = [
  { label: "All Bins",  value: "all",   color: "#3b82f6" },
  { label: "🟢 Empty", value: "Empty", color: "#22c55e" },
  { label: "🟡 Half",  value: "Half",  color: "#f59e0b" },
  { label: "🔴 Full",  value: "Full",  color: "#ef4444" },
];

const MapFilters = ({ activeFilter, onFilterChange, counts }) => {
  return (
    <div className="map-filters">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          className={`filter-btn ${activeFilter === f.value ? "active" : ""}`}
          style={activeFilter === f.value ? { borderColor: f.color, color: f.color } : {}}
          onClick={() => onFilterChange(f.value)}
        >
          {f.label}
          <span className="filter-count">
            {f.value === "all"
              ? counts.total
              : counts[f.value.toLowerCase()] ?? 0}
          </span>
        </button>
      ))}
    </div>
  );
};

export default MapFilters;