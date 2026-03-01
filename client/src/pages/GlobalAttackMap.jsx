import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';
import { Globe, Crosshair } from 'lucide-react';
import SeverityBadge from '../components/SeverityBadge';

const API = 'http://localhost:5000';
const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

const INITIAL_MARKERS = [
    { id: 1, name: 'Moscow', coordinates: [37.61, 55.75], threatType: 'Ransomware', severity: 'Critical' },
    { id: 2, name: 'Beijing', coordinates: [116.40, 39.90], threatType: 'Zero-Day', severity: 'Critical' },
    { id: 3, name: 'Lagos', coordinates: [3.39, 6.45], threatType: 'Phishing', severity: 'High' },
    { id: 4, name: 'Tehran', coordinates: [51.41, 35.68], threatType: 'Malware', severity: 'High' },
    { id: 5, name: 'Bucharest', coordinates: [26.10, 44.43], threatType: 'Brute Force', severity: 'Medium' },
    { id: 6, name: 'Hanoi', coordinates: [105.83, 21.02], threatType: 'DDoS', severity: 'High' },
    { id: 7, name: 'São Paulo', coordinates: [-46.63, -23.55], threatType: 'Phishing', severity: 'Medium' },
    { id: 8, name: 'Pyongyang', coordinates: [125.76, 39.03], threatType: 'Insider Threat', severity: 'Critical' },
];

const sevColor = { Critical: '#FF3B3B', High: '#F59E0B', Medium: '#00D4FF', Low: '#10B981' };

export default function GlobalAttackMap() {
    const [markers, setMarkers] = useState(INITIAL_MARKERS);
    const [selected, setSelected] = useState(null);
    const [recentAttacks, setRecentAttacks] = useState([...INITIAL_MARKERS]);

    useEffect(() => {
        let socket;
        try {
            socket = io(API, { transports: ['websocket'], timeout: 3000 });
            socket.on('newThreat', (t) => {
                if (!t.lat || !t.lng) return;
                const marker = {
                    id: Date.now(),
                    name: t.location,
                    coordinates: [t.lng, t.lat],
                    threatType: t.threatType,
                    severity: t.severity,
                };
                setMarkers(prev => [...prev.slice(-30), marker]);
                setRecentAttacks(prev => [marker, ...prev.slice(0, 9)]);
            });
        } catch { }
        return () => socket?.disconnect();
    }, []);

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Globe size={22} color="var(--neon-blue)" />
                    Global Attack Map
                </h1>
                <p className="page-subtitle">Real-time visualization of global cyber attack origins</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
                {/* Map */}
                <div className="glass-card map-container" style={{ padding: 0 }}>
                    <ComposableMap
                        projection="geoMercator"
                        style={{ width: '100%', height: 480 }}
                    >
                        <ZoomableGroup center={[0, 20]} zoom={1.2}>
                            <Geographies geography={GEO_URL}>
                                {({ geographies }) =>
                                    geographies.map(geo => (
                                        <Geography
                                            key={geo.rsmKey}
                                            geography={geo}
                                            fill="rgba(15,35,75,0.9)"
                                            stroke="rgba(0,212,255,0.15)"
                                            strokeWidth={0.4}
                                            style={{
                                                default: { outline: 'none' },
                                                hover: { fill: 'rgba(0,212,255,0.1)', outline: 'none' },
                                                pressed: { outline: 'none' },
                                            }}
                                        />
                                    ))
                                }
                            </Geographies>
                            {markers.map(m => (
                                <Marker key={m.id} coordinates={m.coordinates} onClick={() => setSelected(m)}>
                                    <circle
                                        r={6} fill={sevColor[m.severity] || '#00D4FF'}
                                        style={{ cursor: 'pointer', filter: `drop-shadow(0 0 6px ${sevColor[m.severity]})` }}
                                        opacity={0.9}
                                    />
                                    <circle
                                        r={10} fill="none" stroke={sevColor[m.severity] || '#00D4FF'}
                                        strokeWidth={1} opacity={0.4}
                                        style={{ animation: 'pulse-blue 2s infinite' }}
                                    />
                                </Marker>
                            ))}
                        </ZoomableGroup>
                    </ComposableMap>

                    {/* Legend */}
                    <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border-glass)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                        {Object.entries(sevColor).map(([k, v]) => (
                            <span key={k} style={{ fontSize: 11, color: v, display: 'flex', alignItems: 'center', gap: 5 }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: v, display: 'inline-block', boxShadow: `0 0 6px ${v}` }} />
                                {k}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Right panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {/* Selected marker detail */}
                    {selected && (
                        <div className="glass-card" style={{ padding: 16, border: '1px solid rgba(0,212,255,0.3)' }}>
                            <div style={{ fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Crosshair size={14} color="var(--neon-blue)" /> {selected.name}
                            </div>
                            <SeverityBadge severity={selected.severity} />
                            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Type: {selected.threatType}</p>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                [{selected.coordinates[1].toFixed(2)}, {selected.coordinates[0].toFixed(2)}]
                            </p>
                        </div>
                    )}

                    {/* Recent attacks list */}
                    <div className="glass-card" style={{ padding: 16, flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary)' }}>Recent Attacks</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {recentAttacks.slice(0, 8).map((m, i) => (
                                <div key={m.id} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '8px 10px', background: 'var(--bg-glass)',
                                    borderRadius: 6, animation: i === 0 ? 'fadeIn 0.4s ease' : 'none',
                                    borderLeft: `2px solid ${sevColor[m.severity]}`,
                                }}>
                                    <div>
                                        <div style={{ fontSize: 12, fontWeight: 500 }}>{m.name}</div>
                                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.threatType}</div>
                                    </div>
                                    <SeverityBadge severity={m.severity} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
