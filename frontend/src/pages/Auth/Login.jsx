import { useState } from "react";
import "./Auth.css";
import API from "../../services/api";
import { saveToken, saveUser } from "../../utils/auth";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/login", form);

      saveToken(res.data.token);
      saveUser(res.data.user);

      // Set lastLogin timestamp for dashboard welcome card
      localStorage.setItem("lastLogin", new Date().toISOString());

      navigate("/dashboard");
    } catch (err) {
      if (err.response) {
        setError(err.response.data.error);
      } else {
        setError("Server not reachable");
      }
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-box" onSubmit={handleSubmit}>
        <h2>Login</h2>

        {error && <p className="error">{error}</p>}

        <label>Username</label>
        <input
          type="text"
          name="username"
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          onChange={handleChange}
          required
        />

        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default Login;