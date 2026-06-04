import {
  fetchFixturesFromWeb,
  formatFixturesForPrompt,
  looksLikeFixtureQuestion,
  parseFixturesFromHtml,
} from '../api/lib/fetchFixtures.js';
import { readFileSync } from 'fs';

const sampleQuestions = [
  'what sports fixtures are on this weekend at woodridge',
  'what are the fees for grade 8',
  'is there rugby on saturday',
];

console.log('--- Keyword detection ---');
for (const q of sampleQuestions) {
  console.log(`  "${q}" → ${looksLikeFixtureQuestion(q)}`);
}

if (process.argv[2] === '--html' && process.argv[3]) {
  const html = readFileSync(process.argv[3], 'utf-8');
  const parsed = parseFixturesFromHtml(html);
  console.log('\n--- Parsed from local HTML ---');
  console.log(JSON.stringify(parsed, null, 2));
  console.log('\n--- Prompt block ---');
  console.log(formatFixturesForPrompt(parsed));
  process.exit(0);
}

console.log('\n--- Live fetch ---');
const fixtures = await fetchFixturesFromWeb();
console.log(JSON.stringify(fixtures, null, 2));
console.log('\n--- Prompt block ---');
console.log(formatFixturesForPrompt(fixtures));
