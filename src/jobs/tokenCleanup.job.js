const cron = require('node-cron');
const User = require('../modules/users/user.model');
const logger = require('../config/logger');

async function cleanupTokens() {
  const result = await User.updateMany({}, { $pull: { refreshTokens: { expiresAt: { $lte: new Date() } } } });
  logger.info({ modified: result.modifiedCount }, 'Cleaned stale refresh tokens');
}

function startTokenCleanupJob() {
  cron.schedule('30 2 * * *', () => cleanupTokens().catch((error) => logger.error({ error }, 'Token cleanup job failed')));
}

module.exports = { startTokenCleanupJob, cleanupTokens };
