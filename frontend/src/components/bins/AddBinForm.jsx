import { useState } from "react";
import API from "../../services/api";
import "./Bin.css";

const AddBinForm = ({ onBinAdded }) => {
  const [form, setForm] = useState({
    bin_name: "",
    location: "",
    latitude: "",
    longitude: "",
    status: "Empty",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/bins/add", form);
      setForm({ bin_name: "", location: "", latitude: "", longitude: "", status: "Empty" });
      onBinAdded(); // refresh the list immediately
    } catch (err) {
      alert("Error adding bin");
    }
  };

  return (
    <div className="bin-card add-bin-form">
      <h3>Add New Bin</h3>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <input
            name="bin_name"
            placeholder="Bin Name"
            value={form.bin_name}
            onChange={handleChange}
            required
          />
          <input
            name="location"
            placeholder="Location"
            value={form.location}
            onChange={handleChange}
            required
          />
          <input
            name="latitude"
            placeholder="Latitude"
            value={form.latitude}
            onChange={handleChange}
            required
          />
          <input
            name="longitude"
            placeholder="Longitude"
            value={form.longitude}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-footer">
          <select name="status" value={form.status} onChange={handleChange}>
            <option>Empty</option>
            <option>Half</option>
            <option>Full</option>
          </select>
          <button type="submit" className="submit-btn">Add Bin</button>
        </div>
      </form>
    </div>
  );
};

export default AddBinForm;