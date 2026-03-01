import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ScrollText, RefreshCw } from 'lucide-react';

const API = 'http://localhost:5000';
const LEVELS = ['All', 'INFO', 'WARN', 'ERROR', 'CRITICAL', 'DEBUG'];
const LEVEL_COLOR = { INFO: '#10B981', WARN: '#F59E0B', ERROR: '#FF6B6B', CRITICAL: '#FF3B3B', DEBUG: '#8B5CF6' };

const MOCK_LOGS = Array.from({ length: 40 }, (_, i) => ({
    _id: String(i),
    level: ['INFO', 'WARN', 'ERROR', 'CRITICAL', 'DEBUG'][i % 5],
    event: ['Login Attempt', 'Port Scan Detected', 'Brute Force Attempt', 'Firewall Rule Triggered', 'Malware Signature Match', 'Unauthorized Access', 'Configuration Change', 'Service Restart', 'SSL Certificate Expiry Warning', 'Database Query Anomaly'][i % 10],
    source: ['Firewall', 'IDS/IPS', 'SIEM', 'Endpoint', 'Network', 'Auth Server', 'API Gateway'][i % 7],
    message: `System event logged: anomaly detected in network traffic pattern — packet count exceeded threshold.`,
    ip: `${Math.floor(Math.random() * 220) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254) + 1}`,
    timestamp: new Date(Date.now() - i * 180000).toISOString(),
}));

export default function LogsMonitoring() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [levelFilter, setLevelFilter] = useState('All');
    const [search, setSearch] = useState('');

    const load = () => {
        setLoading(true);
        const url = levelFilter !== 'All' ? `${API}/api/logs?limit=100&level=${levelFilter}` : `${API}/api/logs?limit=100`;
        axios.get(url).then(r => { setLogs(r.data.logs || []); setLoading(false); })
            .catch(() => { setLogs(MOCK_LOGS); setLoading(false); });
    };

    useEffect(() => { load(); }, [levelFilter]);

    const filtered = logs.filter(l =>
        search === '' || l.event.toLowerCase().includes(search.toLowerCase()) ||
        l.message.toLowerCase().includes(search.toLowerCase()) ||
        l.source.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <ScrollText size={22} color="var(--neon-blue)" /> Logs & Monitoring
                    </h1>
                    <p className="page-subtitle">System event logs, SIEM data, and audit trails</p>
                </div>
                <button className="btn btn-ghost" onClick={load}>
                    <RefreshCw size={14} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
                </button>
            </div>

            {/* Filters */}
            <div className="glass-card" style={{ padding: '12px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative' }}>
                    <input
                        type="text"
                        placeholder="Search logs..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="search-input"
                        style={{ paddingLeft: 12 }}
                    />
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                    {LEVELS.map(l => (
                        <button key={l} onClick={() => setLevelFilter(l)} className="btn" style={{
                            padding: '4px 12px', fontSize: 11,
                            background: levelFilter === l ? `${LEVEL_COLOR[l] || 'var(--neon-blue)'}20` : 'var(--bg-glass)',
                            color: levelFilter === l ? (LEVEL_COLOR[l] || 'var(--neon-blue)') : 'var(--text-muted)',
                            border: `1px solid ${levelFilter === l ? `${LEVEL_COLOR[l] || 'var(--neon-blue)'}50` : 'var(--border-glass)'}`,
                        }}>{l}</button>
                    ))}
                </div>
                <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>{filtered.length} entries</span>
            </div>

            {/* Log lines terminal style */}
            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{
                    background: 'rgba(4, 8, 18, 0.8)',
                    padding: '10px 16px',
                    borderBottom: '1px solid var(--border-glass)',
                    display: 'flex', gap: 6, alignItems: 'center'
                }}>
                    {['#FF3B3B', '#F59E0B', '#10B981'].map(c => <span key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, display: 'inline-block' }} />)}
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 8, fontFamily: 'monospace' }}>threаtnova-siem — live logs</span>
                </div>
                <div style={{ maxHeight: 520, overflowY: 'auto', padding: '8px 0', fontFamily: 'monospace', fontSize: 12 }}>
                    {filtered.map((log, i) => (
                        <div key={log._id} style={{
                            padding: '5px 16px',
                            display: 'flex', gap: 12, alignItems: 'flex-start',
                            borderLeft: `3px solid ${LEVEL_COLOR[log.level] || '#10B981'}`,
                            marginBottom: 2,
                            background: i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent',
                        }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: 11, whiteSpace: 'nowrap', minWidth: 80 }}>
                                {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                            <span style={{
                                color: LEVEL_COLOR[log.level], fontWeight: 700, minWidth: 56, fontSize: 10,
                                background: `${LEVEL_COLOR[log.level]}15`, padding: '1px 5px', borderRadius: 3, textAlign: 'center'
                            }}>
                                {log.level}
                            </span>
                            <span style={{ color: '#8B5CF6', minWidth: 80 }}>[{log.source}]</span>
                            <span style={{ color: '#00D4FF', minWidth: 100, fontSize: 11 }}>{log.event}</span>
                            <span style={{ color: 'var(--text-secondary)', flex: 1, lineHeight: 1.4 }}>{log.message}</span>
                            {log.ip && <span style={{ color: 'var(--text-muted)', fontSize: 10, whiteSpace: 'nowrap' }}>{log.ip}</span>}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
