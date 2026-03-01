require('dotenv').config();
const mongoose = require('mongoose');
const Threat = require('./models/Threat');
const Alert = require('./models/Alert');
const Log = require('./models/Log');

const threatTypes = ['Malware', 'Phishing', 'DDoS', 'Ransomware', 'Insider Threat', 'SQL Injection', 'Brute Force', 'Zero-Day'];
const severities = ['Critical', 'High', 'Medium', 'Low'];
const statuses = ['Active', 'Blocked', 'Investigating', 'Resolved'];
const locations = [
    { name: 'Russia', code: 'RU', lat: 55.75, lng: 37.61 },
    { name: 'China', code: 'CN', lat: 39.90, lng: 116.40 },
    { name: 'North Korea', code: 'KP', lat: 39.03, lng: 125.76 },
    { name: 'Iran', code: 'IR', lat: 35.68, lng: 51.41 },
    { name: 'Brazil', code: 'BR', lat: -15.77, lng: -47.92 },
    { name: 'Romania', code: 'RO', lat: 44.43, lng: 26.10 },
    { name: 'Ukraine', code: 'UA', lat: 50.45, lng: 30.52 },
    { name: 'Vietnam', code: 'VN', lat: 21.02, lng: 105.83 },
    { name: 'Nigeria', code: 'NG', lat: 9.07, lng: 7.39 },
    { name: 'India', code: 'IN', lat: 28.61, lng: 77.20 },
    { name: 'Germany', code: 'DE', lat: 52.52, lng: 13.40 },
    { name: 'United States', code: 'US', lat: 38.89, lng: -77.03 },
    { name: 'United Kingdom', code: 'GB', lat: 51.50, lng: -0.12 },
    { name: 'Turkey', code: 'TR', lat: 39.92, lng: 32.85 },
    { name: 'Pakistan', code: 'PK', lat: 33.72, lng: 73.06 },
];

const logSources = ['Firewall', 'IDS/IPS', 'SIEM', 'Endpoint', 'Network', 'Auth Server', 'API Gateway'];
const logLevels = ['INFO', 'WARN', 'ERROR', 'CRITICAL', 'DEBUG'];
const logEvents = [
    'Login Attempt', 'Port Scan Detected', 'Brute Force Attempt', 'Firewall Rule Triggered',
    'Malware Signature Match', 'Unauthorized Access', 'Configuration Change', 'Service Restart',
    'SSL Certificate Expiry Warning', 'Database Query Anomaly', 'User Privilege Escalation',
    'VPN Connection Established', 'Outbound Traffic Anomaly', 'File Integrity Check Failed',
    'DNS Tunneling Detected', 'API Rate Limit Exceeded'
];

const categories = ['Intrusion', 'Malware', 'Policy Violation', 'Data Breach', 'Anomaly', 'Vulnerability'];
const alertTitles = [
    'Critical Malware Outbreak Detected',
    'Ransomware Activity on Endpoint',
    'DDoS Attack In Progress',
    'Phishing Campaign Targeting Employees',
    'Insider Threat Activity Flagged',
    'SQL Injection Attempt on Database Server',
    'Brute Force Attack on SSH Service',
    'Suspicious Admin Login from Unusual Location',
    'Data Exfiltration Attempt Detected',
    'Zero-Day Exploit in Production System',
    'Multiple Failed Auth Attempts',
    'Unauthorized VPN Access Detected',
    'Firewall Policy Violation',
    'Certificate Compromise Suspected',
    'Lateral Movement Detected in Network'
];

const genIp = () => `${Math.floor(Math.random() * 220) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254) + 1}`;
const randItem = arr => arr[Math.floor(Math.random() * arr.length)];
const randDate = (daysBack = 7) => new Date(Date.now() - Math.random() * daysBack * 24 * 3600 * 1000);

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing
        await Promise.all([Threat.deleteMany(), Alert.deleteMany(), Log.deleteMany()]);
        console.log('Cleared existing data');

        // Seed 150 threats
        const threats = Array.from({ length: 150 }, () => {
            const loc = randItem(locations);
            return {
                sourceIp: genIp(),
                location: loc.name,
                locationCode: loc.code,
                lat: loc.lat + (Math.random() - 0.5) * 3,
                lng: loc.lng + (Math.random() - 0.5) * 3,
                threatType: randItem(threatTypes),
                severity: randItem(severities),
                status: randItem(statuses),
                timestamp: randDate(7)
            };
        });
        await Threat.insertMany(threats);
        console.log(`✅ Seeded ${threats.length} threats`);

        // Seed 60 alerts
        const alerts = Array.from({ length: 60 }, (_, i) => ({
            title: randItem(alertTitles),
            description: `Automated detection: ${randItem(threatTypes)} activity identified targeting ${randItem(['web server', 'database', 'endpoint', 'network gateway', 'auth service'])}. Immediate investigation recommended.`,
            severity: randItem(severities),
            category: randItem(categories),
            source: randItem(logSources),
            affectedSystem: `SYS-${Math.floor(Math.random() * 900) + 100}`,
            resolved: Math.random() > 0.6,
            timestamp: randDate(7)
        }));
        await Alert.insertMany(alerts);
        console.log(`✅ Seeded ${alerts.length} alerts`);

        // Seed 300 logs
        const logs = Array.from({ length: 300 }, () => {
            const event = randItem(logEvents);
            const level = randItem(logLevels);
            return {
                event,
                source: randItem(logSources),
                level,
                message: `[${level}] ${event} - ${randItem(['Connection dropped', 'Packet filtered', 'Session terminated', 'Rule matched', 'Anomaly score: high', 'Block action applied', 'Alert created', 'Logged for audit'])}.`,
                ip: genIp(),
                timestamp: randDate(3)
            };
        });
        await Log.insertMany(logs);
        console.log(`✅ Seeded ${logs.length} logs`);

        console.log('🎉 Database seeded successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Seed error:', err);
        process.exit(1);
    }
}

seed();
