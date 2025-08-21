import React, { useEffect, useState } from "react";
import ApiService from "../../services/api"; // ✅ backend service
import "./adminreview.css";

function AdminReview() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const data = await ApiService.request("/reviews"); // ✅ fetch all reviews
      setReviews(data);
      setError(null);
    } catch (err) {
      console.error("❌ Failed to load reviews:", err);
      setError("Failed to load reviews. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <div className="loading-container"><p>Loading reviews...</p></div>;

  if (error)
    return <div className="error-container"><p>{error}</p></div>;

  return (
    <div className="admin-reviews">
      <h2>All Reviews</h2>

      <div className="table-wrapper">
        <table className="reviews-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Room</th>
              <th>Booking</th>
              <th>Rating ⭐</th>
              <th>Comment</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <tr key={review.id}>
                  <td>{review.id}</td>
                  <td>{review.user_id}</td>
                  <td>{review.room_id}</td>
                  <td>{review.booking_id}</td>
                  <td className="rating">{review.rating} / 5</td>
                  <td>{review.comment || "-"}</td>
                  <td>{new Date(review.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="no-data">
                  No reviews found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminReview;
