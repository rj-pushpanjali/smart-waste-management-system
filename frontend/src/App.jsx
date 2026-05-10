import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/Landing/LandingPage";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import ProtectedRoute from "./components/common/protectedRoute";
import Dashboard from "./pages/Dashboard";
import Bins from "./pages/Bins";
import Alerts from "./pages/Alerts";
import MapView from "./pages/MapView";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/bins"      element={<ProtectedRoute><Bins /></ProtectedRoute>} />
        <Route path="/alerts"    element={<ProtectedRoute><Alerts /></ProtectedRoute>} />
        <Route path="/map"       element={<ProtectedRoute><MapView /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;