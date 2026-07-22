import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyTopic, detectKbGap } from './analyticsHelpers.js';

const HOSTEL_PRICE_REPLY = `Day scholars can stay in the boarding house for a night if they sign in for a night. You would need to complete a 'boarding pass request' form for either the Preparatory or College phase.

However, I don't have the specific price for a single night's stay in the hostel. Please contact the Finance Department on 041 492 2446 for a definitive answer regarding the cost.`;

const HOSTEL_LIST_REPLY = `Woodridge boarding residences:

Prep (Grades 4–7):
• Oriole (girls)
• Kingfisher (boys)

College (Grades 8–12):
• Carter Residence
• Founders Residence
• Starck Residence
• Kohler Residence

Each residence has house parents on site. For a tour or availability, contact admissions@woodridge.co.za.`;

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

test('classifyTopic tags boarding contact question despite boarding typo', () => {
  const question =
    'who can i contact if i want to ask a question about boys boardinng';
  assert.equal(classifyTopic(question, [question]), 'boarding');
});

test('classifyTopic tags sport and extramurals separately from academics', () => {
  assert.equal(
    classifyTopic("I've heard that sport is compulsory in the prep. what if my child is not sporty and more into art", [
      "I've heard that sport is compulsory in the prep. what if my child is not sporty and more into art",
    ]),
    'sport',
  );
  assert.equal(
    classifyTopic('Is there a fixture this weekend?', ['Is there a fixture this weekend?']),
    'sport',
  );
  assert.equal(
    classifyTopic('What was the 2025 matric average?', ['What was the 2025 matric average?']),
    'academics',
  );
});

test('classifyTopic tags job applications as admissions not staff', () => {
  assert.equal(
    classifyTopic('I need to apply for the Business Studies teacher position', [
      'I need to apply for the Business Studies teacher position',
    ]),
    'admissions',
  );
});

test('classifyTopic tags open day as admissions', () => {
  assert.equal(
    classifyTopic('when is the next open day', ['when is the next open day']),
    'admissions',
  );
});

test('detectKbGap flags missing price even when procedural context is provided', () => {
  assert.equal(
    detectKbGap(HOSTEL_PRICE_REPLY, {
      topic: 'boarding',
      question: 'How much is a boarding pass for one night?',
    }),
    'yes',
  );
});

test('detectKbGap stays no for a substantive fee answer from KB', () => {
  const reply =
    'Boarding fees for 2026 are R98,500 per term. Day scholars who stay overnight use a boarding pass — contact Finance on 041 492 2446 for ad-hoc night rates if needed.';
  assert.equal(
    detectKbGap(reply, { topic: 'fees', question: 'What are boarding fees for 2026?' }),
    'no',
  );
});

test('detectKbGap flags explicit missing cost phrasing', () => {
  assert.equal(
    detectKbGap("I don't have the exact cost for that excursion.", {
      topic: 'fees',
      question: 'How much is the Grade 8 excursion?',
    }),
    'yes',
  );
});

test('detectKbGap partial when hedged fixture reply does not answer the when question', () => {
  const reply =
    'Fixtures are subject to change. For the latest times, check the derby-days page or contact the sports office.';
  assert.equal(
    detectKbGap(reply, { topic: 'sport', question: 'When is the next rugby derby?' }),
    'partial',
  );
});

test('detectKbGap partial when best-hostel question only gets a residence list', () => {
  assert.equal(
    detectKbGap(HOSTEL_LIST_REPLY, {
      topic: 'boarding',
      question: "What's the best hostel at Woodridge?",
    }),
    'partial',
  );
});

test('detectKbGap stays no when a who question is answered from KB', () => {
  const reply =
    'Jacques Botha is the Deputy Head of Operations at Woodridge College. He oversees day-to-day campus operations. For direct enquiries, contact reception on 041 492 0000.';
  assert.equal(
    detectKbGap(reply, { topic: 'staff', question: "Who's Jacques Botha?" }),
    'no',
  );
});

test('detectKbGap stays no for casual acknowledgements', () => {
  assert.equal(
    detectKbGap('Thank you for the feedback.', { topic: 'general', question: 'Tuff' }),
    'no',
  );
  assert.equal(
    detectKbGap("You're welcome! Is there anything else I can help you with?", {
      topic: 'general',
      question: 'Shot',
    }),
    'no',
  );
});

test('detectKbGap partial when yes-no question gets unable to confirm', () => {
  assert.equal(
    detectKbGap('I am unable to confirm whether that event is still on the calendar.', {
      topic: 'sport',
      question: 'Is the derby still on Saturday?',
    }),
    'partial',
  );
});

test('detectKbGap stays no when a list question gets a full list answer', () => {
  assert.equal(
    detectKbGap(HOSTEL_LIST_REPLY, {
      topic: 'boarding',
      question: 'What are the boarding residences at Woodridge?',
    }),
    'no',
  );
});
