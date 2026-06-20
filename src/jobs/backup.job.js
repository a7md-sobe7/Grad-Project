const cron = require('node-cron');
const logger = require('../config/logger');

async function prepareBackup() {
  logger.info('Backup preparation hook executed. Configure mongodump/cloud snapshot in production.');
}

function startBackupJob() {
  cron.schedule('0 3 * * *', () => prepareBackup().catch((error) => logger.error({ error }, 'Backup job failed')));
}

module.exports = { startBackupJob, prepareBackup };
