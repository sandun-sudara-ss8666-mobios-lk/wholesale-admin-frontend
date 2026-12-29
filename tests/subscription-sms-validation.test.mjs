import assert from 'node:assert/strict';
import { test } from 'node:test';
import subscriptionSchema from '../src/schema/Subscription/addSubscriptionSchema.js';
import { buildFeaturePayload } from '../src/components/Subscriptions/subscriptionFeatureUtils.js';

const schema = subscriptionSchema.pick([
  'SmsEnabled', 'SmsIncludedCredits', 'SmsDisplayText', 'SmsBundleTopups',
]);
const enabled = {
  SmsEnabled: true, SmsIncludedCredits: '0', SmsDisplayText: 'SMS credits included', SmsBundleTopups: true,
};

test('disabled SMS strips hidden fields, including invalid retained values', async () => {
  const result = await schema.validate({ ...enabled, SmsEnabled: false, SmsIncludedCredits: '-1', SmsDisplayText: 'a'.repeat(256) });
  assert.deepEqual(result, { SmsEnabled: false });
});

test('enabled SMS accepts zero and maximum credit quantities without price or threshold', async () => {
  for (const credits of ['0', '100', '2147483647']) {
    const result = await schema.validate({ ...enabled, SmsIncludedCredits: credits });
    assert.equal(result.SmsIncludedCredits, credits);
    assert.equal(result.SmsDisplayText, enabled.SmsDisplayText);
  }
});

test('invalid credit quantities produce field-specific errors', async () => {
  for (const value of ['', null, undefined, ' ', '-1', '1.5', '1e3', '2147483648']) {
    await assert.rejects(schema.validate({ ...enabled, SmsIncludedCredits: value }), error => error.path === 'SmsIncludedCredits');
  }
});

test('display text is optional, trimmed and limited to 255 characters', async () => {
  assert.equal((await schema.validate({ ...enabled, SmsDisplayText: undefined })).SmsDisplayText, '');
  assert.equal((await schema.validate({ ...enabled, SmsDisplayText: '  Included SMS  ' })).SmsDisplayText, 'Included SMS');
  await assert.rejects(schema.validate({ ...enabled, SmsDisplayText: 'a'.repeat(256) }), error => error.path === 'SmsDisplayText');
});

test('re-enabling SMS validates retained credit count again', async () => {
  const values = { ...enabled, SmsIncludedCredits: '-1' };
  await schema.validate({ ...values, SmsEnabled: false });
  await assert.rejects(schema.validate(values), error => error.path === 'SmsIncludedCredits');
});

test('SMS feature persists credit count and display text only while enabled', () => {
  const features = [{ id: 6, feature_key: 'sms_credits', value_type: 'integer' }];
  assert.deepEqual(buildFeaturePayload(features, enabled), [{ feature_id: 6, value: 0, display_text: enabled.SmsDisplayText }]);
  assert.deepEqual(buildFeaturePayload(features, { ...enabled, SmsEnabled: false }), []);
});
