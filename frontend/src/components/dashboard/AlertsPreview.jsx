const AlertsPreview = ({ alerts, onNavigate }) => {
  return (
    <div className="alerts-card">
      <div className="alerts-header">
        <h3>Alerts</h3>
        {alerts.length > 0 && (
          <span className="unread-badge">{alerts.length} unread</span>
        )}
      </div>

      {alerts.length === 0 ? (
        <p className="no-alerts">No new alerts</p>
      ) : (
        <>
          {alerts.slice(0, 3).map((a) => (
            <div key={a.id} className="alert-item unread">
              <span>{a.message}</span>
              <span className="alert-dot" />
            </div>
          ))}
          <button className="view-all-btn" onClick={onNavigate}>
            View All Alerts
          </button>
        </>
      )}
    </div>
  );
};

export default AlertsPreview;