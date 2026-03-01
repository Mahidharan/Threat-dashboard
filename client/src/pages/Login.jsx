import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Shield, Lock, User, Zap, AlertCircle } from 'lucide-react';
import { AppContext } from '../App';

// Try 8000 since user updated .env, fallback to mock if DB down
const API = 'http://localhost:8000';

export default function Login() {
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('admin');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { setToken, setUser } = useContext(AppContext);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // First attempt to hit the real backend
            const res = await axios.post(`${API}/api/auth/login`, { username, password });
            const { token, user } = res.data;

            // Store in localStorage
            localStorage.setItem('threatnova_token', token);
            localStorage.setItem('threatnova_user', JSON.stringify(user));

            // Update context and redirect
            if (setToken) setToken(token);
            if (setUser) setUser(user);
            navigate('/');
        } catch (err) {
            // If network error OR a 500+ error (like MongoDB timeout), use mock fallback
            if (err.message === 'Network Error' || (err.response && err.response.status >= 500)) {
                // Fallback for demo without backend/DB – simulate success
                console.warn('Backend/DB unavailable, using mock auth fallback.');
                const mockToken = 'mock_jwt_token_123';
                const mockUser = { username, role: 'admin', name: 'Mock Admin' };

                localStorage.setItem('threatnova_token', mockToken);
                localStorage.setItem('threatnova_user', JSON.stringify(mockUser));

                if (setToken) setToken(mockToken);
                if (setUser) setUser(mockUser);
                navigate('/');
            } else {
                // Real auth failure
                setError(err.response?.data?.error || 'Authentication failed');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'url("data:image/svg+xml,%3Csvg width=\\"40\\" height=\\"40\\" viewBox=\\"0 0 40 40\\" xmlns=\\"http://www.w3.org/2000/svg\\"%3E%3Cpath d=\\"M0 0h40v40H0V0zm20 20h20v20H20V20zM0 20h20v20H0V20zM20 0h20v20H20V0z\\" fill=\\"%230f172a\\" fill-opacity=\\"0.4\\" fill-rule=\\"evenodd\\"/%3E%3C/svg\\") var(--bg-primary)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Glows */}
            <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '50vw', height: '50vw', background: 'radial-gradient(circle, rgba(0,212,255,0.05) 0%, transparent 60%)', borderRadius: '50%', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '60vw', height: '60vw', background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 60%)', borderRadius: '50%', pointerEvents: 'none' }} />

            <div className="glass-card" style={{
                width: '100%',
                maxWidth: 420,
                padding: 40,
                position: 'relative',
                zIndex: 10,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 30px rgba(0, 212, 255, 0.1)',
                border: '1px solid rgba(0, 212, 255, 0.2)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{
                        width: 56, height: 56, borderRadius: 16,
                        background: 'linear-gradient(135deg, #00D4FF, #0077FF)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px',
                        boxShadow: '0 0 24px rgba(0,212,255,0.4)',
                    }}>
                        <Zap size={28} color="#fff" fill="#fff" />
                    </div>
                    <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>ThreatNova SOC</h1>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>Cyber Threat Intelligence Platform</p>
                </div>

                {error && (
                    <div style={{
                        background: 'var(--critical-dim)',
                        border: '1px solid rgba(255,59,59,0.3)',
                        borderRadius: 8, padding: '12px 14px',
                        marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10,
                        color: 'var(--critical)', fontSize: 13
                    }}>
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div style={{ marginBottom: 20 }}>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Username
                        </label>
                        <div style={{ position: 'relative' }}>
                            <User size={16} color="var(--text-muted)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                            <input
                                type="text"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                placeholder="Enter admin..."
                                required
                                style={{
                                    width: '100%', padding: '12px 16px 12px 42px',
                                    background: 'rgba(0,0,0,0.2)',
                                    border: '1px solid var(--border-glass)',
                                    borderRadius: 8, color: 'var(--text-primary)', fontSize: 14,
                                    outline: 'none', transition: 'var(--transition)',
                                    fontFamily: 'Inter, sans-serif'
                                }}
                                onFocus={e => { e.target.style.borderColor = 'var(--neon-blue)'; e.target.style.boxShadow = '0 0 0 3px rgba(0, 212, 255, 0.1)'; }}
                                onBlur={e => { e.target.style.borderColor = 'var(--border-glass)'; e.target.style.boxShadow = 'none'; }}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={16} color="var(--text-muted)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Enter admin..."
                                required
                                style={{
                                    width: '100%', padding: '12px 16px 12px 42px',
                                    background: 'rgba(0,0,0,0.2)',
                                    border: '1px solid var(--border-glass)',
                                    borderRadius: 8, color: 'var(--text-primary)', fontSize: 14,
                                    outline: 'none', transition: 'var(--transition)',
                                    fontFamily: 'Inter, sans-serif'
                                }}
                                onFocus={e => { e.target.style.borderColor = 'var(--neon-blue)'; e.target.style.boxShadow = '0 0 0 3px rgba(0, 212, 255, 0.1)'; }}
                                onBlur={e => { e.target.style.borderColor = 'var(--border-glass)'; e.target.style.boxShadow = 'none'; }}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%', padding: '14px',
                            background: 'linear-gradient(135deg, #00D4FF, #0077FF)',
                            color: '#0B1120', fontSize: 15, fontWeight: 700,
                            border: 'none', borderRadius: 8, cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                            transition: 'all 0.3s',
                            boxShadow: '0 4px 14px rgba(0, 212, 255, 0.3)',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? <span style={{ animation: 'spin 1s linear infinite' }}>⟳</span> : <Shield size={18} />}
                        {loading ? 'Authenticating...' : 'Secure Login'}
                    </button>
                </form>

                <div style={{ marginTop: 24, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
                    For demo purposes, use <strong style={{ color: 'var(--text-secondary)' }}>admin / admin</strong><br />
                    (Works without backend via mock auth fallback)
                </div>
            </div>
        </div>
    );
}
