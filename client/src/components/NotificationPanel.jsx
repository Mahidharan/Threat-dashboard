import React, { useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Bell, X, AlertTriangle, Shield, Wifi } from 'lucide-react';
import { AppContext } from '../App';
import SeverityBadge from './SeverityBadge';

const API = 'http://localhost:5000';

export default function NotificationPanel() {
    const { notifOpen, setNotifOpen } = useContext(AppContext);
    const [notifications, setNotifications] = useState([
        { id: 1, type: 'critical', msg: 'Ransomware outbreak detected on ENDPOINT-014', time: '2m ago', severity: 'Critical' },
        { id: 2, type: 'warning', msg: 'Brute force attempt on SSH service from 192.168.1.45', time: '5m ago', severity: 'High' },
        { id: 3, type: 'info', msg: 'New phishing campaign targeting finance team', time: '12m ago', severity: 'Medium' },
        { id: 4, type: 'info', msg: 'SSL certificate expiry in 7 days for api.corp.local', time: '25m ago', severity: 'Low' },
        { id: 5, type: 'critical', msg: 'DDoS attack mitigated – 2.4M packets/s blocked', time: '31m ago', severity: 'Critical' },
    ]);

    useEffect(() => {
        if (!notifOpen) return;
        const socket = io(API, { transports: ['websocket'] });
        socket.on('newThreat', (threat) => {
            if (threat.severity === 'Critical' || threat.severity === 'High') {
                setNotifications(prev => [{
                    id: Date.now(),
                    type: threat.severity === 'Critical' ? 'critical' : 'warning',
                    msg: `${threat.threatType} detected from ${threat.sourceIp} (${threat.location})`,
                    time: 'Just now',
                    severity: threat.severity,
                }, ...prev.slice(0, 19)]);
            }
        });
        return () => socket.disconnect();
    }, [notifOpen]);

    if (!notifOpen) return null;

    return (
        <div className="notif-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Bell size={16} color="var(--neon-blue)" />
                    <span style={{ fontWeight: 600, fontSize: 14 }}>Notifications</span>
                    <span style={{
                        background: 'var(--critical)', color: '#fff',
                        borderRadius: 10, padding: '1px 7px', fontSize: 11, fontWeight: 700
                    }}>{notifications.length}</span>
                </div>
                <button onClick={() => setNotifOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <X size={16} />
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {notifications.map((n) => (
                    <div key={n.id} style={{
                        background: 'var(--bg-glass)',
                        border: `1px solid ${n.type === 'critical' ? 'rgba(255,59,59,0.25)' : 'var(--border-glass)'}`,
                        borderRadius: 'var(--radius-sm)',
                        padding: '10px 12px',
                        cursor: 'pointer',
                        transition: 'var(--transition)',
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <SeverityBadge severity={n.severity} />
                            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{n.time}</span>
                        </div>
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{n.msg}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
