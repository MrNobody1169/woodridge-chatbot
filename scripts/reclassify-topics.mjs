/**
 * Reclassify chat analytics CSV topics.
 * Sport is classified from the current question only (session_ids are reused
 * across conversations, so session inheritance is unsafe for a sheet update).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { classifyTopic } from '../lib/analyticsHelpers.js';

const csvPath =
  process.argv[2] ||
  'c:\\Users\\vasah\\Documents\\VibeCodin\\Woodridge\\Woodridge Chat Questions  - Sheet1.csv';

const FIELDNAMES = [
  'timestamp',
  'session_id',
  'message_number',
  'question',
  'reply',
  'origin',
  'topic',
  'kb_gap',
];

/** Manual fixes for rows mis-tagged by an earlier full-session pass. */
const MANUAL_BY_QUESTION = new Map([
  ['I need to apply for the Business Studies teacher position', 'admissions'],
  ['is there a bus', 'general'],
  ['is lunch included for day scholars', 'general'],
  ['when is the next open day', 'admissions'],
  ['how many pupil at woodridge', 'general'],
  ['Thank you. This has been very helpful', 'sport'],
]);

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || (ch === '\r' && next === '\n')) {
      if (ch === '\r') i++;
      row.push(field);
      field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else if (ch !== '\r') {
      field += ch;
    }
  }

  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  const headers = rows[0];
  return rows.slice(1).map((cells) => {
    const obj = {};
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]] = cells[i] ?? '';
    }
    return obj;
  });
}

function escapeCsvField(value) {
  const s = value == null ? '' : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(rows) {
  const lines = [FIELDNAMES.join(',')];
  for (const row of rows) {
    lines.push(FIELDNAMES.map((h) => escapeCsvField(row[h])).join(','));
  }
  return `${lines.join('\n')}\n`;
}

const text = readFileSync(csvPath, 'utf8');
const rows = parseCsv(text);
const originalTopics = rows.map((r) => r.topic);
const changes = [];

for (const row of rows) {
  const before = row.topic;
  const solo = classifyTopic(row.question, [row.question]);

  if (MANUAL_BY_QUESTION.has(row.question)) {
    row.topic = MANUAL_BY_QUESTION.get(row.question);
  } else if (solo === 'sport') {
    row.topic = 'sport';
  } else if (solo === 'staff') {
    row.topic = 'staff';
  } else if (solo === 'boarding' && (before === 'fees' || before === 'academics' || before === 'general')) {
    row.topic = 'boarding';
  } else if (solo === 'general' && before === 'academics') {
    // e.g. Transport???? was wrongly under academics
    row.topic = 'general';
  } else if (solo === 'admissions') {
    row.topic = 'admissions';
  }

  if (before !== row.topic) {
    changes.push({
      from: before,
      to: row.topic,
      question: row.question.replace(/\s+/g, ' ').slice(0, 100),
    });
  }
}

writeFileSync(csvPath, toCsv(rows), 'utf8');

const counts = {};
for (const row of rows) {
  counts[row.topic] = (counts[row.topic] || 0) + 1;
}

const logPath = join(dirname(fileURLToPath(import.meta.url)), 'reclassify-topics-log.txt');
const log = [
  `Total rows: ${rows.length}`,
  `Topic changes this pass: ${changes.length}`,
  ...changes.map((c) => `  ${c.from} -> ${c.to}: ${c.question}`),
  'Topic counts (by message row):',
  ...Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([t, c]) => `  ${t}: ${c}`),
  `Unchanged from previous file topics: ${originalTopics.filter((t, i) => t === rows[i].topic).length}`,
].join('\n');

writeFileSync(logPath, `${log}\n`, 'utf8');
console.log(log);
