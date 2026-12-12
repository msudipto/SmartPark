const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

test('sample parking and test checkout', async (t) => {
  process.env.HOST = '127.0.0.1';
  process.env.PORT = '0';
  process.env.SMARTPARK_DEMO = '1';
  process.env.STRIPE_SECRET_KEY = 'sk_test_' + 'fixture';
  process.env.STRIPE_PUBLISHABLE_KEY = 'pk_test_' + 'fixture';

  const server = require('./index');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = globalThis.fetch;
  const spots = await call(base + '/getSpots');
  assert.equal(spots.status, 200);
  assert.equal(spots.headers.get('x-smartpark-data'), 'sample');
  assert.equal((await spots.json()).filter(row => row.available).length, 5);

  const config = await call(base + '/checkout-config');
  const { publishableKey, checkoutId } = await config.json();
  assert.equal(publishableKey, process.env.STRIPE_PUBLISHABLE_KEY);
  assert.equal(config.headers.get('cache-control'), 'no-store');

  const createIntent = id => call(base + '/create-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ checkoutId: id, amount: 1, currency: 'eur' }),
  });

  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push({ url, options });
    return Response.json({ livemode: false, client_secret: 'test-intent' });
  });
  assert.equal((await createIntent('invalid')).status, 400);
  assert.equal(requests.length, 0);
  for (let n = 0; n < 2; n++) {
    const result = await createIntent(checkoutId);
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { client_secret: 'test-intent' });
  }
  assert.equal(requests.length, 2);
  for (const { url, options } of requests) {
    assert.equal(url, 'https://api.stripe.com/v1/payment_intents');
    assert.equal(options.headers['Idempotency-Key'], 'smartpark-' + checkoutId);
    assert.equal(options.body.get('amount'), '1099');
    assert.equal(options.body.get('currency'), 'usd');
  }

  globalThis.fetch.mock.mockImplementation(async () => Response.json({
    livemode: true, client_secret: 'unexpected',
  }));
  const rejected = await createIntent(checkoutId);
  assert.equal(rejected.status, 502);
  assert.deepEqual(await rejected.json(), { error: 'Unable to start Stripe test checkout.' });
});
