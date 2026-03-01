const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    severity: {
        type: String,
        enum: ['Critical', 'High', 'Medium', 'Low'],
        required: true
    },
    category: {
        type: String,
        enum: ['Intrusion', 'Malware', 'Policy Violation', 'Data Breach', 'Anomaly', 'Vulnerability'],
        default: 'Anomaly'
    },
    source: { type: String, default: 'IDS/IPS' },
    affectedSystem: { type: String, default: 'Unknown' },
    resolved: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
