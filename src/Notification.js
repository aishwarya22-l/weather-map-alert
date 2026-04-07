import React, { useState, useEffect } from "react";
import "./Notification.css"; // Import the CSS file

const Notification = () => {
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Simulating time-based notifications
    const now = new Date();
    const hour = now.getHours();

    if (hour < 10) {
      setMessage("🌡️ Cold morning ahead! Charge your phone to 100% overnight.");
    } else if (hour > 14) {
      setMessage("🔥 Hot afternoon expected! Avoid charging during peak heat.");
    }
  }, []);

  return (
    message && (
      <div className="notification">
        <p>{message}</p>
      </div>
    )
  );
};

export default Notification;
