import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ApiService from '../services/api';
import { useAuth } from './AuthContext'; // 👈 import auth context
import './Booking.css';
import { redirect } from 'next/dist/server/api-utils';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth(); // 👈 get logged-in user
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    arrivalDate: '',
    departureDate: '',
    adults: 1,
    children: 0,
  });

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const data = await ApiService.request(`/rooms/${id}`);
        setRoom(data);
      } catch (err) {
        console.error('Error fetching room:', err);
        setError(err.message || 'Failed to fetch room');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!user) {
        alert("You must be logged in to make a booking.");
        return;
      }

      const bookingData = {
        customer_name: formData.fullName,
        customer_email: user.email, // 👈 always use logged-in email
        customer_contact: formData.phone,
        room_id: room.id,
        room_type: room.type_name || room.type,
        check_in: formData.arrivalDate,
        check_out: formData.departureDate,
      };

      console.log("Sending booking data:", bookingData);

      const response = await ApiService.createBooking(bookingData);
      console.log("Booking created:", response);
      
      // Calculate total amount based on nights
      const checkIn = new Date(formData.arrivalDate);
      const checkOut = new Date(formData.departureDate);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      const totalAmount = room.price * nights;
      
      // Pass booking data to payment page
      navigate('/payment', { 
        state: { 
          booking: response,
          room: room,
          amount: totalAmount,
          nights: nights,
          checkIn: formData.arrivalDate,
          checkOut: formData.departureDate
        } 
      });
    } catch (err) {
      console.error('Error creating booking:', err);
      alert('Failed to create booking.');
    }
  };

  if (loading) return <div>Loading room details...</div>;
  if (error) return <div>{error}</div>;
  if (!room) return <div>Room not found</div>;

  const images = Array.isArray(room.images)
    ? room.images
    : room.images
    ? JSON.parse(room.images)
    : ['/placeholder-room.jpg'];

  return (
    <div className="booking-page">
      <section className="booking-hero">
        <div className="container">
          <h1>Book {room.name}</h1>
          <p>Complete your reservation</p>
        </div>
      </section>

      <div className="booking-summary">
        <h3>Booking Summary</h3>
        <div className="summary-card">
          <img src={images[0]} alt={room.name} />
          <h4>{room.name}</h4>
          <p>{room.type_name || room.type}</p>
          <p>PKR {room.price}/night</p>
          <p>Max {room.maxGuests || room.max_guests} guests</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="booking-layout">
            <div className="booking-form">
              <h2>Guest Information</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* 👇 Email is auto-filled from logged in user */}
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={user?.email || ""}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Arrival Date</label>
                    <input
                      type="date"
                      name="arrivalDate"
                      value={formData.arrivalDate}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Departure Date</label>
                    <input
                      type="date"
                      name="departureDate"
                      value={formData.departureDate}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Adults</label>
                    <input
                      type="number"
                      name="adults"
                      min="1"
                      max={room.maxGuests || room.max_guests}
                      value={formData.adults}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Children</label>
                    <input
                      type="number"
                      name="children"
                      min="0"
                      value={formData.children}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <button type="submit" className="btn">
                  Proceed to Payment
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Booking;
