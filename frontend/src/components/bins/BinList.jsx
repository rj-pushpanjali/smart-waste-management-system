import { useState } from "react";
import API from "../../services/api";
import AssignModal from "./AssignModal";
import "./Bin.css";

const BinList = ({ user, bins, onStatusUpdate, onAssigned }) => {
  const [selectedBin, setSelectedBin] = useState(null);

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/bins/update/${id}`, { status });
      onStatusUpdate();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="bin-card">
      <h2>All Bins</h2>

      <table className="bin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Location</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {bins.length === 0 ? (
            <tr>
              <td colSpan="4">
                <div className="empty">No bins available</div>
              </td>
            </tr>
          ) : (
            bins.map((bin) => (
              <tr key={bin.id}>
                <td>{bin.bin_name}</td>
                <td>{bin.location}</td>
                <td>
                  <span className={`badge ${bin.status}`}>
                    {bin.status}
                  </span>
                </td>

                {/* Role check uses optional chaining — safe even if user is null */}
                {user?.role === "admin" ? (
                  <td>
                    <button
                      className="assign-btn"
                      onClick={() => setSelectedBin(bin.id)}
                    >
                      Assign
                    </button>
                  </td>
                ) : (
                  <td>
                    <select
                      value={bin.status}
                      onChange={(e) => updateStatus(bin.id, e.target.value)}
                    >
                      <option>Empty</option>
                      <option>Half</option>
                      <option>Full</option>
                    </select>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {selectedBin && (
        <AssignModal
          binId={selectedBin}
          onClose={() => setSelectedBin(null)}
          onAssigned={onAssigned}
        />
      )}
    </div>
  );
};

export default BinList;