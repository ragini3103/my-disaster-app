// src/pages/Home.jsx
import React from "react";
import Hero from "../components/Hero";
import Features from "../components/Features";
import MapSection from "../components/MapSection";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <MapSection />
      <Footer />
    </>
  );
}
