// src/components/Navbar.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const [hovered, setHovered] = useState(null);

  // Inject keyframes only once
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes gradientMove {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
    `;
    document.head.appendChild(style);
  }, []);

  // Button hover merge
  const getButtonStyle = (id) => ({
    ...styles.button,
    ...(hovered === id ? styles.buttonHover : {}),
  });

  return (
    <nav style={styles.nav}>
      <h1 style={styles.logo}>AI Disaster App</h1>

      <ul style={styles.menu}>
        <li>
          <Link
            to="/"
            style={getButtonStyle(1)}
            onMouseEnter={() => setHovered(1)}
            onMouseLeave={() => setHovered(null)}
          >
            Home
          </Link>
        </li>

        <li>
          <Link
            to="/prediction"
            style={getButtonStyle(2)}
            onMouseEnter={() => setHovered(2)}
            onMouseLeave={() => setHovered(null)}
          >
            AI Prediction
          </Link>
        </li>

        <li>
          <Link
            to="/rescue"
            style={getButtonStyle(3)}
            onMouseEnter={() => setHovered(3)}
            onMouseLeave={() => setHovered(null)}
          >
            Rescue Ops
          </Link>
        </li>

        <li>
          <Link
            to="/alerts"
            style={getButtonStyle(4)}
            onMouseEnter={() => setHovered(4)}
            onMouseLeave={() => setHovered(null)}
          >
            Alerts
          </Link>
        </li>
      </ul>
    </nav>
  );
}

const styles = {
  /* NAVBAR: Dark glass + animated violet gradient + neon edge */
  nav: {
    padding: "15px 35px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",

    background: "linear-gradient(120deg, #6a5acd, #836fff, #7b68ee, #9d8aff)",
    backgroundSize: "300% 300%",
    animation: "gradientMove 8s ease infinite",

    borderBottom: "1px solid rgba(255,255,255,0.15)",
    backdropFilter: "blur(10px)",

    boxShadow:
      "0 0 20px rgba(147,112,219,0.6), 0 0 10px rgba(0, 255, 255, 0.4)",

    position: "relative",
    zIndex: 10,
  },

  logo: {
    color: "white",
    fontSize: "24px",
    fontWeight: "bold",
    letterSpacing: "1px",
    textShadow: "0 0 10px rgba(0,255,255,0.6)",
  },

  menu: {
    display: "flex",
    gap: "15px",
    listStyle: "none",
  },

  /* BUTTON: Rounded pill + violet glow + neon hover */
  button: {
    padding: "10px 22px",
    borderRadius: "40px",
    fontWeight: "600",

    background: "rgba(255, 255, 255, 0.15)",
    color: "#ffffff",
    textDecoration: "none",

    border: "1px solid rgba(255,255,255,0.3)",
    backdropFilter: "blur(5px)",

    boxShadow: "0 4px 12px rgba(160,130,255,0.4)",
    transition: "0.3s ease",
  },

  buttonHover: {
    boxShadow:
      "0 0 12px rgba(160,130,255,0.8), 0 0 12px rgba(0,255,255,0.7)",
    transform: "scale(1.05)",
  },
};
