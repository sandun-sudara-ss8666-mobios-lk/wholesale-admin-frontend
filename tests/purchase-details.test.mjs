import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findPurchase, purchaseDetails } from '../src/utils/purchaseDetails.js';

const bundle = { id: 7, bundle_package_name: 'SMS Pack', price: 750, sms_credit_count: 1000, bundle_package_days: 45, is_hidden: 'N' };

test('bundle checkout shows one-time price, credit quantity and actual validity', () => {
  const details = purchaseDetails(bundle, 'bundle');
  assert.equal(details.valid, true);
  assert.equal(details.title, 'SMS Pack');
  assert.equal(details.days, 45);
  assert.equal(details.setupPrice, 0);
  assert.ok(details.priceLabel.includes('750'));
  assert.deepEqual(details.benefits, ['1,000 SMS credits']);
});

test('subscription summary accepts API price and custom feature display text', () => {
  const details = purchaseDetails({ id: 1, subscription_name: 'Growth', price: 999, subscription_days: 30,
    features: [{ name: 'SMS', type: 'integer', value: 50, display_text: '50 SMS credits included' }] });
  assert.equal(details.price, 999);
  assert.deepEqual(details.benefits, ['50 SMS credits included']);
});

test('checkout reloads the selected bundle through the existing paginated API', async () => {
  const pages = [];
  const result = await findPurchase(async ({ path, requestBody }) => {
    assert.equal(path, '/bundle-package/list');
    pages.push(requestBody.page);
    return { data: { data: { data: requestBody.page === 2 ? [bundle] : [], totalPages: 2 } } };
  }, 'bundle', 7);
  assert.deepEqual(pages, [1, 2]);
  assert.equal(result.id, 7);
});

test('missing, hidden and invalid packages prevent checkout', async () => {
  await assert.rejects(findPurchase(() => { throw new Error('should not request'); }, 'bundle', NaN), /Choose a package/);
  for (const item of [{ ...bundle, is_hidden: 'Y' }, { ...bundle, price: 'invalid' }, { ...bundle, bundle_package_days: 0 }]) {
    await assert.rejects(findPurchase(async () => ({ data: { data: { data: [item] } } }), 'bundle', 7), /no longer available/);
  }
});
