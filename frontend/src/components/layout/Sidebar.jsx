import { Link, useLocation } from "react-router-dom";
import "./Sidebar.css";

const Sidebar = ({ unreadCount = 0 }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <div className="sidebar">
      <h2 className="logo">Smart Waste</h2>

      <nav>
        <Link to="/dashboard" className={isActive("/dashboard") ? "active" : ""}>
          Dashboard
        </Link>

        <Link to="/bins" className={isActive("/bins") ? "active" : ""}>
          Bins
        </Link>

        <Link to="/map" className={isActive("/map") ? "active" : ""}>
          Map
        </Link>

        <Link
          to="/alerts"
          className={`alerts-link ${isActive("/alerts") ? "active" : ""}`}
        >
          Alerts
          {unreadCount > 0 && (
            <span className="sidebar-badge">{unreadCount}</span>
          )}
        </Link>
      </nav>
    </div>
  );
};

export default Sidebar;