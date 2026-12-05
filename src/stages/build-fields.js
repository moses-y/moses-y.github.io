#!/usr/bin/env node
/*
 * build-fields.js - assign every repository to the emergent fields it is or uses.
 *
 * Reads forks.json, structure/<id>.json (file trees) and data/deps.json, applies
 * the rules in src/fields.json and writes data/fields.json. No network.
 *
 *   node src/stages/build-fields.js            write data/fields.json
 *   node src/stages/build-fields.js --report   also print a comparison with
 *                                              the current domain and name matching
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { writeStable } = require('../lib/lib-json.js');
const { evidenceFor, classify, summarise } = require('../lib/lib-fields.js');

const ROOT = path.join(__dirname, '..', '..');
const read = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

function structureOf(id) {
  const p = path.join(ROOT, 'structure', id + '.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
}

function buildFields() {
  const registry = read('src/fields.json');
  const forks = read('forks.json').forks || [];
  const deps = (read('data/deps.json').repos) || {};
  const byRepo = {};
  let noTree = 0;
  for (const repo of forks) {
    const s = structureOf(repo.id);
    if (!s) noTree++;
    const r = classify(registry, evidenceFor(repo, s, deps[String(repo.id)]));
    if (r.is.length || r.uses.length) byRepo[repo.name] = r;
  }
  return { registry, forks, byRepo, noTree, fields: summarise(registry, byRepo) };
}

function report({ forks, fields, noTree }) {
  const NAME = { skills: /skil/i, plugins: /plugin/i, mcp: /mcp/i, 'claude-code': /claude/i,
    memory: /memor/i, 'context-engineering': /context/i, prompts: /prompt/i };
  console.log(`repos ${forks.length}, without a stored tree ${noTree}\n`);
  console.log('field                 members  uses  name-match  emerged');
  for (const [k, f] of Object.entries(fields)) {
    const named = NAME[k] ? forks.filter(r => NAME[k].test(r.name)).length : '-';
    console.log(`${k.padEnd(21)} ${String(f.members.length).padStart(7)} ${String(f.uses.length).padStart(5)} ${String(named).padStart(11)}  ${f.emerged ? 'yes' : 'no'}`);
  }
  const dom = new Set(forks.filter(r => r.domain === 'Agent Skills & Plugins').map(r => r.name));
  const sp = new Set([...fields.skills.members, ...fields.plugins.members]);
  const onlyDom = [...dom].filter(n => !sp.has(n)), onlyFields = [...sp].filter(n => !dom.has(n));
  console.log(`\nAgent Skills & Plugins domain ${dom.size}; skills+plugins members ${sp.size}`);
  console.log(`  in domain, not in fields (${onlyDom.length}): ${onlyDom.join(', ')}`);
  console.log(`  in fields, not in domain (${onlyFields.length}): ${onlyFields.join(', ')}`);
}

if (require.main === module) {
  const out = buildFields();
  writeStable(path.join(ROOT, 'data', 'fields.json'), {
    fields: out.fields,
    repos: out.byRepo
  });
  if (process.argv.includes('--report')) report(out);
  else console.log('fields: ' + Object.entries(out.fields).map(([k, f]) => `${k} ${f.members.length}`).join(', '));
}

module.exports = { buildFields };
