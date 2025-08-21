// src/pages/ReviewForm.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ApiService from "../services/api"; 
import { useAuth } from "./AuthContext"; 
import "./Review.css";

const ReviewForm = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth(); 

  const [booking, setBooking] = useState(null);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");

  // ✅ Load booking + room details + check if review exists
  useEffect(() => {
    const fetchData = async () => {
      try {
        const bookingsRes = await ApiService.getBookings();
        const roomsRes = await ApiService.getRooms();
        const reviewsRes = await ApiService.request("/reviews");

        const foundBooking = bookingsRes.find(
          (b) => b.id === parseInt(bookingId)
        );
        setBooking(foundBooking);

        if (foundBooking) {
          const foundRoom = roomsRes.find((r) => r.id === foundBooking.room_id);
          setRoom(foundRoom);
        }

        // ✅ Check if user already reviewed this booking
        if (reviewsRes.some(
          (rev) =>
            rev.booking_id === parseInt(bookingId) &&
            rev.user_id === user?.id
        )) {
          setAlreadyReviewed(true);
        }

      } catch (err) {
        console.error("❌ Error loading booking/room:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [bookingId, user?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (alreadyReviewed) {
      alert("⚠️ You already submitted a review for this booking.");
      return;
    }

    try {
      const newReview = {
        user_id: user?.id,
        room_id: booking?.room_id,
        booking_id: parseInt(bookingId), // ✅ send booking_id
        rating,
        comment,
      };

      console.log("📤 Sending review:", newReview);

      const res = await ApiService.createReview(newReview);
      console.log("✅ Review saved:", res);

      alert("✅ Thank you for your review!");
      navigate("/dashboard");
    } catch (err) {
      console.error("❌ Error submitting review:", err);
      alert("Failed to submit review. Please try again.");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!booking || !room) return <p>Booking not found.</p>;

  return (
    <div className="review-form-page">
      <div className="review-hero">
        <div className="container">
          <h1>Write a Review</h1>
          <p>Share your experience and help others make informed decisions</p>
        </div>
      </div>

      <div className="container">
        <div className="review-form-container">
          <h2>Review Your Stay</h2>

          <div className="booking-info">
            <p>
              <strong>Room:</strong> {room.name} (No: {room.id})
            </p>
            <p>
              <strong>Guest:</strong> {user?.name}
            </p>
            <p>
              <strong>Booking ID:</strong> #{booking.id}
            </p>
          </div>

          {alreadyReviewed ? (
            <p className="reviewed-text">✅ You have already submitted a review for this booking.</p>
          ) : (
            <form onSubmit={handleSubmit} className="review-form">
              {/* Star Rating */}
              <div className="form-group">
                <label>Overall Rating:</label>
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHover(star)}
                      onMouseLeave={() => setHover(rating)}
                      className="star-button"
                    >
                      <span
                        className={`star ${
                          star <= (hover || rating) ? "active" : ""
                        }`}
                      >
                        ★
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment Box */}
              <div className="form-group">
                <label>Your Feedback:</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us about your experience..."
                  rows="4"
                  required
                />
              </div>

              <button type="submit" className="btn btn-submit">
                Submit Review
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewForm;
