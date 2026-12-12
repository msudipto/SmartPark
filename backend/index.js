const express = require('express');
const { rateLimit } = require('express-rate-limit');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const port = process.env.PORT || 3000;
const demo = process.env.SMARTPARK_DEMO === '1';
const host = process.env.HOST || (demo ? '127.0.0.1' : undefined);

function createSpotQuery() {
  if (demo) {
    const { DatabaseSync } = require('node:sqlite');
    const database = new DatabaseSync(':memory:');
    database.exec('CREATE TABLE Spots (id INTEGER PRIMARY KEY, available INTEGER NOT NULL)');
    const insert = database.prepare('INSERT INTO Spots VALUES (?, ?)');
    for (let id = 1; id <= 5; id++) insert.run(id, 1);
    const query = database.prepare('SELECT * FROM Spots');
    return async () => query.all();
  }

  const pool = require('mysql2/promise').createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    serverPublicKey: process.env.DB_SERVER_PUBLIC_KEY,
    database: process.env.DB,
  });
  return async () => {
    const [rows] = await pool.query('SELECT * FROM Spots');
    return rows;
  };
}

const readSpots = createSpotQuery();
const spotsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Request limit reached. Please try again later.' },
});

app.get('/', (req, res) => {
  res.json({ service: 'SmartPark', mode: demo ? 'sample' : 'mysql' });
});

app.get('/getSpots', spotsLimiter, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (demo) res.set('X-SmartPark-Data', 'sample');
  try {
    res.json(await readSpots());
  } catch (error) {
    console.error('GET /getSpots database error:', error.code);
    res.status(500).json({ error: 'Unable to retrieve spots.' });
  }
});

// Accept the names used by the original project as well as the standard Stripe names.
const secretKey = process.env.STRIPE_SECRET_KEY || process.env.secret;
const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY || process.env.publishable_key;
const checkoutLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 });

function requireTestKeys(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (!secretKey?.startsWith('sk_test_') || !publishableKey?.startsWith('pk_test_')) {
    return res.status(503).json({ error: 'Stripe test checkout is unavailable.' });
  }
  next();
}

app.get('/checkout-config', checkoutLimiter, requireTestKeys, (req, res) => {
  res.json({ publishableKey, checkoutId: randomUUID() });
});

app.post('/create-intent', checkoutLimiter, requireTestKeys, express.json({ limit: '1kb' }), async (req, res) => {
  const checkoutId = req.body?.checkoutId;
  if (typeof checkoutId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(checkoutId)) {
    return res.status(400).json({ error: 'Invalid checkout ID.' });
  }
  try {
    const response = await fetch('https://api.stripe.com/v1/payment_intents', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + secretKey,
        'Idempotency-Key': 'smartpark-' + checkoutId,
      },
      body: new URLSearchParams({ amount: '1099', currency: 'usd', 'payment_method_types[]': 'card' }),
      signal: AbortSignal.timeout(12000),
      redirect: 'error',
    });
    const intent = await response.json();
    if (!response.ok || intent.livemode !== false || !intent.client_secret) {
      throw new Error('Invalid test intent');
    }
    res.json({ client_secret: intent.client_secret });
  } catch {
    res.status(502).json({ error: 'Unable to start Stripe test checkout.' });
  }
});

module.exports = app.listen(port, host, () => {
  console.log(`SmartPark server listening on port ${port} (${demo ? 'sample data' : 'MySQL'})`);
});
