const mongoose = require('mongoose');
const pkg = require('../../package.json');

const getSystemStatus = async (req, res) => {
  const dbStates = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  const status = {
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
    version: pkg.version,
    db: dbStates[mongoose.connection.readyState]
  };
  res.json({ success: true, data: status });
};

module.exports = { getSystemStatus };
