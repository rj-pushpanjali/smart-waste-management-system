import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import API from "../services/api";
import { getUser } from "../utils/auth";
import StatsCards from "../components/dashboard/StatsCards";
import BinChart from "../components/dashboard/BinChart";
import ActivityList from "../components/dashboard/ActivityList";
import AlertsPreview from "../components/dashboard/AlertsPreview";
import Toast from "../components/common/Toast";
import useSocket from "../hooks/useSocket";
import "./Dashboard.css";

const groupTrendData = (data) => {
  const grouped = {};
  data.forEach((d) => {
    if (!grouped[d.time]) grouped[d.time] = { time: d.time };
    grouped[d.time][d.bin_name] = d.fill;
  });
  return Object.values(grouped);
};

const Dashboard = () => {
  const user = getUser();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ total: 0, full: 0, half: 0, empty: 0 });
  const [activity, setActivity] = useState([]);
  const [rawTrend, setRawTrend] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedBin, setSelectedBin] = useState("all");
  const [toast, setToast] = useState(null);

  const fetchDashboard = async () => {
    try {
      const [statsRes, activityRes, trendRes, alertsRes] = await Promise.all([
        API.get("/dashboard/stats"),
        API.get("/dashboard/activity"),
        API.get("/dashboard/trend"),
        API.get("/alerts/preview"),
      ]);
      setStats(statsRes.data);
      setActivity(activityRes.data);
      setRawTrend(trendRes.data);
      setAlerts(alertsRes.data);
    } catch (err) {
      console.log("Dashboard fetch error:", err);
    }
  };

  const fetchAlertsOnly = async () => {
    try {
      const res = await API.get("/alerts/preview");
      setAlerts(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 10000);
    return () => clearInterval(interval);
  }, []);

  // WebSocket — instant update when alert fires
  useSocket({
    onNewAlert: (data) => {
      setToast(data.message);
      fetchAlertsOnly();
    },
    onAlertResolved: fetchAlertsOnly,
  });

  if (!user) return null;

  const lastLogin = localStorage.getItem("lastLogin")
    ? new Date(localStorage.getItem("lastLogin")).toLocaleString()
    : "First login";

  const binNames = [...new Set(rawTrend.map((d) => d.bin_name).filter(Boolean))];
  const filteredRaw = selectedBin === "all"
    ? rawTrend
    : rawTrend.filter((d) => d.bin_name === selectedBin);
  const chartData = groupTrendData(filteredRaw);
  const activeLines = selectedBin === "all" ? binNames : [selectedBin];
  const unreadCount = alerts.length; // preview only returns unread

  return (
    <MainLayout unreadCount={unreadCount}>
      <div className="dashboard">

        <div className="welcome-card">
          <div>
            <h2>Welcome, {user.username} 👋</h2>
            <p>Last login: {lastLogin}</p>
          </div>
          <span className={`role-badge ${user.role}`}>{user.role}</span>
        </div>

        <StatsCards stats={stats} />

        <div className="middle">
          <BinChart
            data={chartData}
            binNames={binNames}
            activeLines={activeLines}
            selectedBin={selectedBin}
            onBinChange={setSelectedBin}
            rawTrend={rawTrend}
          />
          <AlertsPreview
            alerts={alerts}
            onNavigate={() => navigate("/alerts")}
          />
        </div>

        <ActivityList activity={activity} />

        <div className="dash-actions">
          <button onClick={() => navigate("/bins")}>Manage Bins</button>
          <button className="secondary" onClick={() => navigate("/alerts")}>
            View Alerts
            {unreadCount > 0 && (
              <span className="btn-badge">{unreadCount}</span>
            )}
          </button>
        </div>

      </div>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </MainLayout>
  );
};

export default Dashboard;