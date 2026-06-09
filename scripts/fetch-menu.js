import {
  fetchMenuFromWeb,
  formatMenuForPrompt,
  getSastDateKey,
  isMenuForToday,
  parseMenuDateKey,
  parseMenuFromHtml,
} from '../api/lib/fetchMenu.js';
import { readFileSync } from 'fs';

console.log('--- Date helpers ---');
console.log('Today (SAST):', getSastDateKey());
console.log('Parsed "Tuesday, 9 June 2026":', parseMenuDateKey('Tuesday, 9 June 2026'));

if (process.argv[2] === '--html' && process.argv[3]) {
  const html = readFileSync(process.argv[3], 'utf-8');
  const parsed = parseMenuFromHtml(html);
  console.log('--- Parsed from local HTML ---');
  console.log(JSON.stringify(parsed, null, 2));
  console.log('\n--- Prompt block ---');
  console.log(formatMenuForPrompt(parsed));
  process.exit(0);
}

console.log('--- Live fetch ---');
const menu = await fetchMenuFromWeb();
console.log(JSON.stringify(menu, null, 2));
console.log('Is for today (SAST):', isMenuForToday(menu));
console.log('\n--- Prompt block ---');
console.log(formatMenuForPrompt(menu));
