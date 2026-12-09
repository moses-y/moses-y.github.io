#!/usr/bin/env node
/*
 * build-layout.js - lay out the Code Graph once, at build time.
 *
 * The Code Graph used to show nothing until the visitor's browser had run a
 * 3D force layout of the whole estate on the main thread: several seconds
 * on a laptop, before the first frame. Most visitors come once, so a cache
 * in their browser did not help them. This runs the same simulation here,
 * after each data refresh, and writes the result for the page to pin.
 *
 * "The same simulation" is meant literally:
 *   - the nodes and links come from the page's own scripts (cb-data.js and
 *     the decoder in index-record.js), run in a sandbox with a stub document,
 *     so there is one definition of the graph and not two;
 *   - the forces, settings and tick count are the ones 3d-force-graph and
 *     cb-layout.js set up in the browser (see sim() below).
 * If the page's graph changes and this file does not, the key stops
 * matching and the page falls back to laying out in the browser: slower,
 * never wrong.
 *
 * Writes data/graph-layout.json: { k: key, p: { nodeId: [x, y, z] } }.
 * Runs after build-index.js, which writes the index it reads. No network.
 *   node src/stages/build-layout.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const JS = path.join(ROOT, 'assets', 'js');
const OUT = path.join(ROOT, 'data', 'graph-layout.json');

// The page's graph, built by the page's code.
function assemble() {
    const stub = { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
        createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, appendChild() {} }),
        addEventListener() {} };
    const sandbox = { document: stub, console, localStorage: { getItem: () => null, setItem() {} } };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    for (const f of ['index-record.js', 'cb-dom.js', 'cb-data.js']) {
        vm.runInContext(fs.readFileSync(path.join(JS, f), 'utf8'), sandbox, { filename: f });
    }
    const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'index.json'), 'utf8'));
    const data = { forks: idx.repos.map(sandbox.IndexRecord.expand), fields: idx.fields || {} };
    sandbox.CBData.useDom(sandbox.CBDom);
    return sandbox.CBData.assembleGraph(data);
}

// Mirrors layoutKey() in cb-layout.js; the two must agree for the page to use this.
function layoutKey(nodes) {
    const ids = nodes.filter(n => !n.parentRepo).map(n => n.id).sort().join('|');
    let h = 0;
    for (let i = 0; i < ids.length; i++) h = (h * 31 + ids.charCodeAt(i)) | 0;
    return ids.length + ':' + h;
}

async function sim(nodes, links) {
    const d3 = await import('d3-force-3d');
    const byId = {};
    nodes.forEach(n => { byId[n.id] = n; });
    const kindOf = x => { const n = typeof x === 'object' ? x : byId[x]; return n ? n.kind : ''; };
    // 3d-force-graph's simulation: link, charge and center, three dimensions,
    // alpha from 1. cb-layout.js settle() then sets these two forces.
    const s = d3.forceSimulation()
        .force('link', d3.forceLink()).force('charge', d3.forceManyBody()).force('center', d3.forceCenter())
        .stop().alpha(1).numDimensions(3).nodes(nodes)
        .velocityDecay(0.38).alphaDecay(0.0228);
    s.force('link').id(n => n.id).links(links)
        .distance(l => { const a = kindOf(l.source), b = kindOf(l.target);
            return (a === 'root' || b === 'root') ? 240 : (a === 'domain' || b === 'domain') ? 110 : 46; })
        .strength(0.6);
    s.force('charge')
        .strength(n => n.kind === 'root' ? -900 : n.kind === 'domain' ? -700 : n.kind === 'lang' ? -180 : -28)
        .distanceMax(520);
    // The full 320 ticks at the default cooling: build time is free, so the
    // layout gets the slower, better settle the browser could not afford.
    for (let i = 0; i < 320; i++) s.tick();
}

(async () => {
    const t0 = Date.now();
    const g = assemble();
    const nodes = g.nodes, links = g.links;
    await sim(nodes, links);
    const p = {};
    nodes.forEach(n => {
        if (n.parentRepo || typeof n.x !== 'number') return;
        p[n.id] = [n.x, n.y, n.z].map(v => Math.round(v * 10) / 10);
    });
    const out = { k: layoutKey(nodes), p };
    fs.writeFileSync(OUT, JSON.stringify(out));
    console.log('  data/graph-layout.json  ' + Object.keys(p).length + ' nodes, ' + links.length + ' links, ' +
        Math.round(fs.statSync(OUT).size / 1024) + ' KB, ' + (Date.now() - t0) + ' ms');
})().catch(e => { console.error(e); process.exit(1); });
