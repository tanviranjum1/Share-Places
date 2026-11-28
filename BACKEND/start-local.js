const path = require('path');
const dotenv = require('dotenv');

const configPath = path.join(__dirname, '.env.manual-test');
const result = dotenv.config({ path: configPath, override: true });

if (result.error) {
  console.error(
    'Local startup config is missing. Create BACKEND/.env.manual-test from the documented manual-test settings.'
  );
  process.exit(1);
}

try {
  const databaseUrl = new URL(process.env.MONGODB_URI);
  const databaseName = databaseUrl.pathname.replace(/^\//, '');
  if (
    databaseUrl.protocol !== 'mongodb:' ||
    !['127.0.0.1', 'localhost'].includes(databaseUrl.hostname) ||
    databaseName !== 'share_places_manual_test'
  ) {
    throw new Error('MONGODB_URI must target localhost/share_places_manual_test');
  }
} catch (error) {
  console.error(`Refusing unsafe local database configuration: ${error.message}`);
  process.exit(1);
}

require('./app');
