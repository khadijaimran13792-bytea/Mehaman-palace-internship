// src/components/Header.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../pages/AuthContext';  // ✅ useAuth hook
import './Header.css';

const Header = () => {
    const [isHovered, setIsHovered] = useState(false);
  const [isToggled, setIsToggled] = useState(false);
  const { user, logout } = useAuth();      // ✅ get user + logout from context
  const navigate = useNavigate();

  const handleToggle = () => {
    setIsToggled(!isToggled);
  };

  const handleLogout = () => {
    logout();           // clear auth
    navigate('/login'); // ✅ redirect to login page
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            <img src="/logo.jpg" alt="Mehman Palace Logo"/>
            <h1>Mehman Palace</h1>
          </Link>
          <button className="hamburger" onClick={handleToggle}>
            ☰
          </button>
          <nav className={`nav ${isToggled ? 'active' : ''}`}>
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/rooms" className="nav-link">Rooms</Link>
            <Link to="/contact" className="nav-link">Contact</Link>

            {user ? (
              <>
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
                 <button
                  onClick={handleLogout}
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  style={{
                    backgroundColor: "#853540", // hover color vs normal color
                    color: isHovered ? " #381318" : "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                    fontSize: "1rem",
                    transition: "background-color 0.3s ease"
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/register" className="nav-link">Register</Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
