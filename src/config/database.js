const mongoose = require('mongoose');
const env = require('./env');
const logger = require('./logger');

async function connectDatabase(uri = env.mongoUri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    autoIndex: !env.isProduction,
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 10000,
  });
  logger.info('MongoDB connected');
}

module.exports = { connectDatabase };
