// AdminRooms.jsx
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminRooms.css";

const AdminRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newRoom, setNewRoom] = useState({
    name: "",
    room_type_id: "",
    price: "",
    description: "",
    room_number: "",
    servant_name: "",
    servant_contact: "",
  });

  // Fetch rooms + types
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        const [roomsData, typesData] = await Promise.all([
          api.getRooms(),
          api.getRoomTypes(),
        ]);
        setRooms(roomsData);
        setRoomTypes(typesData);
      } catch (err) {
        console.error("❌ Error fetching rooms:", err);
        setError("Failed to load rooms.");
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  // Handle input fields
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewRoom((prev) => ({ ...prev, [name]: value }));
  };

  // Add new room
  const handleAddRoom = async (e) => {
    e.preventDefault();
    try {
      const createdRoom = await api.createRoom(newRoom);
      setRooms((prev) => [...prev, createdRoom]);

      // Reset form
      setNewRoom({
        name: "",
        room_type_id: "",
        price: "",
        description: "",
        room_number: "",
        servant_name: "",
        servant_contact: "",
      });
    } catch (err) {
      console.error("❌ Error adding room:", err);
      setError("Failed to add room.");
    }
  };

  // Delete room
  const handleDeleteRoom = async (id) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;

    try {
      await api.deleteRoom(id);
      setRooms((prev) => prev.filter((room) => room.id !== id));
    } catch (err) {
      console.error("❌ Error deleting room:", err);
      setError("Failed to delete room.");
    }
  };

  if (loading) return <div className="admin-rooms">⏳ Loading rooms...</div>;
  if (error) return <div className="admin-rooms error">{error}</div>;

  return (
    <div className="rooms-admin">
      {/* Top Bar */}
      <div className="rooms-admin__bar">
        <h2>Manage Rooms</h2>
      </div>

      {/* Add Room Form */}
      <div className="rooms-table__wrap">
        <form className="add-room-form" onSubmit={handleAddRoom}>
          <h3>Add New Room</h3>
          <input
            type="text"
            name="name"
            placeholder="Room Name"
            value={newRoom.name}
            onChange={handleInputChange}
            required
          />
          <select
            name="room_type_id"
            value={newRoom.room_type_id}
            onChange={handleInputChange}
            required
          >
            <option value="">Select Room Type</option>
            {roomTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.type_name}
              </option>
            ))}
          </select>
          <input
            type="number"
            name="price"
            placeholder="Price per night"
            value={newRoom.price}
            onChange={handleInputChange}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            value={newRoom.description}
            onChange={handleInputChange}
            required
          />
          <input
            type="text"
            name="room_number"
            placeholder="Room No."
            value={newRoom.room_number}
            onChange={handleInputChange}
            required
          />
          <input
            type="text"
            name="servant_name"
            placeholder="Servant Name"
            value={newRoom.servant_name}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="servant_contact"
            placeholder="Servant Contact"
            value={newRoom.servant_contact}
            onChange={handleInputChange}
          />

          <button type="submit" className="btn primary">
             Add Room
          </button>
        </form>
      </div>

      {/* Rooms List */}
      <h2>All Rooms</h2>
      <div className="rooms-table__wrap">
        <table className="rooms-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Price</th>
              <th>Room No.</th>
              <th>Servant</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rooms.length > 0 ? (
              rooms.map((room) => (
                <tr key={room.id}>
                  <td>{room.name}</td>
                  <td>{room.type_name}</td>
                  <td>PKR {room.price}</td>
                  <td>{room.room_number}</td>
                  <td>{room.servant_name || "-"}</td>
                  <td>
                    <button
                      className="btn danger small"
                      onClick={() => handleDeleteRoom(room.id)}
                    >
                       Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No rooms found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminRooms;
