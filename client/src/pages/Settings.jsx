import React, { useState } from 'react';
import { Settings as SettingsIcon, User, Bell, Shield, Server, Lock, Palette, Save } from 'lucide-react';

const sections = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'sensors', label: 'Sensor Config', icon: Server },
    { id: 'appearance', label: 'Appearance', icon: Palette },
];

function Toggle({ on, onChange }) {
    return (
        <button
            onClick={() => onChange(!on)}
            style={{
                width: 40, height: 22, borderRadius: 11, border: 'none', cursor: 'pointer',
                background: on ? 'var(--neon-blue)' : 'rgba(255,255,255,0.1)',
                position: 'relative', transition: 'background 0.3s',
            }}
        >
            <span style={{
                position: 'absolute', top: 3, left: on ? 21 : 3,
                width: 16, height: 16, borderRadius: '50%', background: '#fff',
                transition: 'left 0.3s',
            }} />
        </button>
    );
}

function SettingRow({ label, desc, control }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid var(--border-glass)' }}>
            <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{label}</div>
                {desc && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>}
            </div>
            {control}
        </div>
    );
}

export default function Settings() {
    const [active, setActive] = useState('profile');
    const [prefs, setPrefs] = useState({
        emailAlerts: true, smsAlerts: false, criticalOnly: false,
        twoFactor: true, sessionTimeout: true, apiRateLimit: true,
        darkTheme: true, compactMode: false, animations: true,
    });
    const toggle = (k) => setPrefs(p => ({ ...p, [k]: !p[k] }));

    const sensorSources = [
        { name: 'Palo Alto Firewall', status: 'Connected', ip: '10.0.0.1' },
        { name: 'Snort IDS', status: 'Connected', ip: '10.0.0.2' },
        { name: 'Splunk SIEM', status: 'Connected', ip: '10.0.1.50' },
        { name: 'CrowdStrike EDR', status: 'Connected', ip: 'Cloud' },
        { name: 'Qualys Scanner', status: 'Disconnected', ip: '10.0.2.10' },
    ];

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <SettingsIcon size={22} color="var(--neon-blue)" /> Settings
                </h1>
                <p className="page-subtitle">Configure platform settings, integrations, and preferences</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 16 }}>
                {/* Sidebar */}
                <div className="glass-card" style={{ padding: '8px', height: 'fit-content' }}>
                    {sections.map(({ id, label, icon: Icon }) => (
                        <button key={id} onClick={() => setActive(id)} style={{
                            display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                            padding: '10px 12px', borderRadius: 6, border: 'none', cursor: 'pointer',
                            background: active === id ? 'rgba(0,212,255,0.12)' : 'transparent',
                            color: active === id ? 'var(--neon-blue)' : 'var(--text-secondary)',
                            fontSize: 13, fontWeight: active === id ? 600 : 400,
                            transition: 'all 0.2s', textAlign: 'left',
                            borderLeft: active === id ? '2px solid var(--neon-blue)' : '2px solid transparent',
                        }}>
                            <Icon size={16} /> {label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="glass-card" style={{ padding: 24 }}>
                    {active === 'profile' && (
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>User Profile</h3>
                            <div style={{ display: 'flex', gap: 20, marginBottom: 24, alignItems: 'flex-start' }}>
                                <div style={{
                                    width: 72, height: 72, borderRadius: '50%',
                                    background: 'linear-gradient(135deg, var(--neon-blue), var(--purple))',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 24, fontWeight: 700, color: '#fff', flexShrink: 0,
                                }}>AM</div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                        {[['First Name', 'Alex'], ['Last Name', 'Morgan'], ['Email', 'alex.morgan@corp.local'], ['Role', 'SOC Analyst Level 2']].map(([label, val]) => (
                                            <div key={label}>
                                                <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>{label}</label>
                                                <input defaultValue={val} style={{
                                                    background: 'var(--bg-glass)', border: '1px solid var(--border-glass)',
                                                    borderRadius: 6, color: 'var(--text-primary)', fontSize: 13,
                                                    padding: '8px 12px', width: '100%', outline: 'none', fontFamily: 'Inter, sans-serif',
                                                }} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <button className="btn btn-primary"><Save size={14} /> Save Changes</button>
                        </div>
                    )}

                    {active === 'notifications' && (
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Notification Preferences</h3>
                            <SettingRow label="Email Alerts" desc="Receive threat alerts via email" control={<Toggle on={prefs.emailAlerts} onChange={() => toggle('emailAlerts')} />} />
                            <SettingRow label="SMS Alerts" desc="Critical alerts via SMS" control={<Toggle on={prefs.smsAlerts} onChange={() => toggle('smsAlerts')} />} />
                            <SettingRow label="Critical Only" desc="Only notify on Critical severity" control={<Toggle on={prefs.criticalOnly} onChange={() => toggle('criticalOnly')} />} />
                            <div style={{ marginTop: 20 }}>
                                <button className="btn btn-primary"><Save size={14} /> Save</button>
                            </div>
                        </div>
                    )}

                    {active === 'security' && (
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Security Settings</h3>
                            <SettingRow label="Two-Factor Authentication" desc="Require TOTP on login" control={<Toggle on={prefs.twoFactor} onChange={() => toggle('twoFactor')} />} />
                            <SettingRow label="Session Timeout" desc="Auto-logout after 30 min inactivity" control={<Toggle on={prefs.sessionTimeout} onChange={() => toggle('sessionTimeout')} />} />
                            <SettingRow label="API Rate Limiting" desc="Limit API calls per minute" control={<Toggle on={prefs.apiRateLimit} onChange={() => toggle('apiRateLimit')} />} />
                            <SettingRow label="Change Password" desc="Update your account password" control={<button className="btn btn-outline" style={{ fontSize: 12 }}>Change</button>} />
                            <div style={{ marginTop: 20 }}>
                                <button className="btn btn-primary"><Save size={14} /> Save</button>
                            </div>
                        </div>
                    )}

                    {active === 'sensors' && (
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Connected Data Sources</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {sensorSources.map(s => (
                                    <div key={s.name} style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        padding: '12px 16px', background: 'var(--bg-glass)',
                                        borderRadius: 8, border: '1px solid var(--border-glass)',
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <Server size={16} color="var(--neon-blue)" />
                                            <div>
                                                <div style={{ fontSize: 13, fontWeight: 500 }}>{s.name}</div>
                                                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{s.ip}</div>
                                            </div>
                                        </div>
                                        <span style={{ fontSize: 11, fontWeight: 600, color: s.status === 'Connected' ? '#10B981' : '#FF3B3B' }}>
                                            ● {s.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <button className="btn btn-outline" style={{ marginTop: 16 }}>+ Add Source</button>
                        </div>
                    )}

                    {active === 'appearance' && (
                        <div>
                            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Appearance</h3>
                            <SettingRow label="Dark Theme" desc="Use dark background (recommended for SOC)" control={<Toggle on={prefs.darkTheme} onChange={() => toggle('darkTheme')} />} />
                            <SettingRow label="Compact Mode" desc="Reduce spacing for data density" control={<Toggle on={prefs.compactMode} onChange={() => toggle('compactMode')} />} />
                            <SettingRow label="Animations" desc="Enable transitions and micro-animations" control={<Toggle on={prefs.animations} onChange={() => toggle('animations')} />} />
                            <div style={{ marginTop: 20 }}>
                                <button className="btn btn-primary"><Save size={14} /> Save</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
