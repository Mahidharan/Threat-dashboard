const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
    event: { type: String, required: true },
    source: { type: String, required: true },
    level: {
        type: String,
        enum: ['INFO', 'WARN', 'ERROR', 'CRITICAL', 'DEBUG'],
        default: 'INFO'
    },
    message: { type: String, required: true },
    ip: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Log', logSchema);
