const express = require('express');
const router = express.Router();
const Log = require('../models/Log');

// GET /api/logs?page=1&limit=50&level=ERROR
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const filter = {};
        if (req.query.level) filter.level = req.query.level;
        if (req.query.source) filter.source = req.query.source;

        const [logs, total] = await Promise.all([
            Log.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limit),
            Log.countDocuments(filter)
        ]);
        res.json({ logs, total, page, pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
