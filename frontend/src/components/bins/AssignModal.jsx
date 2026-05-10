import { useEffect, useState } from "react";
import API from "../../services/api";
import "./Bin.css";

const AssignModal = ({ binId, onClose, onAssigned }) => {
  const [workers, setWorkers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    try {
      const res = await API.get("/bins/workers");
      setWorkers(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleAssign = async () => {
    if (!selectedUser) {
      setError("Please select a worker.");
      return;
    }
    try {
      await API.post("/bins/assign", {
        user_id: selectedUser,
        bin_id: binId,
      });
      setError("");
      onClose();
      onAssigned();
    } catch (err) {
      // Show backend duplicate assignment error
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError("Error assigning bin. Try again.");
      }
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h3>Assign Bin to Worker</h3>

        <select
          onChange={(e) => { setSelectedUser(e.target.value); setError(""); }}
          value={selectedUser}
        >
          <option value="">Select Worker</option>
          {workers.map((w) => (
            <option key={w.id} value={w.id}>
              {w.username}
            </option>
          ))}
        </select>

        {error && (
          <p style={{ color: "#ef4444", fontSize: "13px", margin: "0 0 12px 0" }}>
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button onClick={onClose} className="close-btn">Cancel</button>
          <button onClick={handleAssign}>Assign</button>
        </div>
      </div>
    </div>
  );
};

export default AssignModal;