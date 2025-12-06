import React, { useState, useEffect } from 'react';
import { Bell, Volume2, Send, AlertTriangle, CheckCircle, Filter, Users, TrendingUp } from 'lucide-react';

export default function Alerts() {
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('Flood');
  const [level, setLevel] = useState('Low');
  const [radius, setRadius] = useState(5);
  const [alerts, setAlerts] = useState([]);
  const [filterLevel, setFilterLevel] = useState('all');
  const [stats, setStats] = useState({ total: 0, high: 0, reached: 0 });

  useEffect(() => {
    // Update stats whenever alerts change
    const high = alerts.filter(a => a.level === 'High').length;
    const reached = alerts.reduce((sum, a) => sum + a.reached, 0);
    setStats({ total: alerts.length, high, reached });
  }, [alerts]);

  const playSound = () => {
    const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
    audio.play().catch(() => {});
  };

  const broadcastAlert = () => {
    if (!message.trim()) {
      alert('Please enter an alert message');
      return;
    }

    const reachedCount = Math.floor(Math.random() * 5000) + radius * 100;
    
    const newAlert = {
      id: Date.now(),
      message,
      category,
      level,
      radius,
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
      reached: reachedCount,
      status: 'active',
      responses: Math.floor(reachedCount * 0.15),
    };

    if (level === 'High') {
      playSound();
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    }

    setAlerts([newAlert, ...alerts]);
    setMessage('');
    
    // Show success notification
    showNotification('Alert broadcasted successfully!');
  };

  const showNotification = (text) => {
    // You could implement a toast notification here
    console.log(text);
  };

  const acknowledgeAlert = (id) => {
    setAlerts(alerts.map(a => 
      a.id === id ? { ...a, status: 'acknowledged' } : a
    ));
  };

  const deleteAlert = (id) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  const categoryData = {
    Flood: { icon: '🌊', color: '#3b82f6', bg: '#dbeafe' },
    Fire: { icon: '🔥', color: '#ef4444', bg: '#fee2e2' },
    Cyclone: { icon: '🌀', color: '#8b5cf6', bg: '#ede9fe' },
    Earthquake: { icon: '🌎', color: '#f59e0b', bg: '#fef3c7' },
  };

  const levelData = {
    Low: { color: '#22c55e', bg: '#dcfce7' },
    Medium: { color: '#f59e0b', bg: '#fef3c7' },
    High: { color: '#ef4444', bg: '#fee2e2' },
  };

  const filteredAlerts = filterLevel === 'all' 
    ? alerts 
    : alerts.filter(a => a.level === filterLevel);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <Volume2 size={40} color="#fff" />
          <div>
            <h1 style={styles.title}>Emergency Alert Broadcasting</h1>
            <p style={styles.subtitle}>Mass notification & public warning system</p>
          </div>
        </div>
      </div>

      {/* Stats Dashboard */}
      <div style={styles.statsGrid}>
        <StatCard icon={<Bell />} label="Total Alerts" value={stats.total} color="#3b82f6" />
        <StatCard icon={<AlertTriangle />} label="High Priority" value={stats.high} color="#ef4444" />
        <StatCard icon={<Users />} label="People Reached" value={stats.reached.toLocaleString()} color="#8b5cf6" />
        <StatCard icon={<TrendingUp />} label="Response Rate" value={alerts.length > 0 ? Math.round((stats.reached * 0.15 / stats.reached) * 100) + '%' : '0%'} color="#22c55e" />
      </div>

      <div style={styles.layout}>
        {/* Left Panel - Broadcast Control */}
        <div style={styles.leftPanel}>
          <div style={styles.controlCard}>
            <h2 style={styles.cardTitle}>
              <Send size={20} />
              <span>Broadcast New Alert</span>
            </h2>

            <div style={styles.formSection}>
              <label style={styles.label}>Alert Category</label>
              <div style={styles.categoryGrid}>
                {Object.keys(categoryData).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    style={{
                      ...styles.categoryBtn,
                      ...(category === cat ? {
                        background: categoryData[cat].bg,
                        borderColor: categoryData[cat].color,
                        color: categoryData[cat].color,
                      } : {})
                    }}
                  >
                    <span style={styles.categoryIcon}>{categoryData[cat].icon}</span>
                    <span>{cat}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.formSection}>
              <label style={styles.label}>Priority Level</label>
              <div style={styles.levelGrid}>
                {Object.keys(levelData).map(lvl => (
                  <button
                    key={lvl}
                    onClick={() => setLevel(lvl)}
                    style={{
                      ...styles.levelBtn,
                      ...(level === lvl ? {
                        background: levelData[lvl].bg,
                        borderColor: levelData[lvl].color,
                        color: levelData[lvl].color,
                        fontWeight: '700',
                      } : {})
                    }}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.formSection}>
              <label style={styles.label}>
                Broadcast Radius: <span style={styles.radiusValue}>{radius} km</span>
              </label>
              <input
                type="range"
                min="1"
                max="50"
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
                style={styles.slider}
              />
              <div style={styles.radiusLabels}>
                <span>1 km</span>
                <span>50 km</span>
              </div>
            </div>

            <div style={styles.formSection}>
              <label style={styles.label}>Alert Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter emergency alert message to broadcast to citizens..."
                style={styles.textarea}
                maxLength={280}
              />
              <div style={styles.charCount}>{message.length}/280</div>
            </div>

            <button onClick={broadcastAlert} style={styles.broadcastBtn}>
              <Volume2 size={20} />
              <span>Broadcast Alert</span>
            </button>
          </div>

          {/* Alert Preview */}
          {message && (
            <div style={styles.previewCard}>
              <h3 style={styles.previewTitle}>Preview</h3>
              <div style={{
                ...styles.previewAlert,
                borderLeftColor: levelData[level].color,
                background: levelData[level].bg,
              }}>
                <div style={styles.previewHeader}>
                  <span style={styles.previewIcon}>{categoryData[category].icon}</span>
                  <span style={styles.previewCategory}>{category}</span>
                  <span style={{...styles.previewLevel, color: levelData[level].color}}>
                    {level}
                  </span>
                </div>
                <p style={styles.previewMessage}>{message}</p>
                <div style={styles.previewFooter}>
                  <span>📍 {radius} km radius</span>
                  <span>≈ {(radius * 100).toLocaleString()} people</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Alert Feed */}
        <div style={styles.rightPanel}>
          <div style={styles.feedHeader}>
            <h2 style={styles.feedTitle}>Alert Feed ({filteredAlerts.length})</h2>
            <div style={styles.filterGroup}>
              <Filter size={18} />
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                style={styles.filterSelect}
              >
                <option value="all">All Levels</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>
          </div>

          <div style={styles.alertFeed}>
            {filteredAlerts.length === 0 ? (
              <div style={styles.emptyState}>
                <Bell size={48} color="#9ca3af" />
                <p>No alerts to display</p>
                <small>Create your first broadcast alert above</small>
              </div>
            ) : (
              filteredAlerts.map(alert => (
                <div
                  key={alert.id}
                  style={{
                    ...styles.alertCard,
                    borderLeftColor: levelData[alert.level].color,
                    opacity: alert.status === 'acknowledged' ? 0.6 : 1,
                  }}
                >
                  <div style={styles.alertHeader}>
                    <div style={styles.alertType}>
                      <span style={styles.alertIcon}>{categoryData[alert.category].icon}</span>
                      <span style={styles.alertCategory}>{alert.category}</span>
                    </div>
                    <div style={styles.alertMeta}>
                      {alert.status === 'active' && (
                        <span style={styles.liveBadge}>
                          <span style={styles.pulseDot}></span>
                          LIVE
                        </span>
                      )}
                      <span style={{
                        ...styles.levelBadge,
                        background: levelData[alert.level].bg,
                        color: levelData[alert.level].color,
                      }}>
                        {alert.level}
                      </span>
                    </div>
                  </div>

                  <p style={styles.alertMessage}>{alert.message}</p>

                  <div style={styles.alertStats}>
                    <div style={styles.stat}>
                      <Users size={16} color="#6b7280" />
                      <span>{alert.reached.toLocaleString()} reached</span>
                    </div>
                    <div style={styles.stat}>
                      <CheckCircle size={16} color="#6b7280" />
                      <span>{alert.responses} responses</span>
                    </div>
                    <div style={styles.stat}>
                      <span>📍 {alert.radius} km</span>
                    </div>
                  </div>

                  <div style={styles.alertFooter}>
                    <div style={styles.timestamp}>
                      🕐 {alert.time} • {alert.date}
                    </div>
                    <div style={styles.alertActions}>
                      {alert.status === 'active' && (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          style={styles.ackBtn}
                        >
                          <CheckCircle size={16} />
                          Acknowledge
                        </button>
                      )}
                      <button
                        onClick={() => deleteAlert(alert.id)}
                        style={styles.deleteBtn}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const StatCard = ({ icon, label, value, color }) => (
  <div style={styles.statCard}>
    <div style={{...styles.statIcon, backgroundColor: color + '20', color}}>
      {icon}
    </div>
    <div style={styles.statContent}>
      <div style={styles.statValue}>{value}</div>
      <div style={styles.statLabel}>{label}</div>
    </div>
  </div>
);

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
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
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
  statIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: '13px',
    color: '#6b7280',
    marginTop: '2px',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '450px 1fr',
    gap: '24px',
  },
  leftPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  controlCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
  },
  cardTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '20px',
    fontWeight: '600',
    marginBottom: '24px',
  },
  formSection: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '10px',
  },
  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '8px',
  },
  categoryBtn: {
    padding: '12px',
    background: '#f9fafb',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  categoryIcon: {
    fontSize: '20px',
  },
  levelGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px',
  },
  levelBtn: {
    padding: '10px',
    background: '#f9fafb',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s',
  },
  radiusValue: {
    color: '#3b82f6',
    fontWeight: '700',
  },
  slider: {
    width: '100%',
    height: '6px',
    borderRadius: '3px',
    outline: 'none',
    cursor: 'pointer',
  },
  radiusLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: '#9ca3af',
    marginTop: '6px',
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '14px',
    minHeight: '100px',
    resize: 'vertical',
    outline: 'none',
  },
  charCount: {
    textAlign: 'right',
    fontSize: '12px',
    color: '#9ca3af',
    marginTop: '4px',
  },
  broadcastBtn: {
    width: '100%',
    padding: '14px',
    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'transform 0.2s',
  },
  previewCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
  previewTitle: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '12px',
    color: '#6b7280',
  },
  previewAlert: {
    padding: '16px',
    borderRadius: '12px',
    borderLeft: '4px solid',
  },
  previewHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
  },
  previewIcon: {
    fontSize: '20px',
  },
  previewCategory: {
    fontSize: '14px',
    fontWeight: '600',
  },
  previewLevel: {
    marginLeft: 'auto',
    fontSize: '12px',
    fontWeight: '700',
  },
  previewMessage: {
    fontSize: '14px',
    lineHeight: '1.6',
    marginBottom: '12px',
  },
  previewFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: '#6b7280',
  },
  rightPanel: {
    display: 'flex',
    flexDirection: 'column',
  },
  feedHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  feedTitle: {
    fontSize: '22px',
    fontWeight: '600',
    color: '#fff',
  },
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(255,255,255,0.15)',
    padding: '8px 12px',
    borderRadius: '10px',
    color: '#fff',
  },
  filterSelect: {
    background: 'transparent',
    border: 'none',
    color: '#fff',
    fontSize: '14px',
    fontWeight: '500',
    outline: 'none',
    cursor: 'pointer',
  },
  alertFeed: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxHeight: 'calc(100vh - 380px)',
    overflowY: 'auto',
    paddingRight: '8px',
  },
  emptyState: {
    background: '#fff',
    borderRadius: '16px',
    padding: '60px 20px',
    textAlign: 'center',
    color: '#6b7280',
  },
  alertCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    borderLeft: '6px solid',
    transition: 'opacity 0.3s',
  },
  alertHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  alertType: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  alertIcon: {
    fontSize: '24px',
  },
  alertCategory: {
    fontSize: '16px',
    fontWeight: '600',
  },
  alertMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  liveBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    background: '#fee2e2',
    color: '#dc2626',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.5px',
  },
  pulseDot: {
    width: '6px',
    height: '6px',
    background: '#ef4444',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  },
  levelBadge: {
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
  },
  alertMessage: {
    fontSize: '15px',
    lineHeight: '1.6',
    color: '#374151',
    marginBottom: '16px',
  },
  alertStats: {
    display: 'flex',
    gap: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid #e5e7eb',
    marginBottom: '12px',
  },
  stat: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: '#6b7280',
  },
  alertFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timestamp: {
    fontSize: '13px',
    color: '#9ca3af',
  },
  alertActions: {
    display: 'flex',
    gap: '8px',
  },
  ackBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '6px 12px',
    background: '#dcfce7',
    color: '#16a34a',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  deleteBtn: {
    padding: '6px 12px',
    background: '#f3f4f6',
    color: '#6b7280',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
  },
};