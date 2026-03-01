import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Bell, CheckCircle, AlertOctagon, Clock } from 'lucide-react';
import SeverityBadge from '../components/SeverityBadge';

const API = 'http://localhost:5000';

const MOCK_ALERTS = Array.from({ length: 20 }, (_, i) => ({
    _id: String(i),
    title: ['Critical Malware Outbreak Detected', 'Ransomware Activity on Endpoint', 'DDoS Attack In Progress', 'Phishing Campaign Targeting Employees', 'Insider Threat Activity Flagged', 'SQL Injection Attempt on Database', 'Brute Force Attack on SSH', 'Suspicious Admin Login Detected', 'Data Exfiltration Attempt', 'Zero-Day Exploit in Production'][i % 10],
    description: 'Automated detection system identified suspicious activity. Immediate investigation recommended by SOC team.',
    severity: ['Critical', 'High', 'Medium', 'Low'][i % 4],
    category: ['Intrusion', 'Malware', 'Policy Violation', 'Data Breach', 'Anomaly'][i % 5],
    source: ['Firewall', 'IDS/IPS', 'SIEM', 'Endpoint', 'Auth Server'][i % 5],
    affectedSystem: `SYS-${100 + i}`,
    resolved: i % 3 === 0,
    timestamp: new Date(Date.now() - i * 600000).toISOString(),
}));

export default function AlertsIncidents() {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('all');

    useEffect(() => {
        axios.get(`${API}/api/alerts?limit=50`).then(r => {
            setAlerts(r.data.alerts || []);
            setLoading(false);
        }).catch(() => {
            setAlerts(MOCK_ALERTS);
            setLoading(false);
        });
    }, []);

    const resolve = (id) => {
        setAlerts(prev => prev.map(a => a._id === id ? { ...a, resolved: true } : a));
        axios.patch(`${API}/api/alerts/${id}/resolve`).catch(() => { });
    };

    const shown = alerts.filter(a => tab === 'all' ? true : tab === 'open' ? !a.resolved : a.resolved);
    const counts = { all: alerts.length, open: alerts.filter(a => !a.resolved).length, resolved: alerts.filter(a => a.resolved).length };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Alerts & Incidents</h1>
                <p className="page-subtitle">Security alerts and incident management console</p>
            </div>

            {/* Stats row */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                {[
                    { label: 'Total Alerts', val: counts.all, color: 'var(--neon-blue)', icon: Bell },
                    { label: 'Open', val: counts.open, color: 'var(--critical)', icon: AlertOctagon },
                    { label: 'Resolved', val: counts.resolved, color: 'var(--green)', icon: CheckCircle },
                ].map(({ label, val, color, icon: Icon }) => (
                    <div key={label} className="glass-card" style={{ flex: 1, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Icon size={20} color={color} />
                        <div>
                            <div style={{ fontSize: 22, fontWeight: 800, color }}>{val}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 16, padding: '4px', background: 'var(--bg-glass)', borderRadius: 8, width: 'fit-content', border: '1px solid var(--border-glass)' }}>
                {['all', 'open', 'resolved'].map(t => (
                    <button key={t} onClick={() => setTab(t)} style={{
                        padding: '6px 18px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                        background: tab === t ? 'rgba(0,212,255,0.15)' : 'transparent',
                        color: tab === t ? 'var(--neon-blue)' : 'var(--text-muted)',
                        transition: 'all 0.2s',
                    }}>
                        {t.charAt(0).toUpperCase() + t.slice(1)} ({counts[t]})
                    </button>
                ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {shown.map(alert => (
                    <div key={alert._id} className="glass-card" style={{
                        padding: '16px 20px',
                        borderLeft: `3px solid ${alert.severity === 'Critical' ? 'var(--critical)' : alert.severity === 'High' ? 'var(--amber)' : alert.severity === 'Medium' ? 'var(--neon-blue)' : 'var(--green)'}`,
                        opacity: alert.resolved ? 0.6 : 1,
                    }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                    <SeverityBadge severity={alert.severity} />
                                    <span style={{ fontSize: 11, background: 'var(--bg-glass)', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: 4, border: '1px solid var(--border-glass)' }}>
                                        {alert.category}
                                    </span>
                                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Source: {alert.source}</span>
                                    {alert.resolved && (
                                        <span style={{ fontSize: 11, color: 'var(--green)', background: 'var(--green-dim)', padding: '2px 8px', borderRadius: 4, border: '1px solid rgba(16,185,129,0.3)' }}>
                                            ✓ Resolved
                                        </span>
                                    )}
                                </div>
                                <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{alert.title}</h3>
                                <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{alert.description}</p>
                                <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                                    <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <Clock size={11} /> {new Date(alert.timestamp).toLocaleString()}
                                    </span>
                                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>System: {alert.affectedSystem}</span>
                                </div>
                            </div>
                            {!alert.resolved && (
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button className="btn btn-outline" style={{ fontSize: 12, padding: '5px 12px' }}>Investigate</button>
                                    <button className="btn btn-primary" style={{ fontSize: 12, padding: '5px 12px' }} onClick={() => resolve(alert._id)}>
                                        Resolve
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
