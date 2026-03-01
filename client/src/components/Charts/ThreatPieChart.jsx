import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#FF3B3B', '#F59E0B', '#00D4FF', '#8B5CF6', '#10B981', '#F97316', '#EC4899'];

const DEFAULT_DATA = [
    { name: 'Malware', value: 34 },
    { name: 'Phishing', value: 22 },
    { name: 'DDoS', value: 18 },
    { name: 'Ransomware', value: 14 },
    { name: 'Insider Threat', value: 7 },
    { name: 'Brute Force', value: 5 },
];

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div className="custom-tooltip">
                <p style={{ color: payload[0].payload.fill, fontWeight: 600 }}>{payload[0].name}</p>
                <p style={{ color: 'var(--text-secondary)' }}>{payload[0].value} threats</p>
            </div>
        );
    }
    return null;
};

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.06) return null;
    const RADIAN = Math.PI / 180;
    const r = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + r * Math.cos(-midAngle * RADIAN);
    const y = cy + r * Math.sin(-midAngle * RADIAN);
    return (
        <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
};

export default function ThreatPieChart({ data }) {
    const chartData = data && data.length ? data : DEFAULT_DATA;

    return (
        <ResponsiveContainer width="100%" height={220}>
            <PieChart>
                <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    innerRadius={50}
                    labelLine={false}
                    label={renderCustomLabel}
                    dataKey="value"
                >
                    {chartData.map((entry, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
                    ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                    formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{value}</span>}
                    iconType="circle"
                    iconSize={8}
                />
            </PieChart>
        </ResponsiveContainer>
    );
}
