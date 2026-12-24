#!/usr/bin/env node
// Checks the written copy behind every symbol page.  node scripts/toolsets-lint-copy.mjs [directory] [file ...]
import fs from 'node:fs';
import path from 'node:path';

const directory = path.resolve(process.argv[2] || 'src/content/symbols');
const only = process.argv.slice(3);
const library = JSON.parse(fs.readFileSync('public/toolsets/symbols.json', 'utf8'));
const known = new Set(Object.entries(library).flatMap(([pack, groups]) => groups.flatMap(([, items]) => items.map(([, slug]) => `${pack}/${slug}`))));
const names = Object.fromEntries(Object.entries(library).flatMap(([pack, groups]) => groups.flatMap(([, items]) => items.map(([name, slug]) => [`${pack}/${slug}`, name]))));
const problems = [];
const seen = new Map();
const written = new Set();
const limits = { answer: [22, 60], drawn: [10, 50], use: [15, 60] };
const banned = [
  [/\b(?:ANSI|ASME|ISO|IEC|IEEE|NFPA|ASTM|AWS|AASHTO|ASHRAE|NEC|IBC|ACI|AISC|MUTCD|ADA|BS|DIN|EN|API|ANSI\/ISA|ISA)[ -]?[A-Z]?\d/, 'cites a numbered standard'],
  [/\b(?:universally|industry-standard|standardized symbol|officially|always means|code requires|required by code)\b/i, 'unsupported authority claim'],
  [/\b(?:essential|crucial|vital|seamless|leverage|delve|ensures?|robust|plays? a (?:key|role))\b/i, 'filler wording'],
  [/—|–|;|!/, 'dash, semicolon or exclamation mark'],
  [/\b(?:PolyPDF|download|SVG|DXF|PNG)\b/i, 'talks about the file or product']
];
const words = (text) => text.trim().split(/\s+/).length;
for (const file of fs.readdirSync(directory).filter((name) => name.endsWith('.json') && (!only.length || only.includes(name)))) {
  const pack = file.split('.')[0];
  for (const [slug, entry] of Object.entries(JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8')))) {
    const id = `${pack}/${slug}`, fail = (text) => problems.push(`${file} ${slug}: ${text}`);
    if (!known.has(id)) { fail('not a symbol in this pack'); continue; }
    if (written.has(id)) fail('written twice');
    written.add(id);
    const extra = Object.keys(entry).filter((key) => !['answer', 'drawn', 'use', 'aka', 'similar'].includes(key));
    if (extra.length) fail(`unknown fields ${extra}`);
    for (const [field, [low, high]] of Object.entries(limits)) {
      const text = entry[field];
      if (typeof text !== 'string') { fail(`${field} is missing`); continue; }
      if (words(text) < low || words(text) > high) fail(`${field} has ${words(text)} words, needs ${low}-${high}`);
      if (!/^[A-Z0-9"“].*[.]$/s.test(text.trim())) fail(`${field} must be complete sentences`);
      for (const [pattern, reason] of banned) if (pattern.test(text)) fail(`${field}: ${reason} ("${text.match(pattern)[0]}")`);
      // Compare sentences with the symbol's own name removed, so a template cannot hide behind it.
      for (const sentence of text.split(/(?<=\.)\s+/)) {
        const key = sentence.toLowerCase().replaceAll(names[id].toLowerCase(), '#').replaceAll(/[^a-z0-9# ]/g, '').trim();
        if (key.split(' ').length < 6) continue;
        if (seen.has(key)) fail(`${field} repeats a sentence from ${seen.get(key)}: "${sentence.slice(0, 80)}"`);
        else seen.set(key, `${file} ${slug}`);
      }
    }
    const first = (entry.answer || '').split(/(?<=\.)\s+/)[0];
    if (first.length > 230) fail(`first answer sentence is ${first.length} characters, needs 230 or fewer`);
    if (!Array.isArray(entry.aka) || entry.aka.length > 4 || entry.aka.some((name) => typeof name !== 'string' || name.toLowerCase() === names[id].toLowerCase())) fail('aka must be up to 4 other names');
    if (!Array.isArray(entry.similar) || entry.similar.length > 3) fail('similar must be a list of up to 3');
    else for (const [target, difference] of entry.similar) {
      const full = target.includes('/') ? target : `${pack}/${target}`;
      if (!known.has(full) || full === id) fail(`similar: no such symbol ${target}`);
      if (typeof difference !== 'string' || words(difference) < 5 || words(difference) > 35 || !difference.trim().endsWith('.')) fail(`similar ${target}: explain the difference in one sentence of 5-35 words`);
      for (const [pattern, reason] of banned) if (pattern.test(difference || '')) fail(`similar ${target}: ${reason}`);
    }
  }
}
if (!only.length) for (const id of known) if (!written.has(id)) problems.push(`${id}: no copy`);
console.log(problems.slice(0, 200).join('\n') || 'ok');
console.log(`${written.size} of ${known.size} symbols written, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
