const TOPIC_RULES = [
  { topic: 'safeguarding', pattern: /guardian|bully|abuse|safeguard|saps|10111/i },
  { topic: 'wellbeing', pattern: /mental health|wellbeing|well-being|sadag|distress|counsel/i },
  { topic: 'fees', pattern: /\b(?:fee|fees|skoolgeld|tuition|cost|price|pay|payment|billing|rebate|discount)s?\b/i },
  { topic: 'bursaries', pattern: /bursary|bursaries|financial aid|beurs/i },
  { topic: 'boarding', pattern: /\b(?:boarding|hostel|residence|house parent|weekend leave|boys?\s+board|girls?\s+board|boarders?)\b/i },
  { topic: 'admissions', pattern: /apply|application|admission|admissions|enrol|enroll|register|aansoek|lindiwe mokoena|admin fee|open day/i },
  {
    topic: 'staff',
    pattern:
      /\b(?:who(?:'s| is)|staff member|teacher|headmasters?|deputy head|principal|head of)\b/i,
  },
  { topic: 'medical', pattern: /medical|health|sanatorium|sick|medication|doctor|nurse/i },
  { topic: 'complaints', pattern: /complaint|unhappy|frustrated|problem with/i },
  { topic: 'foreign_nationals', pattern: /visa|passport|international|foreign|study permit/i },
  {
    topic: 'sport',
    pattern:
      /\b(?:sport|sports|sporting|extramural|extramurals|extracurric(?:ular)?|fixture|fixtures|derby|derbies|rugby|hockey|cricket|netball|water\s*polo|tennis|squash|soccer|equestrian|athletics|trail\s*running|mountain\s*biking|surf\s*lifesaving|lifesaving|crossfit|challenge\s*course|outdoor\s*education)\b/i,
  },
  { topic: 'academics', pattern: /academic|grade|subject|curriculum|exam|matric/i },
  { topic: 'off_topic', pattern: /wouldn't be much help with that one|set up specifically for .+?-related/i },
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
  /confirm (?:that|this|directly) with (?:the school|northshore|reception)/i,
  /(?:please )?check with (?:the school|northshore|reception)/i,
  /double-check with/i,
  /for how (?:the school|northshore) does this, contact/i,
  /fixtures (?:are )?subject to change/i,
  /always confirm with/i,
  /suggest they confirm with the school/i,
  /unable to confirm/i,
  /not sure/i,
  /vir enigiets tydgevoelig/i,
  /bevestig (?:dit )?direk by die skool/i,
];

/** Intentional routing — not a missing KB entry. */
const NOT_KB_GAP_PATTERNS = [
  /wouldn'?t be much help with that one/i,
  /set up specifically for .+?-related/i,
  /we'?ve covered a lot of ground/i,
  /takes this extremely seriously/i,
  /demo\.northshore\.school\/safeguarding/i,
  /saps on 10111/i,
  /0800 567 567/i,
  /i can only speak to what .+? offers/i,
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
 * @param {string} question
 */
function parseQuestionIntent(question) {
  const q = (question || '').trim();
  const lower = q.toLowerCase();
  const casual =
    /^(?:thanks?|thank you|shot!?|cheers|tuff|ok|okay|cool|nice|great|wow|lol|hi|hello|hey)\b/i.test(q) &&
    q.length < 48;
  const namedPeople = q.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b/g) || [];

  return {
    casual,
    namedPeople,
    asksWho: /\bwho(?:'s| is|'re| are)\b/i.test(q),
    asksPrice:
      /\b(?:how much|what(?:'s| is) the (?:cost|price|fee)|cost of|price of|fee for|fees for|skoolgeld)\b/i.test(
        lower,
      ) ||
      (/\b(?:cost|price|fee|fees)\b/i.test(lower) && /\?/.test(q)),
    asksBest: /\b(?:best|better|which(?: one)?|recommend|favourite|favorite)\b/i.test(lower),
    asksWhen: /\b(?:when|what time|what date|which day)\b/i.test(lower),
    asksWhere: /\bwhere\b/i.test(lower),
    asksHow: /\bhow (?:do|to|can|does)\b/i.test(lower),
    asksYesNo: /^(?:is|are|do|does|can|will|has|have|did|was|were)\b/i.test(lower),
    asksList:
      /\b(?:what are|list|which (?:hostels?|residences?|options|subjects|sports))\b/i.test(lower),
  };
}

/**
 * How fully the reply addresses what was asked — not just whether it is long.
 * @returns {'full' | 'partial' | 'none'}
 * @param {ReturnType<typeof parseQuestionIntent>} intent
 * @param {string} reply
 */
function assessAnswerCoverage(intent, reply) {
  const text = reply.trim();
  const bulletCount = (text.match(/(?:^|\n)\s*[•\-*]\s+/gm) || []).length;

  if (intent.asksWho) {
    if (intent.namedPeople.some((name) => text.includes(name))) {
      return /\b(?:is the|is a|works as|deputy|head|teacher|director|coordinator|principal|operations)\b/i.test(
        text,
      )
        ? 'full'
        : 'partial';
    }
    if (/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b/.test(text) && /\b(?:is the|is a|deputy|head|teacher)\b/i.test(text)) {
      return 'full';
    }
    if (admitsMissingKbValue(text) || isMostlyReferral(text)) return 'none';
    return 'partial';
  }

  if (intent.asksPrice) {
    if (/R\d[\d,]+/.test(text)) return 'full';
    if (admitsMissingKbValue(text)) return 'none';
    if (looksSubstantive(text) || bulletCount >= 1) return 'partial';
    return 'none';
  }

  if (intent.asksBest) {
    if (
      /\b(?:i (?:would |can't )?recommend|best (?:option|choice|fit|hostel|residence)|stands out|generally considered|most popular|would suggest)\b/i.test(
        text,
      )
    ) {
      return 'full';
    }
    if (looksSubstantive(text) || bulletCount >= 1) return 'partial';
    if (admitsMissingKbValue(text) || isMostlyReferral(text)) return 'none';
    return 'none';
  }

  if (intent.asksWhen) {
    if (
      /\b(?:20\d{2}|january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}:\d{2})\b/i.test(
        text,
      )
    ) {
      return 'full';
    }
    if (admitsMissingKbValue(text)) return 'none';
    return 'partial';
  }

  if (intent.asksWhere) {
    if (/\b(?:located|situated|at the|on campus|building|venue|address|find (?:it|them) at)\b/i.test(text)) {
      return 'full';
    }
    if (admitsMissingKbValue(text)) return 'none';
    return 'partial';
  }

  if (intent.asksHow) {
    if (looksSubstantive(text) && /\b(?:step|first|then|need to|must|complete|form|apply|contact|process)\b/i.test(text)) {
      return 'full';
    }
    if (admitsMissingKbValue(text)) return 'none';
    if (looksSubstantive(text)) return 'partial';
    return 'none';
  }

  if (intent.asksYesNo) {
    if (/\b(?:yes|no|unfortunately|not currently|isn't|aren't|we do|we don't|doesn't|cannot|can't)\b/i.test(text)) {
      return 'full';
    }
    if (admitsMissingKbValue(text) || /unable to confirm/i.test(text)) return 'partial';
    return 'partial';
  }

  if (intent.asksList) {
    if (bulletCount >= 2 || looksSubstantive(text)) return 'full';
    if (admitsMissingKbValue(text)) return 'none';
    return 'partial';
  }

  if (looksSubstantive(text) && !admitsMissingKbValue(text)) return 'full';
  if (admitsMissingKbValue(text)) return 'none';
  if (isMostlyReferral(text)) return 'none';
  return 'partial';
}

/**
 * Normalize common parent typos before topic regex matching.
 * @param {string} text
 */
function normalizeForTopicClassification(text) {
  return text
    .toLowerCase()
    .replace(/boardin+g/g, 'boarding')
    .replace(/boardng/g, 'boarding')
    .replace(/boaridng/g, 'boarding');
}

/**
 * Broad topic bucket for filtering in Sheets. Classifies the current question
 * first; only falls back to earlier messages in the session for short
 * follow-ups (e.g. "college" after "what are the boarding options").
 * @param {string} currentQuestion
 * @param {string[]} userQuestionsInSession
 */
export function classifyTopic(currentQuestion, userQuestionsInSession) {
  const current = normalizeForTopicClassification((currentQuestion || '').trim());

  for (const { topic, pattern } of TOPIC_RULES) {
    if (pattern.test(current)) return topic;
  }

  const prior = userQuestionsInSession
    .slice(0, -1)
    .slice(-3)
    .map((q) => normalizeForTopicClassification(q))
    .join(' ');

  for (const { topic, pattern } of TOPIC_RULES) {
    if (pattern.test(prior)) return topic;
  }

  return 'general';
}

/**
 * How well the bot answered from the knowledge base.
 * Compares the user's question to the reply — a long reply is not enough on its own.
 * @returns {'yes' | 'partial' | 'no'} — yes = clear gap, partial = hedged/incomplete, no = answered
 * @param {string} reply
 * @param {{ topic?: string, question?: string }} [options]
 */
export function detectKbGap(reply, { topic, question } = {}) {
  if (!reply?.trim()) return 'no';

  const text = reply.trim();
  const intent = parseQuestionIntent(question || '');

  if (topic === 'off_topic') return 'no';
  if (intent.casual || NOT_KB_GAP_PATTERNS.some((pattern) => pattern.test(text))) return 'no';

  if (STRONG_KB_GAP_PATTERNS.some((pattern) => pattern.test(text))) return 'yes';

  if (
    /however,?\s+/i.test(text) &&
    new RegExp(`(?:don'?t|do not) have (?:the |a |any )?(?:specific |exact )?(?:${GAP_VALUE_NOUNS})`, 'i').test(
      text,
    )
  ) {
    return 'yes';
  }

  const coverage = assessAnswerCoverage(intent, text);
  const hedgeHits = PARTIAL_KB_GAP_PATTERNS.filter((pattern) => pattern.test(text)).length;

  if (coverage === 'full') {
    return hedgeHits >= 1 ? 'partial' : 'no';
  }

  if (coverage === 'partial') {
    return 'partial';
  }

  if (admitsMissingKbValue(text) || isMostlyReferral(text)) {
    return 'yes';
  }

  if (looksSubstantive(text)) {
    return 'partial';
  }

  if (hedgeHits >= 1) {
    return 'partial';
  }

  return 'yes';
}

/** @param {string} text @param {number} max */
export function truncateForSheet(text, max = 4000) {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, max - 3)}...`;
}
