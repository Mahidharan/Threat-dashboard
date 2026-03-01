import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import {
    AlertTriangle, Bell, ShieldOff, Activity,
    TrendingUp, Eye, RefreshCw
} from 'lucide-react';
import AttackLineChart from '../components/Charts/AttackLineChart';
import ThreatPieChart from '../components/Charts/ThreatPieChart';
import SeverityBadge from '../components/SeverityBadge';
import NotificationPanel from '../components/NotificationPanel';
import { AppContext } from '../App';

const API = 'http://localhost:5000';

// Fallback mock data for when the backend is not connected
const MOCK_STATS = {
    activeThreats: 142,
    criticalAlerts: 17,
    blockedAttacks: 2841,
    healthScore: 74,
    pieData: [
        { name: 'Malware', value: 34 },
        { name: 'Phishing', value: 22 },
        { name: 'DDoS', value: 18 },
        { name: 'Ransomware', value: 14 },
        { name: 'Insider Threat', value: 7 },
        { name: 'Brute Force', value: 5 },
    ]
};

const MOCK_THREATS = Array.from({ length: 12 }, (_, i) => ({
    _id: String(i),
    sourceIp: `${Math.floor(Math.random() * 220) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254) + 1}`,
    location: ['Russia', 'China', 'North Korea', 'Iran', 'Brazil', 'Romania', 'Ukraine', 'Vietnam', 'Nigeria', 'India'][i % 10],
    threatType: ['Malware', 'Phishing', 'DDoS', 'Ransomware', 'Insider Threat', 'SQL Injection', 'Brute Force', 'Zero-Day'][i % 8],
    severity: ['Critical', 'High', 'Medium', 'Low'][i % 4],
    timestamp: new Date(Date.now() - i * 120000).toISOString(),
    status: ['Active', 'Blocked', 'Investigating'][i % 3],
}));

function HealthRing({ score }) {
    const r = 42; const circ = 2 * Math.PI * r;
    const dash = (score / 100) * circ;
    const color = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#FF3B3B';
    return (
        <div className="health-ring" style={{ width: 100, height: 100 }}>
            <svg width={100} height={100}>
                <circle cx={50} cy={50} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={8} />
                <circle cx={50} cy={50} r={r} fill="none" stroke={color} strokeWidth={8}
                    strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 1s ease', filter: `drop-shadow(0 0 6px ${color})` }}
                />
            </svg>
            <div style={{ position: 'absolute', textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color }}>{score}</div>
                <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Health</div>
            </div>
        </div>
    );
}

function MetricCard({ icon: Icon, label, value, subLabel, accent, glow, trend }) {
    return (
        <div className="glass-card metric-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 8 }}>{label}</p>
                    <p style={{
                        fontSize: 32, fontWeight: 800, color: accent || 'var(--text-primary)', lineHeight: 1,
                        textShadow: glow ? `0 0 20px ${accent}` : 'none',
                    }}>{value}</p>
                    {subLabel && <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>{subLabel}</p>}
                </div>
                <div style={{
                    width: 42, height: 42, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: `${accent}20`, border: `1px solid ${accent}30`,
                }}>
                    <Icon size={20} color={accent} />
                </div>
            </div>
            {trend !== undefined && (
                <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <TrendingUp size={12} color={trend >= 0 ? '#FF3B3B' : '#10B981'} />
                    <span style={{ fontSize: 11, color: trend >= 0 ? '#FF3B3B' : '#10B981' }}>
                        {trend >= 0 ? '+' : ''}{trend}% vs last hour
                    </span>
                </div>
            )}
        </div>
    );
}

