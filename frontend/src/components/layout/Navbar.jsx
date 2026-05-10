import { getUser } from "../../utils/auth";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const user = getUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="navbar">
      <div className="title">Smart Waste Management</div>

      <div className="user-section">
        <span>{user?.username}</span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
};

export default Navbar;