import React, { useEffect, useState, useRef } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Area, AreaChart
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="custom-tooltip">
                <p style={{ color: 'var(--text-muted)', marginBottom: 4, fontSize: 11 }}>{label}</p>
                {payload.map(p => (
                    <p key={p.name} style={{ color: p.color, font: '12px Inter, sans-serif' }}>
                        {p.name}: <strong>{p.value}</strong>
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

export default function AttackLineChart({ data = [] }) {
    const [liveData, setLiveData] = useState(data.length ? data : generateInitial());

    function generateInitial() {
        const now = new Date();
        return Array.from({ length: 20 }, (_, i) => {
            const t = new Date(now - (19 - i) * 30000);
            return {
                time: t.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                attacks: Math.floor(Math.random() * 60) + 10,
                blocked: Math.floor(Math.random() * 45) + 5,
            };
        });
    }

    useEffect(() => {
        if (data.length) { setLiveData(data); return; }
        const interval = setInterval(() => {
            setLiveData(prev => {
                const now = new Date();
                const next = {
                    time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                    attacks: Math.floor(Math.random() * 60) + 10,
                    blocked: Math.floor(Math.random() * 45) + 5,
                };
                return [...prev.slice(-19), next];
            });
        }, 3000);
        return () => clearInterval(interval);
    }, [data]);

    return (
        <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={liveData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                    <linearGradient id="attackGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF3B3B" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#FF3B3B" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="blockedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                    dataKey="time"
                    tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="attacks" name="Attacks" stroke="#FF3B3B" strokeWidth={2} fill="url(#attackGrad)" dot={false} activeDot={{ r: 4, fill: '#FF3B3B' }} />
                <Area type="monotone" dataKey="blocked" name="Blocked" stroke="#00D4FF" strokeWidth={2} fill="url(#blockedGrad)" dot={false} activeDot={{ r: 4, fill: '#00D4FF' }} />
            </AreaChart>
        </ResponsiveContainer>
    );
}
