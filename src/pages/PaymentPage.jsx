import React, { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useLocation ,useNavigate} from "react-router-dom";

const stripePromise = loadStripe("pk_test_51RyUZ9IoG1pwukA0MLw4KLgUWS1liSVw6zh2d9lC3yb4AIT0WMRZGaVXKMXq4c68Yjj0JSUHNDpfq9X5Vp0p8MHM00BCK5YtQY");

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const location = useLocation();
  const navigate = useNavigate();
  const { booking, room, amount, nights, checkIn, checkOut } = location.state || {};
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!amount || amount <= 0) {
      setError("Invalid amount. Please go back and complete your booking.");
      setLoading(false);
      return;
    }

    if (!stripe || !elements) {
      setError("Stripe has not loaded properly. Please refresh the page.");
      setLoading(false);
      return;
    }

    try {
      console.log("Creating payment intent for amount:", amount);
      
      // Convert amount to smallest currency unit (paise for PKR)
      const amountInPaise = Math.round(amount * 100);
      console.log("Amount in paise:", amountInPaise);

      const res = await fetch("http://localhost:4000/payment/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          amount: amountInPaise,
          currency: "pkr" 
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      console.log("Payment intent response:", data);

      if (!data.clientSecret) {
        throw new Error("No client secret received from server");
      }

      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: booking?.customer_name || "Guest",
            email: booking?.customer_email || "",
            phone: booking?.customer_contact || "",
          },
        },
      });

      console.log("Payment result:", result);

      if (result.error) {
        console.error("Payment failed:", result.error);
        setError(result.error.message || "Payment failed. Please try again.");
      } else {
        if (result.paymentIntent.status === "succeeded") {
          alert("✅ Payment successful! Your booking is confirmed.");
          navigate("/dashboard"); // Redirect to dashboard or booking confirmation page
          // Here you could redirect to a confirmation page
        }
      }
    } catch (error) {
      console.error("Payment error:", error);
      setError(error.message || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!amount) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h2>No booking data found</h2>
        <p>Please go back and complete your booking first.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
      <h2>Payment Details</h2>
      <div style={{ marginBottom: "20px", padding: "15px", border: "1px solid #ddd", borderRadius: "5px" }}>
        <h3>Booking Summary</h3>
        <p><strong>Room:</strong> {room?.name}</p>
        <p><strong>Type:</strong> {room?.type_name || room?.type}</p>
        <p><strong>Check-in:</strong> {checkIn}</p>
        <p><strong>Check-out:</strong> {checkOut}</p>
        <p><strong>Nights:</strong> {nights}</p>
        <p><strong>Total Amount:</strong> PKR {amount}</p>
      </div>
      
      {error && (
        <div style={{ 
          color: 'red', 
          backgroundColor: '#ffebee', 
          padding: '10px', 
          borderRadius: '5px', 
          marginBottom: '20px' 
        }}>
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "20px" }}>
          <CardElement options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
              invalid: {
                color: '#9e2146',
              },
            },
          }} />
        </div>
        <button 
          disabled={!stripe || loading} 
          type="submit" 
          style={{
            backgroundColor: loading ? "#cccccc" : "#007bff",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "5px",
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: "16px",
            width: "100%"
          }}
        >
          {loading ? "Processing..." : `Pay PKR ${amount}`}
        </button>
      </form>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  );
}
