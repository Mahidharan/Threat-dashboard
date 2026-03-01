import React from 'react';

const configs = {
    Critical: { cls: 'badge-critical', dot: '#FF3B3B' },
    High: { cls: 'badge-high', dot: '#F59E0B' },
    Medium: { cls: 'badge-medium', dot: '#00D4FF' },
    Low: { cls: 'badge-low', dot: '#10B981' },
};

export default function SeverityBadge({ severity }) {
    const cfg = configs[severity] || configs.Low;
    return (
        <span className={`badge ${cfg.cls}`}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.dot, display: 'inline-block' }} />
            {severity}
        </span>
    );
}
