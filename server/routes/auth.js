const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const defaultSecret = 'supersecret_threatnova_key_2026';

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        let user = await User.findOne({ username });

        // For demo purposes, auto-create the 'admin' user if it doesn't exist
        if (!user && username === 'admin' && password === 'admin') {
            const hashed = await bcrypt.hash('admin', 10);
            user = await User.create({ username: 'admin', password: hashed, role: 'admin', name: 'Admin User' });
        }

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user._id, username: user.username, role: user.role, name: user.name },
            process.env.JWT_SECRET || defaultSecret,
            { expiresIn: '8h' }
        );

        res.json({ token, user: { username: user.username, role: user.role, name: user.name } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/auth/verify (optional endpoint to check if token is still valid)
router.get('/me', require('../middleware/auth'), (req, res) => {
    res.json({ user: req.user });
});

module.exports = router;
