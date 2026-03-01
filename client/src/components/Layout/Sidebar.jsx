import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AppContext } from '../../App';
import {
    LayoutDashboard, Radio, Bell, Globe, Shield, ScrollText,
    BarChart3, Settings, ChevronLeft, ChevronRight, Zap
} from 'lucide-react';

const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Overview' },
    { to: '/live-threats', icon: Radio, label: 'Live Threat Feed' },
    { to: '/alerts', icon: Bell, label: 'Alerts & Incidents' },
    { to: '/attack-map', icon: Globe, label: 'Global Attack Map' },
    { to: '/vulnerabilities', icon: Shield, label: 'Vulnerability Scanner' },
    { to: '/logs', icon: ScrollText, label: 'Logs & Monitoring' },
    { to: '/reports', icon: BarChart3, label: 'Reports & Analytics' },
    { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
    const { sidebarCollapsed, setSidebarCollapsed } = useContext(AppContext);

    return (
        <aside style={{
            width: sidebarCollapsed ? 'var(--sidebar-w-collapsed)' : 'var(--sidebar-w)',
            minWidth: sidebarCollapsed ? 'var(--sidebar-w-collapsed)' : 'var(--sidebar-w)',
            background: 'linear-gradient(180deg, #080E1F 0%, #0B1120 100%)',
            borderRight: '1px solid var(--border-glass)',
            display: 'flex',
            flexDirection: 'column',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative',
            zIndex: 50,
            overflowX: 'hidden',
        }}>
            {/* Logo */}
            <div style={{
                height: 'var(--header-h)',
                display: 'flex',
                alignItems: 'center',
                padding: sidebarCollapsed ? '0 16px' : '0 20px',
                borderBottom: '1px solid var(--border-glass)',
                gap: 10,
                overflow: 'hidden',
            }}>
                <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: 'linear-gradient(135deg, #00D4FF, #0077FF)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, boxShadow: '0 0 16px rgba(0,212,255,0.4)',
                }}>
                    <Zap size={18} color="#fff" fill="#fff" />
                </div>
                {!sidebarCollapsed && (
                    <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#F1F5F9', letterSpacing: '-0.3px', lineHeight: 1 }}>ThreatNova</div>
                        <div style={{ fontSize: 10, color: 'var(--neon-blue)', fontWeight: 500, letterSpacing: 1.5, textTransform: 'uppercase' }}>SOC Platform</div>
                    </div>
                )}
            </div>

            {/* Nav */}
            <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
                {!sidebarCollapsed && (
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', padding: '8px 8px 4px', marginBottom: 4 }}>
                        Navigation
                    </div>
                )}
                {navItems.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/'}
                        title={sidebarCollapsed ? label : ''}
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: sidebarCollapsed ? '10px 16px' : '10px 12px',
                            borderRadius: 'var(--radius-sm)',
                            marginBottom: 2,
                            textDecoration: 'none',
                            color: isActive ? 'var(--neon-blue)' : 'var(--text-secondary)',
                            background: isActive ? 'rgba(0,212,255,0.08)' : 'transparent',
                            borderLeft: isActive ? '2px solid var(--neon-blue)' : '2px solid transparent',
                            transition: 'var(--transition)',
                            fontSize: 13,
                            fontWeight: isActive ? 600 : 400,
                            whiteSpace: 'nowrap',
                        })}
                        onMouseEnter={e => {
                            if (!e.currentTarget.classList.contains('active')) {
                                e.currentTarget.style.background = 'var(--bg-glass)';
                                e.currentTarget.style.color = 'var(--text-primary)';
                            }
                        }}
                        onMouseLeave={e => {
                            if (!e.currentTarget.style.background.includes('0.08')) {
                                e.currentTarget.style.background = 'transparent';
                                e.currentTarget.style.color = 'var(--text-secondary)';
                            }
                        }}
                    >
                        <Icon size={18} style={{ flexShrink: 0 }} />
                        {!sidebarCollapsed && <span>{label}</span>}
                    </NavLink>
                ))}
            </nav>

            {/* Collapse Button */}
            <button
                onClick={() => setSidebarCollapsed(p => !p)}
                style={{
                    position: 'absolute',
                    right: -12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-glass)',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 100,
                    transition: 'var(--transition)',
                }}
            >
                {sidebarCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
            </button>

            {/* Footer */}
            {!sidebarCollapsed && (
                <div style={{
                    padding: '12px 16px',
                    borderTop: '1px solid var(--border-glass)',
                    fontSize: 10,
                    color: 'var(--text-muted)',
                    letterSpacing: 0.5,
                    textAlign: 'center'
                }}>
                    v2.1.0 · ThreatNova SOC
                </div>
            )}
        </aside>
    );
}
