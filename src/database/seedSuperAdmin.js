const User = require('../modules/users/user.model');
const { connectDatabase } = require('../config/database');
const logger = require('../config/logger');

async function seed() {
  await connectDatabase();
  const email = process.env.SUPER_ADMIN_EMAIL || 'admin@sokon.local';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'ChangeMe123!';
  const existing = await User.findOne({ email });
  if (existing) {
    logger.info('Super admin already exists');
    process.exit(0);
  }
  await User.create({ fullName: 'SOKON Super Admin', email, phone: '+200000000000', password, role: 'super_admin', isVerified: true });
  logger.info(`Super admin created: ${email}`);
  process.exit(0);
}

seed().catch((error) => {
  logger.error({ error }, 'Seed failed');
  process.exit(1);
});
