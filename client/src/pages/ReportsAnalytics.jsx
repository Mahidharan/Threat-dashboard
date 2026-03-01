import React from 'react';
import { BarChart3, TrendingUp, Download } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';

const weeklyData = [
    { day: 'Mon', threats: 142, blocked: 128, alerts: 23 },
    { day: 'Tue', threats: 178, blocked: 165, alerts: 31 },
    { day: 'Wed', threats: 93, blocked: 88, alerts: 14 },
    { day: 'Thu', threats: 215, blocked: 198, alerts: 42 },
    { day: 'Fri', threats: 187, blocked: 172, alerts: 35 },
    { day: 'Sat', threats: 64, blocked: 61, alerts: 9 },
    { day: 'Sun', threats: 48, blocked: 45, alerts: 7 },
];

const radarData = [
    { subject: 'Malware', A: 78 },
    { subject: 'Phishing', A: 55 },
    { subject: 'DDoS', A: 42 },
    { subject: 'Ransomware', A: 68 },
    { subject: 'Brute Force', A: 35 },
    { subject: 'Insider', A: 22 },
];

const kpiCards = [
    { label: 'Mean Time to Detect (MTTD)', value: '4.2 min', sub: '-18% vs last week', color: '#10B981' },
    { label: 'Mean Time to Respond (MTTR)', value: '12.7 min', sub: '-9% vs last week', color: '#00D4FF' },
    { label: 'Detection Rate', value: '98.4%', sub: '+0.3% vs last week', color: '#8B5CF6' },
    { label: 'False Positive Rate', value: '1.6%', sub: '-0.4% vs last week', color: '#F59E0B' },
];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="custom-tooltip">
            <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
            {payload.map(p => (
                <p key={p.name} style={{ color: p.fill }}>{p.name}: <strong>{p.value}</strong></p>
            ))}
        </div>
    );
};

export default function ReportsAnalytics() {
    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <BarChart3 size={22} color="var(--neon-blue)" /> Reports & Analytics
                    </h1>
                    <p className="page-subtitle">Security performance metrics, trends, and executive reports</p>
                </div>
                <button className="btn btn-primary">
                    <Download size={14} /> Export Report
                </button>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
                {kpiCards.map(k => (
                    <div key={k.label} className="glass-card" style={{ padding: '16px 18px' }}>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>{k.label}</p>
                        <p style={{ fontSize: 24, fontWeight: 800, color: k.color }}>{k.value}</p>
                        <p style={{ fontSize: 11, color: 'var(--green)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <TrendingUp size={11} /> {k.sub}
                        </p>
                    </div>
                ))}
            </div>

            {/* Charts row */}
            <div className="charts-grid" style={{ marginBottom: 16 }}>
                <div className="glass-card" style={{ padding: 20 }}>
                    <div className="section-header">
                        <span className="section-title">
                            <span className="section-title-dot" style={{ background: 'var(--purple)' }} />
                            Weekly Threat Activity
                        </span>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="threats" name="Threats" fill="#FF3B3B" radius={[4, 4, 0, 0]} opacity={0.8} />
                            <Bar dataKey="blocked" name="Blocked" fill="#10B981" radius={[4, 4, 0, 0]} opacity={0.8} />
                            <Bar dataKey="alerts" name="Alerts" fill="#F59E0B" radius={[4, 4, 0, 0]} opacity={0.8} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="glass-card" style={{ padding: 20 }}>
                    <div className="section-header">
                        <span className="section-title">
                            <span className="section-title-dot" style={{ background: '#8B5CF6' }} />
                            Threat Vector Analysis
                        </span>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                        <RadarChart data={radarData}>
                            <PolarGrid stroke="rgba(255,255,255,0.08)" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                            <Radar name="Score" dataKey="A" stroke="#00D4FF" fill="#00D4FF" fillOpacity={0.2} strokeWidth={2} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Report cards */}
            <div className="grid-2">
                {[
                    { title: 'Executive Security Summary', period: 'March 2026', desc: 'High-level threat landscape overview for C-Suite stakeholders.', type: 'PDF' },
                    { title: 'SOC Analyst Weekly Report', period: 'Week 9, 2026', desc: 'Detailed incident analysis and response metrics for SOC team.', type: 'PDF' },
                    { title: 'Compliance Audit Report', period: 'Q1 2026', desc: 'ISO 27001 and SOC 2 compliance assessment results.', type: 'XLSX' },
                    { title: 'Threat Intelligence Brief', period: 'March 2026', desc: 'Latest threat actor TTPs and indicators of compromise.', type: 'PDF' },
                ].map(r => (
                    <div key={r.title} className="glass-card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{r.title}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{r.period}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.desc}</div>
                        </div>
                        <button className="btn btn-outline" style={{ marginLeft: 16, flexShrink: 0 }}>
                            <Download size={13} /> {r.type}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
