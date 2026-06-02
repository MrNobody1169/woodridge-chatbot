const TOPIC_RULES = [
  { topic: 'safeguarding', pattern: /guardian|bully|abuse|safeguard|saps|10111/i },
  { topic: 'wellbeing', pattern: /mental health|wellbeing|well-being|sadag|distress|counsel/i },
  { topic: 'fees', pattern: /fee|fees|skoolgeld|tuition|cost|price|pay|payment|billing|rebate|discount/i },
  { topic: 'bursaries', pattern: /bursary|bursaries|financial aid|beurs/i },
  { topic: 'boarding', pattern: /board|boarding|hostel|residence|house parent|weekend leave/i },
  { topic: 'admissions', pattern: /apply|application|admission|admissions|enrol|enroll|register|aansoek|melanie darlow|admin fee/i },
  { topic: 'medical', pattern: /medical|health|sanatorium|sick|medication|doctor|nurse/i },
  { topic: 'complaints', pattern: /complaint|unhappy|frustrated|problem with/i },
  { topic: 'foreign_nationals', pattern: /visa|passport|international|foreign|study permit/i },
  { topic: 'academics', pattern: /academic|grade|subject|curriculum|exam|matric|sport|extracurric/i },
  { topic: 'off_topic', pattern: /wouldn't be much help with that one|set up specifically for woodridge-related/i },
];

const KB_GAP_PATTERNS = [
  /don'?t have that detail/i,
  /don'?t have that information/i,
  /don'?t have that info/i,
  /i don'?t have that/i,
  /best bet is to contact/i,
  /they'?ll give you a definitive answer/i,
  /het nie daardie detail nie/i,
  /het nie daardie inligting nie/i,
  /ek het nie.*detail nie/i,
];

/**
 * Broad topic bucket for filtering in Sheets. Uses recent user messages so
 * follow-ups like "college" inherit context from earlier questions.
 * @param {string} currentQuestion
 * @param {string[]} userQuestionsInSession
 */
export function classifyTopic(currentQuestion, userQuestionsInSession) {
  const recent = userQuestionsInSession.slice(-4);
  const context = recent.join(' ').toLowerCase();

  for (const { topic, pattern } of TOPIC_RULES) {
    if (pattern.test(context)) {
      return topic;
    }
  }

  return 'general';
}

/**
 * True when the bot indicated the answer was not in the knowledge base.
 * @param {string} reply
 */
export function detectKbGap(reply) {
  if (!reply?.trim()) return false;
  return KB_GAP_PATTERNS.some((pattern) => pattern.test(reply));
}

/** @param {string} text @param {number} max */
export function truncateForSheet(text, max = 4000) {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, max - 3)}...`;
}
