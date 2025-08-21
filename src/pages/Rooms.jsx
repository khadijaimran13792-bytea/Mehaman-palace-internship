// src/pages/Rooms.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ApiService from '../services/api';
import './Rooms.css';

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState(["All"]);
  const [selectedType, setSelectedType] = useState("All");
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [arrivalDate, setArrivalDate] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch rooms + types from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [roomsData, typesData] = await Promise.all([
          ApiService.getRooms(),
          ApiService.getRoomTypes()
        ]);

        setRooms(roomsData);
        // Extract type names from objects
        const typeNames = typesData.map(type => type.type_name || type.name || type);
        setRoomTypes(["All", ...typeNames]);
      } catch (err) {
        console.error("Failed to fetch rooms:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Fetch available rooms based on arrival date
  useEffect(() => {
    const fetchAvailableRooms = async () => {
      if (!arrivalDate) return; // If no filter applied, skip
      try {
        setLoading(true);
        const availableRooms = await ApiService.getAvailableRooms(arrivalDate);
        setRooms(availableRooms);
      } catch (err) {
        console.error("Failed to fetch available rooms:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAvailableRooms();
  }, [arrivalDate]);

  const filteredRooms = rooms.filter((room) => {
    const typeMatch = selectedType === "All" || room.type === selectedType;
    const priceMatch = room.price >= priceRange[0] && room.price <= priceRange[1];
    return typeMatch && priceMatch;
  });

  const handleResetFilters = () => {
    setSelectedType("All");
    setPriceRange([0, 500]);
    setArrivalDate("");
    // Reload all rooms
    ApiService.getRooms().then(setRooms).catch(console.error);
  };

  if (loading) return <p>Loading rooms...</p>;

  return (
    <div className="rooms-page">
      <section className="rooms-hero">
        <div className="container">
          <h1>Our Rooms</h1>
          <p>Find the perfect accommodation for your stay</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="rooms-layout">
            {/* Filters Sidebar */}
            <aside className="filters">
              <h3>Filter Rooms</h3>

              <div className="filter-group">
                <label>Room Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  {roomTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>
                  Price Range: PKR {priceRange[0]} - PKR {priceRange[1]}
                </label>
                <input
                  type="range"
                  min="0"
                  max="500"
                  value={priceRange[1]}
                  onChange={(e) =>
                    setPriceRange([priceRange[0], parseInt(e.target.value)])
                  }
                />
              </div>

              <div className="filter-group">
                <label>Arrival Date</label>
                <input
                  type="date"
                  value={arrivalDate}
                  onChange={(e) => setArrivalDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>

              <button className="btn" onClick={handleResetFilters}>
                Reset Filters
              </button>
            </aside>

            {/* Rooms Grid */}
            <div className="rooms-content">
              <div className="rooms-header">
                <h2>Available Rooms ({filteredRooms.length})</h2>
              </div>

              <div className="rooms-grid">
                {filteredRooms.length === 0 ? (
                  <p>No rooms match your filters.</p>
                ) : (
                  filteredRooms.map((room) => (
                    <div key={room.id} className="room-card">
                      <div className="room-image">
                        <img src={room.images?.[0]} alt={room.name} />
                      </div>
                      <div className="room-details">
                        <h3>{room.name}</h3>
                        <p className="room-type">{room.type}</p>
                        <p className="room-price">PKR {room.price}/night</p>
                        <p className="room-description">{room.description}</p>

                        <Link to={`/room/${room.id}`} className="btn">
                          View Details
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Rooms;
