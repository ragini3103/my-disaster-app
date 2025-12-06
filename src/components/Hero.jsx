// src/components/Hero.jsx
import React from "react";

export default function Hero() {
  return (
    <div style={styles.hero}>
      <div style={styles.overlay}></div>

      <div style={styles.content}>
        <h1 style={styles.heading}>AI-Powered Disaster Management System</h1>
        <p style={styles.text}>
          Predict disasters, coordinate rescue teams, and send alerts in real-time.
        </p>
      </div>
    </div>
  );
}

const styles = {
  hero: {
    position: "relative",
    height: "70vh",
    backgroundImage:
      "url(https://tse4.mm.bing.net/th/id/OIP.2c3_-8tbaXKOOGRn_XbdpgHaEJ?pid=Api&P=0&h=180)",
    backgroundSize: "cover",
    backgroundPosition: "center",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.55)", // dark overlay
  },

  content: {
    position: "relative",
    textAlign: "center",
    maxWidth: "700px",
    padding: "20px",
  },

  heading: {
    fontSize: "42px",
    fontWeight: "bold",
    marginBottom: "20px",
  },

  text: {
    fontSize: "20px",
    lineHeight: "1.6",
  },
};

