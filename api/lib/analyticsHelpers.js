const TOPIC_RULES = [
  { topic: 'safeguarding', pattern: /guardian|bully|abuse|safeguard|saps|10111/i },
  { topic: 'wellbeing', pattern: /mental health|wellbeing|well-being|sadag|distress|counsel/i },
  { topic: 'fees', pattern: /\b(?:fee|fees|skoolgeld|tuition|cost|price|pay|payment|billing|rebate|discount)s?\b/i },
  { topic: 'staff', pattern: /\b(?:who(?:'s| is)|staff member|teacher|headmaster|deputy head|principal)\b/i },
  { topic: 'bursaries', pattern: /bursary|bursaries|financial aid|beurs/i },
  { topic: 'boarding', pattern: /\b(?:boarding|hostel|residence|house parent|weekend leave)\b/i },
  { topic: 'admissions', pattern: /apply|application|admission|admissions|enrol|enroll|register|aansoek|melanie darlow|admin fee/i },
  { topic: 'medical', pattern: /medical|health|sanatorium|sick|medication|doctor|nurse/i },
  { topic: 'complaints', pattern: /complaint|unhappy|frustrated|problem with/i },
  { topic: 'foreign_nationals', pattern: /visa|passport|international|foreign|study permit/i },
  { topic: 'academics', pattern: /academic|grade|subject|curriculum|exam|matric|sport|extracurric/i },
  { topic: 'off_topic', pattern: /wouldn't be much help with that one|set up specifically for woodridge-related/i },
];

/** Core answer types parents often ask for — gap if bot admits it lacks one of these. */
const GAP_VALUE_NOUNS =
  'detail|information|info|answer|price|cost|fee|fees|rate|rates|amount|figure|number|prys|koste|fooi';

/** Bot explicitly says the KB does not contain the answer (English + Afrikaans). */
const STRONG_KB_GAP_PATTERNS = [
  /don'?t have that detail/i,
  /don'?t have that information/i,
  /don'?t have that info/i,
  new RegExp(
    `don'?t have (?:the |a |any )?(?:specific |exact )?(?:${GAP_VALUE_NOUNS})`,
    'i',
  ),
  /not (?:in|from) (?:the |my )?knowledge base/i,
  /isn'?t in (?:the |my )?knowledge base/i,
  new RegExp(
    `(?:can't|cannot) find (?:that|this|the answer|(?:that|this) (?:${GAP_VALUE_NOUNS}))`,
    'i',
  ),
  new RegExp(
    `(?:can't|cannot) (?:provide|give|confirm) (?:the |a )?(?:specific |exact )?(?:${GAP_VALUE_NOUNS})`,
    'i',
  ),
  /no (?:specific )?information (?:in|from) (?:the )?knowledge base/i,
  /for a definitive answer regarding (?:the )?(?:cost|price|fee|amount|rate)/i,
  /answer isn'?t in the knowledge base/i,
  /if the answer isn'?t in the knowledge base/i,
  /het nie daardie detail nie/i,
  /het nie daardie inligting nie/i,
  /ek het nie.*(?:detail|inligting|prys|koste) nie/i,
  /nie in (?:die )?kennisbasis nie/i,
  /ek kan nie bevestig nie/i,
  /ek het nie daardie antwoord nie/i,
];

/** Hedged or incomplete — bot answered partly but sent user to school for specifics. */
const PARTIAL_KB_GAP_PATTERNS = [
  /worth confirming directly with the school/i,
  /for anything time-sensitive/i,
  /confirm (?:that|this|directly) with (?:the school|woodridge|reception)/i,
  /(?:please )?check with (?:the school|woodridge|reception)/i,
  /double-check with/i,
  /for how woodridge does this, contact/i,
  /fixtures (?:are )?subject to change/i,
  /always confirm with/i,
  /suggest they confirm with the school/i,
  /vir enigiets tydgevoelig/i,
  /bevestig (?:dit )?direk by die skool/i,
];

/** Intentional routing — not a missing KB entry. */
const NOT_KB_GAP_PATTERNS = [
  /wouldn'?t be much help with that one/i,
  /set up specifically for woodridge-related/i,
  /we'?ve covered a lot of ground/i,
  /takes this extremely seriously/i,
  /www\.woodridge\.co\.za\/the-guardian/i,
  /saps on 10111/i,
  /0800 567 567/i,
  /i can only speak to what woodridge offers/i,
  /happy to share what makes it distinctive/i,
  /i'?m sorry to hear that\. the best person to help/i,
  /i can hear this is a difficult situation/i,
  /thank you for the feedback/i,
  /you'?re welcome/i,
  /is there anything else i can help/i,
];

/**
 * @param {string} reply
 */
function admitsMissingKbValue(reply) {
  const missingValue = new RegExp(
    `(?:don'?t|do not) have (?:the |a |any )?(?:specific |exact )?(?:${GAP_VALUE_NOUNS})`,
    'i',
  );
  if (missingValue.test(reply)) return true;
  if (/not (?:in|from) (?:the |my )?knowledge base|isn'?t in (?:the |my )?knowledge base/i.test(reply)) {
    return true;
  }
  if (/(?:can't|cannot) find (?:that|this|the answer)/i.test(reply)) return true;
  return false;
}

/**
 * @param {string} reply
 */
function looksSubstantive(reply) {
  if (reply.length >= 320) return true;
  if (/R\d[\d,]+/.test(reply)) return true;
  if (/(?:annual|termly|monthly)/i.test(reply) && /R\d/i.test(reply)) return true;
  if ((reply.match(/(?:^|\n)\s*[•\-*]\s+/gm) || []).length >= 2) return true;
  if (/(?:^|\n)\s*\d+\.\s+/m.test(reply)) return true;
  return false;
}

/**
 * @param {string} reply
 */
function isMostlyReferral(reply) {
  const withoutContacts = reply
    .replace(/[\w.+-]+@[\w.-]+\.\w+/g, '')
    .replace(/\b0\d{2}\s?\d{3}\s?\d{4}\b/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .trim();
  return withoutContacts.length < 140 && /contact|reach out|call|email|enquir/i.test(reply);
}

/**
 * Broad topic bucket for filtering in Sheets. Classifies the current question
 * first; only falls back to earlier messages in the session for short
 * follow-ups (e.g. "college" after "what are the boarding options").
 * @param {string} currentQuestion
 * @param {string[]} userQuestionsInSession
 */
export function classifyTopic(currentQuestion, userQuestionsInSession) {
  const current = (currentQuestion || '').trim().toLowerCase();

  for (const { topic, pattern } of TOPIC_RULES) {
    if (pattern.test(current)) return topic;
  }

  const prior = userQuestionsInSession.slice(0, -1).slice(-3);
  const priorContext = prior.join(' ').toLowerCase();

  for (const { topic, pattern } of TOPIC_RULES) {
    if (pattern.test(priorContext)) return topic;
  }

  return 'general';
}

/**
 * How well the bot answered from the knowledge base.
 * @returns {'yes' | 'partial' | 'no'} — yes = clear gap, partial = hedged/incomplete, no = answered
 * @param {string} reply
 * @param {{ topic?: string }} [options]
 */
export function detectKbGap(reply, { topic } = {}) {
  if (!reply?.trim()) return 'no';

  const text = reply.trim();

  if (topic === 'off_topic') return 'no';
  if (NOT_KB_GAP_PATTERNS.some((pattern) => pattern.test(text))) return 'no';

  if (STRONG_KB_GAP_PATTERNS.some((pattern) => pattern.test(text))) return 'yes';

  if (
    /however,?\s+/i.test(text) &&
    new RegExp(`(?:don'?t|do not) have (?:the |a |any )?(?:specific |exact )?(?:${GAP_VALUE_NOUNS})`, 'i').test(
      text,
    )
  ) {
    return 'yes';
  }

  const substantive = looksSubstantive(text);
  if (substantive && !admitsMissingKbValue(text)) return 'no';

  const partialHits = PARTIAL_KB_GAP_PATTERNS.filter((pattern) => pattern.test(text)).length;
  if (partialHits >= 2) return 'partial';
  if (partialHits >= 1 && isMostlyReferral(text)) return 'partial';

  if (
    isMostlyReferral(text) &&
    admitsMissingKbValue(text)
  ) {
    return 'partial';
  }

  return 'no';
}

/** @param {string} text @param {number} max */
export function truncateForSheet(text, max = 4000) {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, max - 3)}...`;
}
