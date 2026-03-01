const express = require('express');
const router = express.Router();
const Threat = require('../models/Threat');

// GET /api/threats?page=1&limit=20&severity=Critical
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const filter = {};
        if (req.query.severity) filter.severity = req.query.severity;
        if (req.query.threatType) filter.threatType = req.query.threatType;
        if (req.query.status) filter.status = req.query.status;

        const [threats, total] = await Promise.all([
            Threat.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limit),
            Threat.countDocuments(filter)
        ]);
        res.json({ threats, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/threats/:id
router.get('/:id', async (req, res) => {
    try {
        const threat = await Threat.findById(req.params.id);
        if (!threat) return res.status(404).json({ error: 'Not found' });
        res.json(threat);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
