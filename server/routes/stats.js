const express = require('express');
const router = express.Router();
const Threat = require('../models/Threat');
const Alert = require('../models/Alert');

// GET /api/stats – dashboard overview metrics
router.get('/', async (req, res) => {
    try {
        const [
            activeThreats,
            criticalAlerts,
            blockedAttacks,
            totalThreats,
            severityBreakdown,
            typeBreakdown,
            hourlyData
        ] = await Promise.all([
            Threat.countDocuments({ status: 'Active' }),
            Alert.countDocuments({ severity: 'Critical', resolved: false }),
            Threat.countDocuments({ status: 'Blocked' }),
            Threat.countDocuments(),
            Threat.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
            Threat.aggregate([{ $group: { _id: '$threatType', count: { $sum: 1 } } }]),
            Threat.aggregate([
                {
                    $group: {
                        _id: { $hour: '$timestamp' },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { '_id': 1 } },
                { $limit: 24 }
            ])
        ]);

        // Health score: 100 - weighted penalty from active and critical threats
        const healthScore = Math.max(
            0,
            Math.min(100, Math.round(100 - (activeThreats * 0.5) - (criticalAlerts * 2)))
        );

        // Chart data for line chart – last 12 hours simulation
        const now = new Date();
        const chartData = Array.from({ length: 12 }, (_, i) => {
            const hour = new Date(now);
            hour.setHours(hour.getHours() - (11 - i));
            const found = hourlyData.find(h => h._id === hour.getHours());
            return {
                time: hour.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                attacks: found ? found.count : Math.floor(Math.random() * 40) + 5,
                blocked: Math.floor(Math.random() * 30) + 2,
            };
        });

        // Threat type breakdown for pie chart
        const pieData = typeBreakdown.map(t => ({ name: t._id, value: t.count }));

        res.json({
            activeThreats,
            criticalAlerts,
            blockedAttacks,
            totalThreats,
            healthScore,
            chartData,
            pieData,
            severityBreakdown: severityBreakdown.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {})
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
