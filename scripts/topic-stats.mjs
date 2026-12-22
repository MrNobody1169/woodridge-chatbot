import { readFileSync } from 'node:fs';

const csvPath =
  process.argv[2] ||
  'c:\\Users\\vasah\\Documents\\VibeCodin\\Woodridge\\Woodridge Chat Questions  - Sheet1.csv';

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

const isTest = (o) => /vercel\.app|localhost|analytics-test/i.test(o || '');
const live = parseCsv(readFileSync(csvPath, 'utf8')).filter((r) => !isTest(r.origin));

const conversations = [];
let current = null;
for (const r of live) {
  const n = Number(r.message_number);
  if (
    !current ||
    n === 1 ||
    r.session_id !== current.session_id ||
    n <= current.lastMsg
  ) {
    current = {
      session_id: r.session_id,
      rows: [r],
      lastMsg: n,
      topics: new Set([r.topic]),
    };
    conversations.push(current);
  } else {
    current.rows.push(r);
    current.topics.add(r.topic);
    current.lastMsg = n;
  }
}

const counts = {};
for (const c of conversations) {
  for (const t of c.topics) {
    counts[t] = (counts[t] || 0) + 1;
  }
}

const total = conversations.length;
console.log(`Conversations: ${total}`);
console.log(`Questions: ${live.length}`);
console.log('Topic conversations:');
for (const [t, c] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
  console.log(`  ${t}: ${c} (${Math.round((100 * c) / total)}%)`);
}

for (const topic of ['sport', 'academics', 'staff', 'admissions']) {
  console.log(`\n${topic}:`);
  for (const r of live.filter((row) => row.topic === topic)) {
    console.log(`  - ${r.question.replace(/\s+/g, ' ').slice(0, 90)}`);
  }
}
