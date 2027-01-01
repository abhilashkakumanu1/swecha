import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const load = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}.json`, import.meta.url)));
const books = load('books'), proverbs = load('proverbs');
assert.equal(new Set(books.map((b) => b.id)).size, books.length, 'duplicate book id');
for (const b of books) assert(b.title && b.titleEn && b.author && b.authorEn && b.genre && b.audience, b.id);
for (const b of books) if (b.cover) assert(existsSync(new URL('../public' + b.cover, import.meta.url)), b.cover);
for (const p of proverbs) {
  assert.equal(p.text.split('___').length, 2, p.text);
  assert.equal(new Set([p.answer, ...p.wrong]).size, 4, p.text);
}
for (const a of ['kids', 'adults']) {
  const mine = books.filter((b) => b.active).filter((b) => b.audience === a || b.audience === 'all');
  assert(mine.length >= 9, `${a} needs 9+ books for the wheel`);
  assert(mine.filter((b) => b.clue).length >= 5, `${a} clues`);
}
console.log(`OK: ${books.length} books, ${proverbs.length} proverbs; ${books.filter((b) => !b.verified).length} books still need a human check`);
