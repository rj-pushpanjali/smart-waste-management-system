const getStatus = (fill) => {
  if (fill >= 80) return { label: "Full", color: "#ef4444" };
  if (fill >= 40) return { label: "Half", color: "#f59e0b" };
  return { label: "Empty", color: "#22c55e" };
};

const ActivityList = ({ activity }) => {
  return (
    <div className="activity-card">
      <h3>Recent Activity</h3>

      {activity.length === 0 ? (
        <p className="no-activity">
          No activity yet — update a bin status to see logs here
        </p>
      ) : (
        activity.map((a) => {
          const status = getStatus(a.fill_percentage);

          // FIX #6 — use Date API instead of fragile slice(11,16)
          // Works regardless of string format from backend
          const timeStr = a.recorded_at
            ? new Date(a.recorded_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "";

          return (
            <div key={a.id} className="activity-item">
              <span>
                <strong>{a.bin_name}</strong> updated to{" "}
                <strong style={{ color: status.color }}>{status.label}</strong>
              </span>
              <span className="activity-time">{timeStr}</span>
            </div>
          );
        })
      )}
    </div>
  );
};

export default ActivityList;