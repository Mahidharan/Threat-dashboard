const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');

// GET /api/alerts?page=1&limit=20
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const filter = {};
        if (req.query.severity) filter.severity = req.query.severity;
        if (req.query.resolved !== undefined) filter.resolved = req.query.resolved === 'true';

        const [alerts, total] = await Promise.all([
            Alert.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limit),
            Alert.countDocuments(filter)
        ]);
        res.json({ alerts, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/alerts/:id/resolve
router.patch('/:id/resolve', async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(req.params.id, { resolved: true }, { new: true });
        if (!alert) return res.status(404).json({ error: 'Not found' });
        res.json(alert);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
