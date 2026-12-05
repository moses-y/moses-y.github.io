/*
 * lib-fields.js - which emergent fields a repository belongs to.
 *
 * A domain is one per repository and answers "what kind of code is this". A
 * field answers a different question, "which part of the AI tooling world is
 * this", and a repository can sit in several: mcp-memory-service is both an
 * MCP server and agent memory.
 *
 * Two levels, because presence is not membership. 301 forks contain a SKILL.md,
 * but most are apps that ship a few skills for their own development. Those
 * USE the field; only a repository that exists to be skills IS one. Mixing the
 * two is how a field of 57 became a field of 301.
 *
 * Rules are data (src/fields.json), evaluated over the file tree and
 * dependencies the pipeline already stored, so detection costs no API calls.
 */
'use strict';

const RE = new Map();
function re(src) {
  if (!RE.has(src)) RE.set(src, new RegExp(src, 'i'));
  return RE.get(src);
}

// The facts a rule can see about one repository.
function evidenceFor(repo, structure, deps) {
  const files = ((structure && structure.nodes) || [])
    .filter(n => n.kind !== 'dir').map(n => String(n.id));
  const depNames = [];
  for (const list of Object.values(deps || {})) {
    for (const d of list || []) depNames.push(String(Array.isArray(d) ? d[0] : d));
  }
  return { name: String((repo && repo.name) || ''), files, depNames };
}

function count(ev, src) {
  const r = re(src);
  let n = 0;
  for (const f of ev.files) if (r.test(f)) n++;
  return n;
}

function holds(cond, ev) {
  if (!cond) return false;
  if (cond.all) return cond.all.every(c => holds(c, ev));
  if (cond.any) return cond.any.some(c => holds(c, ev));
  if (cond.name) return re(cond.name).test(ev.name);
  if (cond.dep) return ev.depNames.some(d => re(cond.dep).test(d));
  // rootFile and anyFile run the same test; the patterns differ (rootFile ones
  // are anchored with ^), and the two names keep a rule's intent readable.
  if (cond.rootFile || cond.anyFile) {
    const r = re(cond.rootFile || cond.anyFile);
    return ev.files.some(f => r.test(f));
  }
  if (cond.fileCount) return count(ev, cond.fileCount) >= (cond.min || 1);
  if (cond.fileShare) return ev.files.length > 0 && count(ev, cond.fileShare) / ev.files.length >= (cond.min || 0);
  throw new Error('lib-fields: unknown condition ' + JSON.stringify(cond));
}

// One repository against the whole registry.
function classify(registry, ev) {
  const out = { is: [], uses: [], hosts: [] };
  for (const [key, f] of Object.entries(registry.fields || {})) {
    if ((f.exclude || []).includes(ev.name)) continue;
    const member = (f.include || []).includes(ev.name) || holds(f.member, ev);
    if (member) out.is.push(key);
    else if (holds(f.uses, ev)) out.uses.push(key);
    if (member && f.hosts) {
      for (const [h, c] of Object.entries(f.hosts)) if (holds(c, ev)) out.hosts.push(h);
    }
  }
  return out;
}

// Fields below their min_members have not emerged yet: listed, not published.
function summarise(registry, byRepo) {
  const fields = {};
  for (const [key, f] of Object.entries(registry.fields || {})) {
    const members = [], uses = [];
    for (const [name, r] of Object.entries(byRepo)) {
      if (r.is.includes(key)) members.push(name);
      else if (r.uses.includes(key)) uses.push(name);
    }
    members.sort(); uses.sort();
    fields[key] = { label: f.label, emerged: members.length >= (f.min_members || 1), members, uses };
  }
  return fields;
}

/*
 * Membership as published in data/fields.json, for the stages that run after
 * build-fields. null when the file does not exist yet (a fresh checkout before
 * the first pipeline run), so callers can tell "no fields" from "not known".
 */
let PUBLISHED;
function publishedFields() {
  if (PUBLISHED !== undefined) return PUBLISHED;
  const fs = require('fs');
  const p = require('path').join(__dirname, '..', '..', 'data', 'fields.json');
  PUBLISHED = fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, 'utf8')).repos || {}) : null;
  return PUBLISHED;
}

function fieldsOf(name) {
  const all = publishedFields();
  if (!all) return null;
  return all[name] || { is: [], uses: [], hosts: [] };
}

// A skill pack or a plugin: what the Agent Skills & Plugins domain means.
function isAgentDistribution(f) {
  return !!f && (f.is.includes('skills') || f.is.includes('plugins'));
}

module.exports = { evidenceFor, holds, classify, summarise, fieldsOf, isAgentDistribution };
