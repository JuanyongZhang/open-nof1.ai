import cron from 'node-cron';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const BASE_URL = process.env.NEXT_PUBLIC_URL || 'http://localhost:3000';
const CRON_SECRET = process.env.CRON_SECRET_KEY;

if (!CRON_SECRET) {
  console.error('❌ CRON_SECRET_KEY is not set in .env file');
  console.error('Please add CRON_SECRET_KEY to your .env file');
  process.exit(1);
}

// Generate JWT token
const token = jwt.sign(
  { purpose: 'cron', iat: Math.floor(Date.now() / 1000) },
  CRON_SECRET,
  { expiresIn: '1y' }
);

console.log('🚀 Cron jobs started...');
console.log(`📍 Target URL: ${BASE_URL}`);
console.log('');

// Metrics collection (every 20 seconds)
cron.schedule('*/20 * * * * *', async () => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/cron/20-seconds-metrics-interval?token=${token}`
    );
    const result = await response.text();
    console.log(`[${new Date().toISOString()}] ✅ Metrics: ${result}`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] ❌ Metrics Error:`, error.message);
  }
});

// Trading execution (every 3 minutes)
cron.schedule('*/3 * * * *', async () => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/cron/3-minutes-run-interval?token=${token}`
    );
    const result = await response.text();
    console.log(`[${new Date().toISOString()}] 🤖 Trading: ${result}`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] ❌ Trading Error:`, error.message);
  }
});

console.log('⏰ Cron Schedule:');
console.log('  - Metrics: Every 20 seconds');
console.log('  - Trading: Every 3 minutes');
console.log('');
console.log('Press Ctrl+C to stop');

