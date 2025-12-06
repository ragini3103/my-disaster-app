import React, { useState, useEffect } from 'react';
import { Ambulance, Radio, MapPin, Clock, Users, AlertCircle, CheckCircle, Navigation } from 'lucide-react';

export default function RescueOps() {
  const [requests, setRequests] = useState([]);
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [type, setType] = useState('medical');
  const [activeRequest, setActiveRequest] = useState(null);
  const [liveUpdates, setLiveUpdates] = useState([]);

  // Simulate live updates
  useEffect(() => {
    if (requests.length > 0) {
      const interval = setInterval(() => {
        const updates = [
          'Unit responding to location...',
          'ETA updated to 8 minutes',
          'Team on site',
          'Patient stabilized',
          'Returning to base'
        ];
        
        const randomUpdate = updates[Math.floor(Math.random() * updates.length)];
        const timestamp = new Date().toLocaleTimeString();
        
        setLiveUpdates(prev => [{
          text: randomUpdate,
          time: timestamp,
          id: Date.now()
        }, ...prev].slice(0, 5));
      }, 8000);

      return () => clearInterval(interval);
    }
  }, [requests]);

  const createRequest = () => {
    if (!location.trim() || !details.trim()) {
      alert('Please fill all fields');
      return;
    }

    const severity = Math.floor(Math.random() * 100);
    const newRequest = {
      id: Date.now(),
      location,
      details,
      type,
      severity,
      status: 'pending',
      time: new Date().toLocaleTimeString(),
      eta: Math.floor(Math.random() * 15) + 5,
      assignedTeam: getTeamByType(type)
    };

    setRequests([newRequest, ...requests]);
    setActiveRequest(newRequest);
    setLocation('');
    setDetails('');
  };

  const getTeamByType = (type) => {
    const teams = {
      medical: { name: 'Ambulance Unit Alpha', icon: '🚑', distance: '1.2 km' },
      fire: { name: 'Fire Brigade Delta', icon: '🚒', distance: '2.8 km' },
      rescue: { name: 'Rescue Team Bravo', icon: '🛟', distance: '3.5 km' },
      police: { name: 'Police Unit Charlie', icon: '🚓', distance: '1.8 km' }
    };
    return teams[type];
  };

  const updateStatus = (id, newStatus) => {
    setRequests(requests.map(r => 
      r.id === id ? { ...r, status: newStatus } : r
    ));
  };

  const getSeverityColor = (severity) => {
    if (severity >= 70) return '#ef4444';
    if (severity >= 40) return '#f59e0b';
    return '#22c55e';
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      dispatched: '#3b82f6',
      arrived: '#8b5cf6',
      completed: '#22c55e'
    };
    return colors[status] || '#6b7280';
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <Radio size={32} color="#fff" />
          <div>
            <h1 style={styles.title}>Emergency Dispatch Center</h1>
            <p style={styles.subtitle}>Real-time rescue coordination system</p>
          </div>
        </div>
        <div style={styles.statsBar}>
          <StatBadge icon={<Ambulance size={18} />} label="Active" value={requests.filter(r => r.status !== 'completed').length} color="#3b82f6" />
          <StatBadge icon={<CheckCircle size={18} />} label="Resolved" value={requests.filter(r => r.status === 'completed').length} color="#22c55e" />
          <StatBadge icon={<Clock size={18} />} label="Avg Response" value="6 min" color="#8b5cf6" />
        </div>
      </div>

      <div style={styles.layout}>
        {/* Left Panel - Create Request */}
        <div style={styles.leftPanel}>
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>New Emergency Request</h2>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>Emergency Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} style={styles.select}>
                <option value="medical">🚑 Medical Emergency</option>
                <option value="fire">🚒 Fire Emergency</option>
                <option value="rescue">🛟 Rescue Operation</option>
                <option value="police">🚓 Police Assistance</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Location</label>
              <div style={styles.inputWrapper}>
                <MapPin size={18} color="#9ca3af" style={styles.inputIcon} />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter precise location..."
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Emergency Details</label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe the situation in detail..."
                style={styles.textarea}
              />
            </div>

            <button onClick={createRequest} style={styles.dispatchButton}>
              <Radio size={20} />
              <span>Dispatch Emergency Unit</span>
            </button>
          </div>

          {/* Live Updates Feed */}
          <div style={styles.card}>
            <h3 style={styles.feedTitle}>
              <span style={styles.liveDot}></span>
              Live Updates
            </h3>
            <div style={styles.feed}>
              {liveUpdates.length === 0 ? (
                <p style={styles.noUpdates}>Waiting for updates...</p>
              ) : (
                liveUpdates.map(update => (
                  <div key={update.id} style={styles.updateItem}>
                    <div style={styles.updateDot}></div>
                    <div>
                      <div style={styles.updateText}>{update.text}</div>
                      <div style={styles.updateTime}>{update.time}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Panel - Active Requests */}
        <div style={styles.rightPanel}>
          <h2 style={styles.sectionTitle}>Active Operations ({requests.length})</h2>
          
          <div style={styles.requestsList}>
            {requests.length === 0 ? (
              <div style={styles.emptyState}>
                <AlertCircle size={48} color="#9ca3af" />
                <p>No active emergency requests</p>
              </div>
            ) : (
              requests.map(req => (
                <div
                  key={req.id}
                  onClick={() => setActiveRequest(req)}
                  style={{
                    ...styles.requestCard,
                    borderColor: activeRequest?.id === req.id ? '#3b82f6' : '#e5e7eb'
                  }}
                >
                  <div style={styles.requestHeader}>
                    <div style={styles.requestType}>
                      <span style={styles.typeIcon}>{getTeamByType(req.type).icon}</span>
                      <span style={styles.typeName}>{req.type.toUpperCase()}</span>
                    </div>
                    <div style={{...styles.statusBadge, backgroundColor: getStatusColor(req.status) + '20', color: getStatusColor(req.status)}}>
                      {req.status}
                    </div>
                  </div>

                  <div style={styles.requestLocation}>
                    <MapPin size={14} color="#6b7280" />
                    <span>{req.location}</span>
                  </div>

                  <p style={styles.requestDetails}>{req.details}</p>

                  <div style={styles.requestMeta}>
                    <div style={styles.severityBar}>
                      <span style={styles.severityLabel}>Severity</span>
                      <div style={styles.severityTrack}>
                        <div style={{...styles.severityFill, width: `${req.severity}%`, backgroundColor: getSeverityColor(req.severity)}}></div>
                      </div>
                      <span style={{...styles.severityValue, color: getSeverityColor(req.severity)}}>{req.severity}%</span>
                    </div>
                  </div>

                  <div style={styles.requestFooter}>
                    <div style={styles.teamInfo}>
                      <Users size={14} />
                      <span>{req.assignedTeam.name}</span>
                    </div>
                    <div style={styles.eta}>
                      <Navigation size={14} />
                      <span>ETA: {req.eta} min</span>
                    </div>
                  </div>

                  <div style={styles.actionButtons}>
                    {req.status === 'pending' && (
                      <button onClick={(e) => { e.stopPropagation(); updateStatus(req.id, 'dispatched'); }} style={styles.actionBtn}>
                        Dispatch
                      </button>
                    )}
                    {req.status === 'dispatched' && (
                      <button onClick={(e) => { e.stopPropagation(); updateStatus(req.id, 'arrived'); }} style={styles.actionBtn}>
                        Mark Arrived
                      </button>
                    )}
                    {req.status === 'arrived' && (
                      <button onClick={(e) => { e.stopPropagation(); updateStatus(req.id, 'completed'); }} style={{...styles.actionBtn, background: '#22c55e'}}>
                        Complete
                      </button>
                    )}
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

const StatBadge = ({ icon, label, value, color }) => (
  <div style={styles.statBadge}>
    <div style={{...styles.statIcon, backgroundColor: color + '20', color}}>
      {icon}
    </div>
    <div>
      <div style={styles.statValue}>{value}</div>
      <div style={styles.statLabel}>{label}</div>
    </div>
  </div>
);

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f3f4f6',
    padding: '20px',
  },
  header: {
    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
    color: '#fff',
    boxShadow: '0 10px 40px rgba(220, 38, 38, 0.3)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '20px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: 0,
  },
  subtitle: {
    opacity: 0.9,
    margin: '4px 0 0 0',
  },
  statsBar: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  statBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: 'rgba(255,255,255,0.15)',
    backdropFilter: 'blur(10px)',
    padding: '12px 16px',
    borderRadius: '12px',
  },
  statIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: '20px',
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: '12px',
    opacity: 0.8,
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '400px 1fr',
    gap: '24px',
  },
  leftPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  rightPanel: {
    display: 'flex',
    flexDirection: 'column',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: '600',
    marginBottom: '20px',
  },
  formGroup: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    color: '#374151',
    marginBottom: '8px',
  },
  select: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '15px',
    outline: 'none',
  },
  inputWrapper: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
  },
  input: {
    width: '100%',
    padding: '12px 12px 12px 40px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '15px',
    outline: 'none',
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '15px',
    minHeight: '100px',
    outline: 'none',
    resize: 'vertical',
  },
  dispatchButton: {
    width: '100%',
    padding: '14px',
    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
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
  feedTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '16px',
  },
  liveDot: {
    width: '10px',
    height: '10px',
    background: '#ef4444',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  },
  feed: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    maxHeight: '200px',
    overflowY: 'auto',
  },
  noUpdates: {
    textAlign: 'center',
    color: '#9ca3af',
    padding: '20px',
  },
  updateItem: {
    display: 'flex',
    gap: '12px',
    padding: '12px',
    background: '#f9fafb',
    borderRadius: '8px',
  },
  updateDot: {
    width: '8px',
    height: '8px',
    background: '#3b82f6',
    borderRadius: '50%',
    marginTop: '6px',
    flexShrink: 0,
  },
  updateText: {
    fontSize: '14px',
    color: '#374151',
  },
  updateTime: {
    fontSize: '12px',
    color: '#9ca3af',
    marginTop: '2px',
  },
  sectionTitle: {
    fontSize: '22px',
    fontWeight: '600',
    marginBottom: '16px',
  },
  requestsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    overflowY: 'auto',
  },
  emptyState: {
    background: '#fff',
    borderRadius: '16px',
    padding: '60px',
    textAlign: 'center',
    color: '#6b7280',
  },
  requestCard: {
    background: '#fff',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
    border: '3px solid',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  requestHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  requestType: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  typeIcon: {
    fontSize: '24px',
  },
  typeName: {
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '1px',
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  requestLocation: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: '#6b7280',
    fontSize: '14px',
    marginBottom: '8px',
  },
  requestDetails: {
    fontSize: '14px',
    color: '#374151',
    marginBottom: '16px',
    lineHeight: '1.5',
  },
  requestMeta: {
    marginBottom: '16px',
  },
  severityBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  severityLabel: {
    fontSize: '12px',
    color: '#6b7280',
    width: '60px',
  },
  severityTrack: {
    flex: 1,
    height: '8px',
    background: '#e5e7eb',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  severityFill: {
    height: '100%',
    transition: 'width 0.5s',
  },
  severityValue: {
    fontSize: '12px',
    fontWeight: '700',
    width: '40px',
    textAlign: 'right',
  },
  requestFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '12px',
    borderTop: '1px solid #e5e7eb',
    fontSize: '13px',
    color: '#6b7280',
    marginBottom: '12px',
  },
  teamInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  eta: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontWeight: '600',
    color: '#3b82f6',
  },
  actionButtons: {
    display: 'flex',
    gap: '8px',
  },
  actionBtn: {
    flex: 1,
    padding: '10px',
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
};