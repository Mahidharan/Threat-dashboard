import React, { useContext, useState, useEffect } from 'react';
import { Search, Bell, Sun, Moon, User, ChevronDown, Wifi, WifiOff } from 'lucide-react';
import { AppContext } from '../../App';

export default function Header() {
    const { darkMode, toggleDark, setNotifOpen, notifOpen, user, handleLogout } = useContext(AppContext);
    const [profileOpen, setProfileOpen] = useState(false);
    const [systemStatus, setSystemStatus] = useState('secure'); // secure | warning | attack
    const [alertCount, setAlertCount] = useState(7);

    // Randomly cycle system status for demo
    useEffect(() => {
        const statuses = ['secure', 'secure', 'secure', 'warning', 'warning', 'attack'];
        const t = setInterval(() => {
            setSystemStatus(statuses[Math.floor(Math.random() * statuses.length)]);
        }, 8000);
        return () => clearInterval(t);
    }, []);

    const statusConfig = {
        secure: { label: 'System Secure', cls: 'status-secure', dot: '#10B981' },
        warning: { label: 'Warning Active', cls: 'status-warning', dot: '#F59E0B' },
        attack: { label: 'Under Attack!', cls: 'status-attack', dot: '#FF3B3B' },
    };
    const sc = statusConfig[systemStatus];

    return (
        <header style={{
            height: 'var(--header-h)',
            background: 'rgba(8, 14, 31, 0.95)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border-glass)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 24px',
            gap: 16,
            position: 'sticky',
            top: 0,
            zIndex: 40,
        }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
                <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                    type="text"
                    placeholder="Search threats, IPs, incidents..."
                    className="search-input"
                    style={{ width: '100%' }}
                />
            </div>

            <div style={{ flex: 1 }} />

            {/* System Status */}
            <div className={`status-indicator ${sc.cls}`}>
                <span style={{
                    width: 8, height: 8, borderRadius: '50%', background: sc.dot,
                    display: 'inline-block', animation: systemStatus === 'attack' ? 'blink 1s infinite' : 'none'
                }} />
                <span>{sc.label}</span>
            </div>

            {/* Notifications */}
            <button
                onClick={() => setNotifOpen(p => !p)}
                style={{
                    position: 'relative',
                    background: notifOpen ? 'var(--neon-blue-dim)' : 'var(--bg-glass)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: 'var(--radius-sm)',
                    width: 38, height: 38,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                    color: notifOpen ? 'var(--neon-blue)' : 'var(--text-secondary)',
                    transition: 'var(--transition)',
                }}
            >
                <Bell size={17} />
                {alertCount > 0 && (
                    <span style={{
                        position: 'absolute', top: 6, right: 6,
                        width: 8, height: 8, borderRadius: '50%',
                        background: 'var(--critical)',
                        boxShadow: '0 0 6px var(--critical)',
                    }} />
                )}
            </button>

            {/* Dark/Light Toggle */}
            <button
                onClick={toggleDark}
                style={{
                    background: 'var(--bg-glass)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: 'var(--radius-sm)',
                    width: 38, height: 38,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    transition: 'var(--transition)',
                }}
            >
                {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Profile */}
            <div style={{ position: 'relative' }}>
                <button
                    onClick={() => setProfileOpen(p => !p)}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        background: 'var(--bg-glass)',
                        border: '1px solid var(--border-glass)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '6px 10px',
                        cursor: 'pointer',
                        color: 'var(--text-primary)',
                        transition: 'var(--transition)',
                    }}
                >
                    <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--neon-blue), var(--purple))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <User size={14} color="#fff" />
                    </div>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1 }}>{user?.name || 'Alex Morgan'}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.5, textTransform: 'capitalize' }}>
                            {user?.role === 'admin' ? 'SOC Administrator' : user?.role ? `SOC ${user.role}` : 'SOC Analyst'}
                        </div>
                    </div>
                    <ChevronDown size={13} color="var(--text-muted)" />
                </button>

                {profileOpen && (
                    <div style={{
                        position: 'absolute', top: '100%', right: 0, marginTop: 4,
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-glass)',
                        borderRadius: 'var(--radius-sm)',
                        minWidth: 160, zIndex: 200,
                        overflow: 'hidden',
                    }}>
                        {['My Profile', 'Account Settings', 'API Keys', 'Audit Log', '─────', 'Sign Out'].map((item) => (
                            <button key={item}
                                onClick={() => {
                                    setProfileOpen(false);
                                    if (item === 'Sign Out' && handleLogout) handleLogout();
                                }}
                                style={{
                                    display: 'block', width: '100%', textAlign: 'left',
                                    padding: '9px 16px', background: 'none',
                                    border: 'none', color: item === 'Sign Out' ? 'var(--critical)' : 'var(--text-secondary)',
                                    fontSize: 13, cursor: item === '─────' ? 'default' : 'pointer',
                                    transition: 'var(--transition)',
                                }}
                                onMouseEnter={e => { if (item !== '─────') e.currentTarget.style.background = 'var(--bg-glass)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </header>
    );
}
