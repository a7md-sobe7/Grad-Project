const env = require('../config/env');
const logger = require('../config/logger');
const { startBookingExpiryJob } = require('./bookingExpiry.job');
const { startTokenCleanupJob } = require('./tokenCleanup.job');
const { startReminderJob } = require('./reminder.job');
const { startBackupJob } = require('./backup.job');

function startJobs() {
  if (!env.cron.enabled) {
    logger.info('Cron jobs disabled');
    return;
  }
  startBookingExpiryJob();
  startTokenCleanupJob();
  startReminderJob();
  startBackupJob();
  logger.info('Cron jobs started');
}

module.exports = { startJobs };
