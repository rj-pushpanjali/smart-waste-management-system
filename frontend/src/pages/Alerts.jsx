import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import API from "../services/api";
import useSocket from "../hooks/useSocket";
import "./Alerts.css";

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState("all");

  const fetchAlerts = async () => {
    try {
      const res = await API.get("/alerts/");
      setAlerts(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  // Real-time refresh on socket events
  useSocket({
    onNewAlert: fetchAlerts,
    onAlertResolved: fetchAlerts,
  });

  const markRead = async (id) => {
    try {
      await API.put(`/alerts/read/${id}`);
      // Optimistic update — only changes THIS user's local state
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "read" } : a))
      );
    } catch (err) {
      console.log(err);
    }
  };

  const markAllRead = async () => {
    const unread = alerts.filter((a) => a.status === "unread");
    await Promise.all(unread.map((a) => API.put(`/alerts/read/${a.id}`)));
    setAlerts((prev) => prev.map((a) => ({ ...a, status: "read" })));
  };

  const deleteAlert = async (id) => {
    try {
      await API.delete(`/alerts/${id}`);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  const filtered = alerts.filter((a) => {
    if (filter === "unread") return a.status === "unread";
    if (filter === "read") return a.status === "read";
    return true;
  });

  const unreadCount = alerts.filter((a) => a.status === "unread").length;

  return (
    <MainLayout unreadCount={unreadCount}>
      <div className="alerts-page">

        <div className="alerts-page-header">
          <div>
            <h2>Alerts</h2>
            <p>{unreadCount} unread alert{unreadCount !== 1 ? "s" : ""}</p>
          </div>
          <div className="alerts-actions">
            <div className="filter-tabs">
              {["all", "unread", "read"].map((f) => (
                <button
                  key={f}
                  className={`tab-btn ${filter === f ? "active" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            {unreadCount > 0 && (
              <button className="mark-all-btn" onClick={markAllRead}>
                Mark All Read
              </button>
            )}
          </div>
        </div>

        <div className="alerts-list">
          {filtered.length === 0 ? (
            <div className="alerts-empty">
              <p>No {filter !== "all" ? filter : ""} alerts</p>
            </div>
          ) : (
            filtered.map((a) => (
              <div
                key={a.id}
                className={`alert-row ${a.status === "unread" ? "unread" : ""}`}
              >
                <div className="alert-row-left">
                  {a.status === "unread" && <span className="alert-dot" />}
                  <div>
                    <p className="alert-msg">{a.message}</p>
                    <p className="alert-meta">
                      {a.bin_name}&nbsp;·&nbsp;
                      {a.created_at
                        ? new Date(a.created_at).toLocaleString()
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="alert-row-actions">
                  {a.status === "unread" && (
                    <button className="read-btn" onClick={() => markRead(a.id)}>
                      Mark Read
                    </button>
                  )}
                  <button className="delete-btn" onClick={() => deleteAlert(a.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </MainLayout>
  );
};

export default Alerts;