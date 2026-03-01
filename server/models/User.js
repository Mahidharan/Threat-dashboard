const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'analyst', 'viewer'], default: 'analyst' },
    name: { type: String, default: 'SOC Analyst' }
});

module.exports = mongoose.model('User', userSchema);
