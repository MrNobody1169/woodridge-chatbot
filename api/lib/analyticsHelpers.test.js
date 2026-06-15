import assert from 'node:assert/strict';
import test from 'node:test';
import { detectKbGap } from './analyticsHelpers.js';

const HOSTEL_PRICE_REPLY = `Day scholars can stay in the boarding house for a night if they sign in for a night. You would need to complete a 'boarding pass request' form for either the Preparatory or College phase.

However, I don't have the specific price for a single night's stay in the hostel. Please contact the Finance Department on 041 492 2446 for a definitive answer regarding the cost.`;

test('detectKbGap flags missing price even when procedural context is provided', () => {
  assert.equal(detectKbGap(HOSTEL_PRICE_REPLY, { topic: 'boarding' }), 'yes');
});

test('detectKbGap stays no for a substantive fee answer from KB', () => {
  const reply =
    'Boarding fees for 2026 are R98,500 per term. Day scholars who stay overnight use a boarding pass — contact Finance on 041 492 2446 for ad-hoc night rates if needed.';
  assert.equal(detectKbGap(reply, { topic: 'fees' }), 'no');
});

test('detectKbGap flags explicit missing cost phrasing', () => {
  assert.equal(
    detectKbGap("I don't have the exact cost for that excursion.", { topic: 'fees' }),
    'yes',
  );
});

test('detectKbGap partial when hedged and mostly referral without strong gap admission', () => {
  const reply =
    'Fixtures are subject to change. For the latest times, check the derby-days page or contact the sports office.';
  assert.equal(detectKbGap(reply, { topic: 'academics' }), 'partial');
});
