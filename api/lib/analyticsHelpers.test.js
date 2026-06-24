import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyTopic, detectKbGap } from './analyticsHelpers.js';

const HOSTEL_PRICE_REPLY = `Day scholars can stay in the boarding house for a night if they sign in for a night. You would need to complete a 'boarding pass request' form for either the Preparatory or College phase.

However, I don't have the specific price for a single night's stay in the hostel. Please contact the Finance Department on 041 492 2446 for a definitive answer regarding the cost.`;

test('classifyTopic tags hostel question as boarding even after a fees question', () => {
  const session = ['What are Grade 8 fees?', "What's the best hostel at Woodridge?"];
  assert.equal(
    classifyTopic("What's the best hostel at Woodridge?", session),
    'boarding',
  );
});

test('classifyTopic tags staff question as staff even after a fees question', () => {
  const session = ['How much is tuition?', "Who's Jacques Botha?"];
  assert.equal(classifyTopic("Who's Jacques Botha?", session), 'staff');
});

test('classifyTopic inherits prior topic for short follow-ups', () => {
  const session = ['What are the boarding options?', 'college'];
  assert.equal(classifyTopic('college', session), 'boarding');
});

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

test('detectKbGap stays no for substantive boarding list with contact footnote', () => {
  const reply = `Woodridge boarding residences:

Prep (Grades 4–7):
• Oriole (girls)
• Kingfisher (boys)

College (Grades 8–12):
• Carter Residence
• Founders Residence
• Starck Residence
• Kohler Residence

Each residence has house parents on site. For a tour or availability, contact admissions@woodridge.co.za.`;
  assert.equal(detectKbGap(reply, { topic: 'boarding' }), 'no');
});

test('detectKbGap stays no for staff answer from KB', () => {
  const reply =
    'Jacques Botha is the Deputy Head of Operations at Woodridge College. He oversees day-to-day campus operations. For direct enquiries, contact reception on 041 492 0000.';
  assert.equal(detectKbGap(reply, { topic: 'staff' }), 'no');
});

test('detectKbGap stays no for casual acknowledgements', () => {
  assert.equal(detectKbGap('Thank you for the feedback.', { topic: 'general' }), 'no');
  assert.equal(
    detectKbGap("You're welcome! Is there anything else I can help you with?", { topic: 'general' }),
    'no',
  );
});

test('detectKbGap stays no for generic unable-to-confirm without missing value', () => {
  assert.equal(
    detectKbGap('I am unable to confirm whether that event is still on the calendar.', {
      topic: 'academics',
    }),
    'no',
  );
});
