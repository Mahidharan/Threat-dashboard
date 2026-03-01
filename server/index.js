const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));

// We can optionally protect other routes here, but to keep the demo simple
// and allow mock frontend views, we'll just expose them for now. 
// A full production app would use: app.use('/api/stats', require('./middleware/auth'), require('./routes/stats'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/threats', require('./routes/threats'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/logs', require('./routes/logs'));

// Health check
app.get('/', (req, res) => res.json({ status: 'ThreatNova API running' }));

// Socket.io – emit live threat every 4 seconds
const Threat = require('./models/Threat');
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  const threatTypes = ['Malware', 'Phishing', 'DDoS', 'Ransomware', 'Insider Threat', 'SQL Injection', 'Brute Force', 'Zero-Day'];
  const severities = ['Critical', 'High', 'Medium', 'Low'];
  const countries = [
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
  ];

  const genIp = () =>
    `${Math.floor(Math.random() * 255) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 254) + 1}`;

  const interval = setInterval(async () => {
    try {
      const country = countries[Math.floor(Math.random() * countries.length)];
      const severity = severities[Math.floor(Math.random() * severities.length)];
      const threat = {
        _id: new mongoose.Types.ObjectId(),
        sourceIp: genIp(),
        location: country.name,
        locationCode: country.code,
        lat: country.lat + (Math.random() - 0.5) * 5,
        lng: country.lng + (Math.random() - 0.5) * 5,
        threatType: threatTypes[Math.floor(Math.random() * threatTypes.length)],
        severity,
        timestamp: new Date(),
        status: 'Active'
      };
      socket.emit('newThreat', threat);
    } catch (e) {
      console.error('Socket emit error:', e);
    }
  }, 4000);

  socket.on('disconnect', () => {
    clearInterval(interval);
    console.log('🔌 Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 ThreatNova API running on port ${PORT}`));
