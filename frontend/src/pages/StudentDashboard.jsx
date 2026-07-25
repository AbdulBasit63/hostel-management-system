import React, { useContext, useEffect, useState } from "react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const fetchApplications = async () => {
    try {
      const res = await api.get("/applications/my");
      setApplications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/applications", { message });
      setSuccess("Application submitted successfully!");
      setMessage("");
      fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to apply");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const hasActiveApplication = applications.some(
    (a) => a.status === "pending" || a.status === "approved"
  );

  return (
    <div>
      <div className="navbar">
        <h2>Hostel Management — Student Panel</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>
      <div className="container">
        <div className="card">
          <h3>Welcome, {user?.name}</h3>
          <p>Reg No: {user?.regNumber || "N/A"} | Email: {user?.email}</p>
        </div>

        {!hasActiveApplication && (
          <div className="card">
            <h3>Apply for Hostel Room</h3>
            {error && <p className="error-msg">{error}</p>}
            {success && <p className="success-msg">{success}</p>}
            <form onSubmit={handleApply}>
              <textarea
                placeholder="Any message/preference for the warden (optional)"
                rows="3"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button className="primary-btn" type="submit">Submit Application</button>
            </form>
          </div>
        )}

        <div className="card">
          <h3>My Applications</h3>
          {applications.length === 0 ? (
            <p>No applications submitted yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Room Allotted</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                    <td><span className={`badge ${app.status}`}>{app.status}</span></td>
                    <td>{app.roomAssigned ? `${app.roomAssigned.roomNumber} (Block ${app.roomAssigned.block})` : "-"}</td>
                    <td>{app.remarks || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
