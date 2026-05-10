import Navbar from "../../components/common/Navbar";
import "./Landing.css";

import adminImg from "../../assets/images/admin.jpeg";
import workerImg from "../../assets/images/worker.jpeg";
import bgImg from "../../assets/images/cleaning-bg.jpeg";

import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div
      className="landing"
      style={{ backgroundImage: `url(${bgImg})` }}
    >
      <div className="overlay"></div>

      <Navbar />

      <div className="landing-content">
        <h1>Smart Waste Management System</h1>
        <p>Optimizing waste collection with data-driven insights</p>

        <div className="role-card-container">
          {/* Admin Card */}
          <div className="role-card">
            <img src={adminImg} alt="admin" />
            <h3>Admin Login</h3>
            <p>Manage bins, assign workers, and monitor system activity</p>
            <button onClick={() => navigate("/login")}>Login</button>
            <span className="link" onClick={() => navigate("/register")}>
              New admin? Register
            </span>
          </div>

          {/* Worker Card */}
          <div className="role-card">
            <img src={workerImg} alt="worker" />
            <h3>Worker Login</h3>
            <p>Update bin status and manage assigned tasks</p>
            <button onClick={() => navigate("/login")}>Login</button>
            <span className="link" onClick={() => navigate("/register")}>
              New worker? Register
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