export default function Overview() {
    const [stats, setStats] = useState(null);
    const [threats, setThreats] = useState([]);
    const [liveThreats, setLiveThreats] = useState([]);
    const [loading, setLoading] = useState(true);
    const { notifOpen } = useContext(AppContext);

    useEffect(() => {
        async function load() {
            try {
                const [sRes, tRes] = await Promise.all([
                    axios.get(`${API}/api/stats`),
                    axios.get(`${API}/api/threats?limit=12`),
                ]);
                setStats(sRes.data);
                setThreats(tRes.data.threats || []);
            } catch {
                setStats(MOCK_STATS);
                setThreats(MOCK_THREATS);
            } finally {
                setLoading(false);
            }
        }
        load();
        const refresh = setInterval(load, 30000);
        return () => clearInterval(refresh);
    }, []);

    // Live socket threats
    useEffect(() => {
        const socket = io(API, { transports: ['websocket'] });
        socket.on('newThreat', (t) => {
            setLiveThreats(prev => [t, ...prev.slice(0, 4)]);
            setThreats(prev => [t, ...prev.slice(0, 11)]);
            if (stats) {
                setStats(p => p ? { ...p, activeThreats: p.activeThreats + 1 } : p);
            }
        });
        return () => socket.disconnect();
    }, []);

    const d = stats || MOCK_STATS;

    return (
        <div style={{ position: 'relative' }}>
            {/* Page header */}
            <div className="page-header">
                <h1 className="page-title">Security Overview</h1>
                <p className="page-subtitle">Real-time cyber threat intelligence dashboard · Last updated {new Date().toLocaleTimeString()}</p>
            </div>

            {/* Metric Cards */}
            <div className="metric-grid" style={{ marginBottom: 20 }}>
                <MetricCard
                    icon={AlertTriangle} label="Active Threats" value={loading ? '—' : d.activeThreats.toLocaleString()}
                    accent="#FF3B3B" glow subLabel="Across all systems" trend={12}
                />
                <MetricCard
                    icon={Bell} label="Critical Alerts" value={loading ? '—' : d.criticalAlerts.toLocaleString()}
                    accent="#F59E0B" subLabel="Unresolved incidents" trend={3}
                />
                <MetricCard
                    icon={ShieldOff} label="Blocked Attacks" value={loading ? '—' : d.blockedAttacks.toLocaleString()}
                    accent="#10B981" subLabel="In last 24 hours" trend={-8}
                />
                <div className="glass-card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
                    <HealthRing score={loading ? 0 : d.healthScore} />
                    <div>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 4 }}>System Health</p>
                        <p style={{ fontSize: 14, fontWeight: 600, color: d.healthScore >= 80 ? '#10B981' : d.healthScore >= 60 ? '#F59E0B' : '#FF3B3B' }}>
                            {d.healthScore >= 80 ? 'Good' : d.healthScore >= 60 ? 'Degraded' : 'Critical'}
                        </p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>SOC confidence score</p>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="charts-grid" style={{ marginBottom: 20 }}>
                <div className="glass-card" style={{ padding: 20 }}>
                    <div className="section-header">
                        <span className="section-title">
                            <span className="section-title-dot" />
                            Real-Time Attack Activity
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--neon-blue)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <RefreshCw size={11} style={{ animation: 'spin 3s linear infinite' }} /> LIVE
                        </span>
                    </div>
                    <AttackLineChart data={d.chartData || []} />
                    <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                        <span style={{ fontSize: 11, color: '#FF3B3B', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ width: 12, height: 2, background: '#FF3B3B', display: 'inline-block' }} /> Attacks
                        </span>
                        <span style={{ fontSize: 11, color: '#00D4FF', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ width: 12, height: 2, background: '#00D4FF', display: 'inline-block' }} /> Blocked
                        </span>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: 20 }}>
                    <div className="section-header">
                        <span className="section-title">
                            <span className="section-title-dot" style={{ background: 'var(--amber)' }} />
                            Threat Categories
                        </span>
                    </div>
                    <ThreatPieChart data={d.pieData} />
                </div>
            </div>

            {/* Live Threat Table */}
            <div className="glass-card" style={{ padding: 20, marginBottom: notifOpen ? 0 : 0 }}>
                <div className="section-header">
                    <span className="section-title">
                        <span className="section-title-dot" style={{ background: 'var(--critical)' }} />
                        Live Threat Log
                    </span>
                    <div style={{ display: 'flex', gap: 4 }}>
                        {liveThreats.length > 0 && (
                            <span style={{ fontSize: 11, background: 'var(--critical-dim)', color: 'var(--critical)', padding: '2px 8px', borderRadius: 10, border: '1px solid rgba(255,59,59,0.3)' }}>
                                {liveThreats.length} new
                            </span>
                        )}
                    </div>
                </div>
                <div className="threat-table-wrap">
                    <table className="threat-table">
                        <thead>
                            <tr>
                                <th>Source IP</th>
                                <th>Geo Location</th>
                                <th>Threat Type</th>
                                <th>Severity</th>
                                <th>Status</th>
                                <th>Timestamp</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(loading ? MOCK_THREATS : threats).map((t) => (
                                <tr key={t._id}>
                                    <td><span className="ip-text">{t.sourceIp}</span></td>
                                    <td>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <span style={{ fontSize: 11 }}>🌍</span>
                                            {t.location}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{
                                            background: 'rgba(139,92,246,0.12)', color: '#A78BFA',
                                            padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 500
                                        }}>{t.threatType}</span>
                                    </td>
                                    <td><SeverityBadge severity={t.severity} /></td>
                                    <td>
                                        <span style={{
                                            fontSize: 11, fontWeight: 500,
                                            color: t.status === 'Active' ? '#FF3B3B' : t.status === 'Blocked' ? '#10B981' : '#F59E0B'
                                        }}>● {t.status}</span>
                                    </td>
                                    <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                                        {new Date(t.timestamp).toLocaleString()}
                                    </td>
                                    <td>
                                        <button className="btn btn-outline" style={{ padding: '4px 12px', fontSize: 12 }}>
                                            <Eye size={12} /> Investigate
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <NotificationPanel />
        </div>
    );
}
