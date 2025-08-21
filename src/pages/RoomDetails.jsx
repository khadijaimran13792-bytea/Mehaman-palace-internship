import React, { useState, useEffect } from 'react';
import { useParams, Link , useNavigate} from 'react-router-dom';
import ApiService from '../services/api';
import { useAuth } from './AuthContext';
import './RoomDetails.css';

const RoomDetails = () => {
  const { id } = useParams();
  const { user } = useAuth(); 
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
const handleBookNow = () => {
  if (user) {
    navigate(`/booking/${room.id}`);
  } else {
    alert("Please login to book a room.");
    navigate("/login");
  }
};
  useEffect(() => {
    const fetchRoomDetails = async () => {
      try {
        setLoading(true);
        const roomData = await ApiService.request(`/rooms/${id}`);
        setRoom(roomData);
        setSelectedImage(0); // Reset to first image when room loads
      } catch (err) {
        console.error("Error fetching room details:", err);
        setError(err.message || "Failed to load room details");
      } finally {
        setLoading(false);
      }
    };

    fetchRoomDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <h2>Loading room details...</h2>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error-container">
          <h2>Error Loading Room</h2>
          <p>{error}</p>
          <Link to="/rooms" className="btn">Back to Rooms</Link>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="container">
        <div className="error-container">
          <h1>Room Not Found</h1>
          <p>The requested room could not be found.</p>
          <Link to="/rooms" className="btn">Back to Rooms</Link>
        </div>
      </div>
    );
  }

  // Parse images if they're stored as JSON string
  const images = Array.isArray(room.images) ? room.images : 
                 (room.images ? JSON.parse(room.images) : ['/placeholder-room.jpg']);

  return (
    <div className="room-details-page">
      <section className="room-hero">
        <div className="container">
          <h1>{room.name || 'Room Details'}</h1>
          <p>{room.type_name || room.type || 'Standard Room'} • PKR {room.price || 0}/night</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="room-layout">
            {/* Image Gallery */}
            <div className="room-gallery">
              <div className="main-image">
                <img 
                  src={images[selectedImage] || '/placeholder-room.jpg'} 
                  alt={room.name || 'Room'} 
                  onError={(e) => {
                    e.target.src = '/placeholder-room.jpg';
                  }}
                />
              </div>
              {images.length > 1 && (
                <div className="thumbnail-gallery">
                  {images.map((image, index) => (
                    <img
                      key={index}
                      src={image || '/placeholder-room.jpg'}
                      alt={`${room.name || 'Room'} ${index + 1}`}
                      className={index === selectedImage ? 'active' : ''}
                      onClick={() => setSelectedImage(index)}
                      onError={(e) => {
                        e.target.src = '/placeholder-room.jpg';
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Room Information */}
            <div className="room-info1">
              <h2>{room.name || 'Room Details'}</h2>
              <p className="room-type">{room.type_name || room.type || 'Standard Room'}</p>
              <p className="price">PKR {room.price || 0}/night</p>
              
              <div className="room-specs">
                <div className="spec">
                  <span className="spec-label">Room Number:</span>
                  <span className="spec-value">{room.room_number || 'N/A'}</span>
                </div>
                {room.servant_name && (
                  <div className="spec">
                    <span className="spec-label">Servant Name:</span>
                    <span className="spec-value">{room.servant_name}</span>
                  </div>
                )}
                {room.servant_contact && (
                  <div className="spec">
                    <span className="spec-label">Servant Contact:</span>
                    <span className="spec-value">{room.servant_contact}</span>
                  </div>
                )}
                {room.available !== undefined && (
                  <div className="spec">
                    <span className="spec-label">Availability:</span>
                    <span className={`spec-value ${room.available ? 'available' : 'unavailable'}`}>
                      {room.available ? 'Available' : 'Booked'}
                    </span>
                  </div>
                )}
              </div>

              <div className="room-description">
                <h3>Description</h3>
                <p>{room.description || 'No description available for this room.'}</p>
              </div>

              {room.type_description && (
                <div className="room-type-description">
                  <h3>Room Type Details</h3>
                  <p>{room.type_description}</p>
                </div>
              )}
             <button onClick={handleBookNow} className="btn book-now">
              Book Now
            </button>

              
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RoomDetails;
