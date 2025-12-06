import React, { useState } from 'react';
import Footer from '../components/Footer';

export default function Prediction() {
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const getDisasterPrediction = async () => {
    if (!city.trim()) {
      alert('Please enter a city name');
      return;
    }

    setLoading(true);
    setData(null);

    try {
      // Get coordinates
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setData({ error: 'City not found' });
        setLoading(false);
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // Get weather data
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,precipitation,wind_speed_10m,relative_humidity_2m&daily=temperature_2m_max,precipitation_sum,wind_speed_10m_max&timezone=auto`
      );
      const weatherData = await weatherRes.json();

      // Get NASA events
      const nasaRes = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?limit=50');
      const nasaData = await nasaRes.json();

      // Find nearby disasters
      const nearby = nasaData.events.filter((ev) => {
        if (!ev.geometry || ev.geometry.length === 0) return false;
        const [lon, lat] = ev.geometry[0].coordinates;
        const distance = Math.sqrt((lat - latitude) ** 2 + (lon - longitude) ** 2);
        return distance < 10;
      });

      // Calculate risk scores
      const floodRisk = Math.min(
        (weatherData.current.precipitation || 0) * 10 +
        (weatherData.current.relative_humidity_2m || 0) * 0.5,
        100
      );
      
      const fireRisk = Math.min(
        (weatherData.current.temperature_2m > 35 ? 40 : 0) +
        (weatherData.current.relative_humidity_2m < 30 ? 30 : 0),
        100
      );
      
      const stormRisk = Math.min(
        (weatherData.current.wind_speed_10m || 0) * 3,
        100
      );

      const overallRisk = Math.round(
        (floodRisk + fireRisk + stormRisk) / 3 + nearby.length * 15
      );

      setData({
        city: name,
        country,
        lat: latitude,
        lon: longitude,
        weather: weatherData.current,
        risks: {
          overall: Math.min(overallRisk, 100),
          flood: Math.round(floodRisk),
          fire: Math.round(fireRisk),
          storm: Math.round(stormRisk)
        },
        nearbyDisasters: nearby
      });
    } catch (error) {
      setData({ error: 'Failed to fetch data. Please try again.' });
    }

    setLoading(false);
  };

  const getRiskColor = (score) => {
    if (score >= 70) return '#ef4444';
    if (score >= 40) return '#f59e0b';
    return '#22c55e';
  };

  const getRiskLevel = (score) => {
    if (score >= 70) return 'HIGH RISK';
    if (score >= 40) return 'MODERATE';
    return 'LOW RISK';
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <span style={styles.headerIcon}>📊</span>
          <div>
            <h1 style={styles.title}>AI Disaster Prediction</h1>
            <p style={styles.subtitle}>Real-time risk assessment powered by AI</p>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div style={styles.searchCard}>
        <div style={styles.searchWrapper}>
          <span style={styles.searchIcon}>📍</span>
          <input
            type="text"
            placeholder="Enter city name (e.g., Tokyo, New York, Mumbai)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && getDisasterPrediction()}
            style={styles.input}
          />
        </div>
        <button onClick={getDisasterPrediction} disabled={loading} style={styles.button}>
          {loading ? '⏳ Analyzing...' : '🔍 Predict Risk'}
        </button>
      </div>

      {/* Results */}
      {data && !data.error && (
        <div style={styles.results}>
          {/* Location Info */}
          <div style={styles.locationBar}>
            <span>📍</span>
            <span style={styles.locationText}>
              {data.city}, {data.country}
            </span>
          </div>

          {/* Overall Risk Score */}
          <div style={{...styles.riskCard, borderColor: getRiskColor(data.risks.overall)}}>
            <div style={styles.riskHeader}>
              <span style={{fontSize: '32px'}}>⚠️</span>
              <div>
                <div style={styles.riskLabel}>OVERALL RISK ASSESSMENT</div>
                <div style={{...styles.riskLevel, color: getRiskColor(data.risks.overall)}}>
                  {getRiskLevel(data.risks.overall)}
                </div>
              </div>
            </div>
            <div style={styles.scoreCircle}>
              <svg width="140" height="140">
                <circle
                  cx="70"
                  cy="70"
                  r="60"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="12"
                />
                <circle
                  cx="70"
                  cy="70"
                  r="60"
                  fill="none"
                  stroke={getRiskColor(data.risks.overall)}
                  strokeWidth="12"
                  strokeDasharray={`${data.risks.overall * 3.77} 377`}
                  strokeLinecap="round"
                  transform="rotate(-90 70 70)"
                />
                <text x="70" y="75" textAnchor="middle" fontSize="32" fontWeight="bold" fill={getRiskColor(data.risks.overall)}>
                  {data.risks.overall}
                </text>
                <text x="70" y="90" textAnchor="middle" fontSize="12" fill="#666">
                  Risk Score
                </text>
              </svg>
            </div>
          </div>

          {/* Tabs */}
          <div style={styles.tabs}>
            <button
              onClick={() => setActiveTab('overview')}
              style={{...styles.tab, ...(activeTab === 'overview' ? styles.activeTab : {})}}
            >
              📊 Overview
            </button>
            <button
              onClick={() => setActiveTab('details')}
              style={{...styles.tab, ...(activeTab === 'details' ? styles.activeTab : {})}}
            >
              📋 Detailed Analysis
            </button>
            <button
              onClick={() => setActiveTab('events')}
              style={{...styles.tab, ...(activeTab === 'events' ? styles.activeTab : {})}}
            >
              🌍 Active Events ({data.nearbyDisasters.length})
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div style={styles.grid}>
              <RiskCard
                icon="💧"
                title="Flood Risk"
                score={data.risks.flood}
                color={getRiskColor(data.risks.flood)}
              />
              <RiskCard
                icon="🔥"
                title="Fire Risk"
                score={data.risks.fire}
                color={getRiskColor(data.risks.fire)}
              />
              <RiskCard
                icon="🌪️"
                title="Storm Risk"
                score={data.risks.storm}
                color={getRiskColor(data.risks.storm)}
              />
            </div>
          )}

          {activeTab === 'details' && (
            <div style={styles.detailsCard}>
              <h3 style={styles.sectionTitle}>Current Weather Conditions</h3>
              <div style={styles.weatherGrid}>
                <WeatherItem icon="🌡️" label="Temperature" value={`${Math.round(data.weather.temperature_2m)}°C`} />
                <WeatherItem icon="💨" label="Humidity" value={`${data.weather.relative_humidity_2m}%`} />
                <WeatherItem icon="🌬️" label="Wind Speed" value={`${Math.round(data.weather.wind_speed_10m)} km/h`} />
                <WeatherItem icon="🌧️" label="Precipitation" value={`${data.weather.precipitation} mm`} />
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div style={styles.eventsContainer}>
              {data.nearbyDisasters.length === 0 ? (
                <div style={styles.noEvents}>
                  <span style={{fontSize: '48px'}}>☁️</span>
                  <p>No active disasters detected in this region</p>
                </div>
              ) : (
                data.nearbyDisasters.map((event, i) => (
                  <div key={i} style={styles.eventCard}>
                    <div style={styles.eventHeader}>
                      <span>⚠️</span>
                      <span style={styles.eventTitle}>{event.title}</span>
                    </div>
                    <div style={styles.eventCategory}>
                      {event.categories[0]?.title || 'Natural Disaster'}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {data?.error && (
        <div style={styles.errorCard}>
          <span style={{fontSize: '32px'}}>⚠️</span>
          <p style={styles.errorText}>{data.error}</p>
        </div>
      )}
    </div>
  );
}

const RiskCard = ({ icon, title, score, color }) => (
  <div style={styles.miniCard}>
    <div style={{...styles.iconCircle, backgroundColor: color + '20'}}>
      <span style={{fontSize: '28px'}}>{icon}</span>
    </div>
    <div style={styles.miniCardContent}>
      <div style={styles.miniCardTitle}>{title}</div>
      <div style={{...styles.miniCardScore, color}}>{score}%</div>
    </div>
    <div style={styles.progressBar}>
      <div style={{...styles.progressFill, width: `${score}%`, backgroundColor: color}} />
    </div>
  </div>
);

const WeatherItem = ({ icon, label, value }) => (
  <div style={styles.weatherItem}>
    <span style={{fontSize: '24px', marginBottom: '8px'}}>{icon}</span>
    <div style={styles.weatherLabel}>{label}</div>
    <div style={styles.weatherValue}>{value}</div>
  </div>
);

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #ceec24e3 0%, #4bf94bff 100%)',
    padding: '20px',
  },
  header: {
    background: 'rgba(255,255,255,0.1)',
    backdropFilter: 'blur(10px)',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
    border: '1px solid rgba(255,255,255,0.2)',
  },
  headerContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  headerIcon: {
    fontSize: '40px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#fff',
    margin: 0,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.9)',
    margin: '4px 0 0 0',
  },
  searchCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    marginBottom: '24px',
  },
  searchWrapper: {
    position: 'relative',
    marginBottom: '16px',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '20px',
  },
  input: {
    width: '100%',
    padding: '14px 14px 14px 44px',
    fontSize: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    outline: 'none',
    transition: 'border-color 0.3s',
  },
  button: {
    width: '100%',
    padding: '14px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  results: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  locationBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#fff',
    padding: '12px 16px',
    borderRadius: '12px',
    marginBottom: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    fontSize: '20px',
  },
  locationText: {
    fontSize: '18px',
    fontWeight: '600',
  },
  riskCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '32px',
    marginBottom: '24px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
    borderLeft: '6px solid',
  },
  riskHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '24px',
  },
  riskLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#6b7280',
    letterSpacing: '1px',
  },
  riskLevel: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginTop: '4px',
  },
  scoreCircle: {
    display: 'flex',
    justifyContent: 'center',
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    background: '#fff',
    padding: '8px',
    borderRadius: '12px',
    marginBottom: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
  tab: {
    flex: 1,
    padding: '12px',
    background: 'transparent',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.3s',
    fontSize: '14px',
  },
  activeTab: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px',
  },
  miniCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
  iconCircle: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '12px',
  },
  miniCardContent: {
    marginBottom: '12px',
  },
  miniCardTitle: {
    fontSize: '14px',
    color: '#6b7280',
    marginBottom: '4px',
  },
  miniCardScore: {
    fontSize: '28px',
    fontWeight: 'bold',
  },
  progressBar: {
    height: '6px',
    background: '#e5e7eb',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    transition: 'width 0.5s ease',
  },
  detailsCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '16px',
  },
  weatherGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px',
  },
  weatherItem: {
    padding: '16px',
    background: '#f9fafb',
    borderRadius: '8px',
    textAlign: 'center',
  },
  weatherLabel: {
    fontSize: '12px',
    color: '#6b7280',
    marginBottom: '4px',
  },
  weatherValue: {
    fontSize: '20px',
    fontWeight: 'bold',
  },
  eventsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  noEvents: {
    background: '#fff',
    borderRadius: '12px',
    padding: '48px',
    textAlign: 'center',
    color: '#6b7280',
  },
  eventCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    borderLeft: '4px solid #ef4444',
  },
  eventHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
    fontSize: '18px',
  },
  eventTitle: {
    fontSize: '16px',
    fontWeight: '600',
  },
  eventCategory: {
    display: 'inline-block',
    padding: '4px 12px',
    background: '#fee2e2',
    color: '#dc2626',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
  },
  errorCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '48px',
    textAlign: 'center',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
    maxWidth: '500px',
    margin: '0 auto',
  },
  errorText: {
    fontSize: '18px',
    color: '#6b7280',
    marginTop: '16px',
  },
};

