import React, { useContext, useEffect, useState } from "react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [applications, setApplications] = useState([]);
  const [roomForm, setRoomForm] = useState({ roomNumber: "", block: "A", capacity: 2 });
  const [selectedRoom, setSelectedRoom] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchRooms = async () => {
    const res = await api.get("/rooms");
    setRooms(res.data);
  };

  const fetchApplications = async () => {
    const res = await api.get("/applications");
    setApplications(res.data);
  };

  useEffect(() => {
    fetchRooms();
    fetchApplications();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/rooms", roomForm);
      setSuccess("Room added successfully!");
      setRoomForm({ roomNumber: "", block: "A", capacity: 2 });
      fetchRooms();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add room");
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!window.confirm("Delete this room?")) return;
    await api.delete(`/rooms/${id}`);
    fetchRooms();
  };

  const handleDecision = async (appId, status) => {
    setError("");
    setSuccess("");
    try {
      const roomId = selectedRoom[appId];
      if (status === "approved" && !roomId) {
        setError("Please select a room before approving");
        return;
      }
      await api.put(`/applications/${appId}`, { status, roomId });
      setSuccess(`Application ${status}`);
      fetchApplications();
      fetchRooms();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div>
      <div className="navbar">
        <h2>Hostel Management — Admin/Warden Panel</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>
      <div className="container">
        <div className="card">
          <h3>Welcome, {user?.name} (Admin/Warden)</h3>
        </div>

        {error && <p className="error-msg">{error}</p>}
        {success && <p className="success-msg">{success}</p>}

        <div className="card">
          <h3>Add New Room</h3>
          <form onSubmit={handleAddRoom} className="form-row">
            <input
              placeholder="Room Number"
              value={roomForm.roomNumber}
              onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
              required
            />
            <input
              placeholder="Block"
              value={roomForm.block}
              onChange={(e) => setRoomForm({ ...roomForm, block: e.target.value })}
            />
            <input
              type="number"
              min="1"
              placeholder="Capacity"
              value={roomForm.capacity}
              onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
              required
            />
            <button className="primary-btn" type="submit" style={{ width: "150px" }}>Add Room</button>
          </form>
        </div>

        <div className="card">
          <h3>All Rooms</h3>
          <table>
            <thead>
              <tr>
                <th>Room No.</th>
                <th>Block</th>
                <th>Capacity</th>
                <th>Occupants</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
                <tr key={room._id}>
                  <td>{room.roomNumber}</td>
                  <td>{room.block}</td>
                  <td>{room.occupants.length} / {room.capacity}</td>
                  <td>{room.occupants.map((o) => o.name).join(", ") || "-"}</td>
                  <td>
                    <button className="action-btn reject-btn" onClick={() => handleDeleteRoom(room._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>Student Applications</h3>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Message</th>
                <th>Status</th>
                <th>Allot Room</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app._id}>
                  <td>{app.student?.name}<br /><small>{app.student?.email}</small></td>
                  <td>{app.message || "-"}</td>
                  <td><span className={`badge ${app.status}`}>{app.status}</span></td>
                  <td>
                    {app.status === "pending" ? (
                      <select
                        onChange={(e) =>
                          setSelectedRoom({ ...selectedRoom, [app._id]: e.target.value })
                        }
                        defaultValue=""
                      >
                        <option value="" disabled>Select room</option>
                        {rooms
                          .filter((r) => r.occupants.length < r.capacity)
                          .map((r) => (
                            <option key={r._id} value={r._id}>
                              {r.roomNumber} (Block {r.block}) - {r.occupants.length}/{r.capacity}
                            </option>
                          ))}
                      </select>
                    ) : (
                      app.roomAssigned ? `${app.roomAssigned.roomNumber}` : "-"
                    )}
                  </td>
                  <td>
                    {app.status === "pending" && (
                      <>
                        <button className="action-btn approve-btn" onClick={() => handleDecision(app._id, "approved")}>Approve</button>
                        <button className="action-btn reject-btn" onClick={() => handleDecision(app._id, "rejected")}>Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
