// src/components/Features.jsx
import React, { useState } from "react";

export default function Features() {
  const [hovered, setHovered] = useState(null);

  const features = [
    {
      title: "AI Disaster Prediction",
      desc: "Advanced machine learning predicts disasters before they occur using real-time data.",
      color: "#6a5acd",
    },
    {
      title: "Rescue Map Tracking",
      desc: "Live tracking of rescue operations with GPS-enabled mapping and smart routing.",
      color: "#1e90ff",
    },
    {
      title: "Drone Surveillance",
      desc: "Autonomous drones monitor affected zones and send real-time visuals to command centers.",
      color: "#32cd32",
    },
    {
      title: "Citizen Alert System",
      desc: "Instant alerts sent to citizens with evacuation routes and safety instructions.",
      color: "#ff6b6b",
    },
  ];

  const cardStyle = (id, bg) => ({
    padding: "25px",
    borderRadius: "18px",
    background: bg,
    color: "white",
    cursor: "pointer",
    transition: "0.35s ease",
    transform: hovered === id ? "translateY(-10px) scale(1.03)" : "scale(1)",

    boxShadow:
      hovered === id
        ? "0 12px 25px rgba(0,0,0,0.35), 0 0 14px rgba(255,255,255,0.4)"
        : "0 6px 15px rgba(0,0,0,0.25)",

    border:
      hovered === id
        ? "2px solid rgba(255,255,255,0.7)"
        : "2px solid rgba(255,255,255,0.2)",
  });

  return (
    <div style={{ padding: "50px 40px" }}>
      <h2
        style={{
          textAlign: "center",
          marginBottom: "40px",
          fontSize: "32px",
          fontWeight: "bold",
        }}
      >
        🚀 Core Features
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "25px",
        }}
      >
        {features.map((item, index) => (
          <div
            key={index}
            style={cardStyle(index, item.color)}
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
          >
            <h3 style={{ marginBottom: "10px", fontSize: "22px" }}>
              {item.title}
            </h3>
            <p style={{ fontSize: "16px", lineHeight: "1.5" }}>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
