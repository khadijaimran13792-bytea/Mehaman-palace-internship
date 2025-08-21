import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import "./verify.css";

const Verify = () => {
  const [status, setStatus] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const statusParam = queryParams.get("status");
    setStatus(statusParam);
  }, [location]);

  return (
    <div className="verify-page">
      <section className="verify-hero">
        <div className="container">
          <h1>Email Verification</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {status === "success" ? (
            <div className="verify-message success">
              <h2>✅ Your account has been verified!</h2>
              <p>You can now log in to your account.</p>
              <Link to="/login" className="btn">Go to Login</Link>
            </div>
          ) : status === "failed" ? (
            <div className="verify-message failed">
              <h2>❌ Verification failed</h2>
              <p>The verification link is invalid or expired.</p>
              <Link to="/register" className="btn">Register Again</Link>
            </div>
          ) : (
            <p>Checking verification status...</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Verify;
