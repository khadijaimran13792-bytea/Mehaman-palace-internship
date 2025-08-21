import React, { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import "./AdminLayout.css";

const AdminLayout = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  return (
    <div className="admin-layout">
      {/* Hamburger button */}
      <div
        className={`admin-hamburger ${isOpen ? "open" : ""}`}
        onClick={toggleSidebar}
      >
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* Sidebar */}
      <aside className={`admin-sidebar ${isOpen ? "open" : ""}`}>
        <h2>Admin Panel</h2>
        <nav>
          <ul>
            <li>
              <Link
                to="/admin/dashboard"
                className={location.pathname === "/admin/dashboard" ? "active" : ""}
                onClick={closeSidebar}
              >
                Dashboard
              </Link>
            </li>
            <li>
              <Link
                to="/admin/rooms"
                className={location.pathname === "/admin/rooms" ? "active" : ""}
                onClick={closeSidebar}
              >
                Rooms
              </Link>
            </li>
            <li>
              <Link
                to="/admin/employees"
                className={location.pathname === "/admin/employees" ? "active" : ""}
                onClick={closeSidebar}
              >
                Employees
              </Link>
            </li>
            <li>
              <Link
                to="/admin/bookings"
                className={location.pathname === "/admin/bookings" ? "active" : ""}
                onClick={closeSidebar}
              >
                Bookings
              </Link>
            </li>
            <li>
              <Link
                to="/admin/reviews"
                className={location.pathname === "/admin/reviews" ? "active" : ""}
                onClick={closeSidebar}
              >
                Reviews
              </Link>
            </li>
            <li>
              <Link to="/logout" onClick={closeSidebar}>
                Logout
              </Link>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && <div className="admin-overlay" onClick={closeSidebar}></div>}

      {/* Main Content */}
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
