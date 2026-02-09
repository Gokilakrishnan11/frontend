import React from 'react';
import './Navbar.css';

function Navbar({ onLogout }) {
  const username = localStorage.getItem('username') || 'User';

  const handleLogout = () => {
    localStorage.clear();
    if (onLogout) {
      onLogout();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <h2 className="navbar-logo">🏢 Asset Manager</h2>
      </div>

      <div className="navbar-right">
        <div className="navbar-search">
          <input type="text" placeholder="🔍 Search..." />
        </div>

        <div className="navbar-notifications">
          <button className="notification-btn">
            🔔
            <span className="notification-badge">3</span>
          </button>
        </div>

        <div className="navbar-user">
          <div className="user-avatar">{username.charAt(0).toUpperCase()}</div>
          <div className="user-info">
            <span className="user-name">{username.toUpperCase()}</span>
            <span className="user-role">Admin</span>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">🚪</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;