const mongoose = require('mongoose');

const threatSchema = new mongoose.Schema({
    sourceIp: { type: String, required: true },
    location: { type: String, required: true },
    locationCode: { type: String, default: 'UN' },
    lat: { type: Number, default: 0 },
    lng: { type: Number, default: 0 },
    threatType: {
        type: String,
        enum: ['Malware', 'Phishing', 'DDoS', 'Ransomware', 'Insider Threat', 'SQL Injection', 'Brute Force', 'Zero-Day'],
        required: true
    },
    severity: {
        type: String,
        enum: ['Critical', 'High', 'Medium', 'Low'],
        required: true
    },
    status: {
        type: String,
        enum: ['Active', 'Blocked', 'Investigating', 'Resolved'],
        default: 'Active'
    },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Threat', threatSchema);
