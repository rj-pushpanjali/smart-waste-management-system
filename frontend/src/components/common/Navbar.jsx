import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  return (
    <nav className="landing-nav">
      <div className="logo">Smart Waste</div>

      <div className="nav-links">
        <Link to="/login">Login</Link>
        <Link to="/register" className="register-btn">
          Register
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
