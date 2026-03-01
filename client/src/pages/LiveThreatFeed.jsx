import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { Radio, Filter, Download } from 'lucide-react';
import SeverityBadge from '../components/SeverityBadge';

const API = 'http://localhost:5000';

const TYPES = ['All', 'Malware', 'Phishing', 'DDoS', 'Ransomware', 'Insider Threat', 'SQL Injection', 'Brute Force', 'Zero-Day'];
const SEVS = ['All', 'Critical', 'High', 'Medium', 'Low'];

const genMockThreat = (i) => ({
    _id: `mock-${i}-${Date.now()}`,
    sourceIp: `${Math.floor(Math.random() * 220) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254) + 1}`,
    location: ['Russia', 'China', 'North Korea', 'Iran', 'Brazil', 'Romania'][i % 6],
    threatType: ['Malware', 'Phishing', 'DDoS', 'Ransomware', 'Insider Threat', 'SQL Injection', 'Brute Force', 'Zero-Day'][i % 8],
    severity: ['Critical', 'High', 'Medium', 'Low'][i % 4],
    timestamp: new Date(Date.now() - i * 8000).toISOString(),
    status: ['Active', 'Blocked', 'Investigating'][i % 3],
});

export default function LiveThreatFeed() {
    const [threats, setThreats] = useState(() => Array.from({ length: 20 }, (_, i) => genMockThreat(i)));
    const [typeFilter, setTypeFilter] = useState('All');
    const [sevFilter, setSevFilter] = useState('All');
    const [paused, setPaused] = useState(false);
    const [pulse, setPulse] = useState(false);

    useEffect(() => {
        let socket;
        try {
            socket = io(API, { transports: ['websocket'], timeout: 3000 });
            socket.on('newThreat', (t) => {
                if (paused) return;
                setPulse(true);
                setTimeout(() => setPulse(false), 600);
                setThreats(prev => [t, ...prev.slice(0, 99)]);
            });
        } catch { }

        // Simulate even without backend
        const sim = setInterval(() => {
            if (!paused) {
                const i = Math.floor(Math.random() * 100);
                const t = genMockThreat(i);
                setPulse(true);
                setTimeout(() => setPulse(false), 600);
                setThreats(prev => [t, ...prev.slice(0, 99)]);
            }
        }, 5000);

        return () => { socket?.disconnect(); clearInterval(sim); };
    }, [paused]);

    const filtered = threats.filter(t =>
        (typeFilter === 'All' || t.threatType === typeFilter) &&
        (sevFilter === 'All' || t.severity === sevFilter)
    );

    return (
        <div>
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Radio size={22} color="var(--critical)" style={{ animation: pulse ? 'blink 0.3s ease' : 'none' }} />
                            Live Threat Feed
                        </h1>
                        <p className="page-subtitle">Real-time threat events streaming from all detection sources</p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{
                            fontSize: 11, color: '#FF3B3B', background: 'var(--critical-dim)',
                            padding: '4px 10px', borderRadius: 20, border: '1px solid rgba(255,59,59,0.3)',
                            display: 'flex', alignItems: 'center', gap: 6,
                        }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#FF3B3B', display: 'inline-block', animation: 'blink 1s infinite' }} />
                            LIVE
                        </span>
                        <button className={`btn ${paused ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setPaused(p => !p)}>
                            {paused ? '▶ Resume' : '⏸ Pause'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card" style={{ padding: '12px 16px', marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <Filter size={14} color="var(--text-muted)" />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {TYPES.map(t => (
                        <button key={t} onClick={() => setTypeFilter(t)} className="btn" style={{
                            padding: '4px 12px', fontSize: 12,
                            background: typeFilter === t ? 'rgba(0,212,255,0.15)' : 'var(--bg-glass)',
                            color: typeFilter === t ? 'var(--neon-blue)' : 'var(--text-muted)',
                            border: `1px solid ${typeFilter === t ? 'rgba(0,212,255,0.4)' : 'var(--border-glass)'}`,
                        }}>{t}</button>
                    ))}
                </div>
                <div style={{ width: 1, height: 20, background: 'var(--border-glass)' }} />
                <div style={{ display: 'flex', gap: 6 }}>
                    {SEVS.map(s => (
                        <button key={s} onClick={() => setSevFilter(s)} className="btn" style={{
                            padding: '4px 10px', fontSize: 12,
                            background: sevFilter === s ? 'rgba(245,158,11,0.15)' : 'var(--bg-glass)',
                            color: sevFilter === s ? 'var(--amber)' : 'var(--text-muted)',
                            border: `1px solid ${sevFilter === s ? 'rgba(245,158,11,0.4)' : 'var(--border-glass)'}`,
                        }}>{s}</button>
                    ))}
                </div>
                <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
                    {filtered.length} events
                </span>
            </div>

            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="threat-table-wrap">
                    <table className="threat-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Source IP</th>
                                <th>Location</th>
                                <th>Threat Type</th>
                                <th>Severity</th>
                                <th>Status</th>
                                <th>Detected</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((t, i) => (
                                <tr key={t._id} style={{
                                    animation: i === 0 ? 'fadeIn 0.4s ease' : 'none',
                                    borderLeft: t.severity === 'Critical' ? '3px solid var(--critical)' : '3px solid transparent',
                                }}>
                                    <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>{i + 1}</td>
                                    <td><span className="ip-text">{t.sourceIp}</span></td>
                                    <td>{t.location}</td>
                                    <td>
                                        <span style={{ background: 'rgba(139,92,246,0.12)', color: '#A78BFA', padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 500 }}>
                                            {t.threatType}
                                        </span>
                                    </td>
                                    <td><SeverityBadge severity={t.severity} /></td>
                                    <td>
                                        <span style={{ fontSize: 11, fontWeight: 500, color: t.status === 'Active' ? '#FF3B3B' : t.status === 'Blocked' ? '#10B981' : '#F59E0B' }}>
                                            ● {t.status}
                                        </span>
                                    </td>
                                    <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                                        {new Date(t.timestamp).toLocaleTimeString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
