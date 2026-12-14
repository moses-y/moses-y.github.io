/*
 * cb-layout.js - where every node sits, settled once and then frozen.
 *
 * The graph used to let a force simulation run live on every page load, which
 * is what made the estate burst out of the origin and drift while you tried to
 * click it. The 3D look was right; running it in front of the visitor was not.
 *
 *   treePos  the 3D domain -> language -> repo layout. The simulation runs
 *            entirely before the first frame (warmup), from d3's deterministic
 *            starting spiral, so it is the same on every visit. It is then
 *            captured and every node is pinned.
 *   semPos   the UMAP coordinates the pipeline already computes offline.
 *
 * Physics afterwards runs only for the module nodes a dive grows, and switching
 * views is a short tween between the two position sets instead of a re-run.
 */
(function (global) {
    'use strict';

    var SEM_SPREAD = 1100;

    // three r168 matches what 3d-force-graph@1.73.4 bundles; a different copy
    // draws meshes but silently drops textures, so the labels vanished. It is
    // an ES module only, hence the dynamic import. If it fails the page still
    // works and hubs fall back to plain spheres.
    var THREE = null;
    var ready = import('https://cdn.jsdelivr.net/npm/three@0.168.0/build/three.module.min.js')
        .then(function (m) { THREE = m; })
        .catch(function (e) { console.warn('three unavailable, hubs drawn as spheres', e); });

    // The layout computed at build time (src/stages/build-layout.js), fetched
    // alongside the data so it costs no extra wait. Missing or stale, the
    // page lays out in the browser as before.
    var built = null;
    ready = Promise.all([ready, fetch('data/graph-layout.json')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { built = j; })
        .catch(function () { /* lay out in the browser */ })]);

    // UMAP positions, available before the tree has settled.
    // Also counts repos per language hub, which decides which get a label.
    function computeSemantic(nodes, nodeById) {
        nodes.forEach(function (n) {
            if (n.kind !== 'repo') return;
            var hub = nodeById['lang:' + n.domain + '|' + n.language];
            if (hub) hub.repoCount = (hub.repoCount || 0) + 1;
            var u = n.repo && n.repo.umap;
            n.semPos = (Array.isArray(u) && u.length === 3)
                ? [(u[0] - 0.5) * SEM_SPREAD, (u[1] - 0.5) * SEM_SPREAD, (u[2] - 0.5) * SEM_SPREAD]
                : null;
        });
    }

    // Freeze the settled 3D tree as each node's home position.
    function captureTree(nodes) {
        nodes.forEach(function (n) {
            if (n.parentRepo || typeof n.x !== 'number') return;
            n.treePos = [n.x, n.y, n.z];
        });
    }

    /*
     * Phase 1, before the first frame (the caller sets warmupTicks and
     * cooldownTicks(0)): the 3D layout forces. Hubs push apart hard, repos
     * gently, and short leaf links keep each language a loose cloud.
     *
     * Phase 2, when warm-up ends: freeze that layout as every node's home and
     * hand physics to grown structure only. Pinned nodes carry no charge and
     * there is no centring force; either one flung grown modules thousands of
     * units away from their repo.
     */
    /*
     * The warm-up is the slow part of opening the graph: a 3D force layout of
     * the whole estate on the main thread before the first frame, measured at
     * 8.2 s headless (25 ms a tick). First choice is the layout built by
     * src/stages/build-layout.js, for every visitor. Missing or stale, two cuts:
     *   - a returning visitor gets the finished layout back from
     *     localStorage, keyed by the exact set of nodes, and skips warm-up;
     *   - a first visit cools twice as fast: alpha after 150 ticks at 0.045
     *     decay (0.001) is where 320 ticks at the default 0.0228 ended (0.0006).
     */
    var CACHE = 'cb-layout-v1';
    function layoutKey(nodes) {
        var ids = nodes.filter(function (n) { return !n.parentRepo; }).map(function (n) { return n.id; }).sort().join('|');
        var h = 0;
        for (var i = 0; i < ids.length; i++) h = (h * 31 + ids.charCodeAt(i)) | 0;
        return ids.length + ':' + h;
    }
    function restoreLayout(nodes, key) {
        try {
            var c = built && built.k === key ? built : JSON.parse(localStorage.getItem(CACHE) || 'null');
            if (!c || c.k !== key) return false;
            nodes.forEach(function (n) {
                var p = c.p[n.id];
                if (!p || n.parentRepo) return;
                n.x = n.fx = p[0]; n.y = n.fy = p[1]; n.z = n.fz = p[2];
            });
            return true;
        } catch (e) { return false; }
    }
    function saveLayout(nodes, key) {
        var p = {};
        nodes.forEach(function (n) {
            if (n.treePos) p[n.id] = n.treePos.map(function (v) { return Math.round(v * 10) / 10; });
        });
        try { localStorage.setItem(CACHE, JSON.stringify({ k: key, p: p })); } catch (e) { /* full or private */ }
    }

    function settle(Graph, nodes, nodeById, ready) {
        var key = layoutKey(nodes);
        var cached = restoreLayout(nodes, key);
        Graph.warmupTicks(cached ? 0 : 150).d3AlphaDecay(cached ? 0.0228 : 0.045);
        function kindOf(x) { var n = typeof x === 'object' ? x : nodeById[x]; return n ? n.kind : ''; }
        Graph.d3Force('link')
            .distance(function (l) {
                var a = kindOf(l.source), b = kindOf(l.target);
                return (a === 'root' || b === 'root') ? 240 : (a === 'domain' || b === 'domain') ? 110 : 46;
            })
            .strength(0.6);
        Graph.d3Force('charge')
            .strength(function (n) { return n.kind === 'root' ? -900 : n.kind === 'domain' ? -700 : n.kind === 'lang' ? -180 : -28; })
            .distanceMax(520);

        var done = false;
        Graph.onEngineStop(function () {
            if (done) return;
            done = true;
            captureTree(nodes);
            if (!cached) saveLayout(nodes, key);
            place(nodes, 'treePos');
            Graph.d3Force('link')
                .distance(function (l) { return l.kind === 'sim' ? 40 : l._dive ? 16 : 30; })
                .strength(function (l) { return l._dive ? 0.9 : 0; });
            Graph.d3Force('charge')
                .strength(function (n) { return (n.kind === 'dir' || n.kind === 'file' || n.kind === 'module') ? -22 : 0; })
                .distanceMax(160);
            Graph.d3Force('center', null);
            Graph.cooldownTicks(Infinity).cooldownTime(4000);
            ready();
        });
    }

    function posOf(n, key) { return n[key] || n.treePos; }

    // Pin immediately, without animation. Used on load and on reset.
    function place(nodes, key) {
        nodes.forEach(function (n) {
            var p = n.treePos ? posOf(n, key) : null;
            if (!p) return;
            n.x = n.fx = p[0]; n.y = n.fy = p[1]; n.z = n.fz = p[2];
            n.vx = n.vy = n.vz = 0;
        });
    }

    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    /*
     * Glide every pinned node to the other layout. The simulation is kept
     * ticking for the duration because that is what copies fx into the drawn
     * position; with everything pinned, each tick is just that copy.
     */
    var running = null;
    function morph(Graph, nodes, key, ms, done) {
        if (running) cancelAnimationFrame(running);
        var moving = nodes.filter(function (n) { return n.treePos; }).map(function (n) {
            var to = posOf(n, key);
            return { n: n, from: [n.fx != null ? n.fx : n.x || 0, n.fy != null ? n.fy : n.y || 0, n.fz != null ? n.fz : n.z || 0], to: to };
        });
        var start = performance.now();
        Graph.cooldownTime(ms + 400);
        if (Graph.d3ReheatSimulation) Graph.d3ReheatSimulation();
        (function step(now) {
            var k = Math.min(1, (now - start) / ms), e = ease(k);
            moving.forEach(function (m) {
                var n = m.n;
                n.fx = m.from[0] + (m.to[0] - m.from[0]) * e;
                n.fy = m.from[1] + (m.to[1] - m.from[1]) * e;
                n.fz = m.from[2] + (m.to[2] - m.from[2]) * e;
            });
            if (k < 1) running = requestAnimationFrame(step);
            else { running = null; if (done) done(); }
        })(start);
    }

    // ---- labels for domain and language hubs --------------------------------
    // Every label drawn so far, so a theme change can repaint them in place.
    var LABELS = [], hubsHidden = false;
    function hideHubs(hidden) {
        hubsHidden = hidden;
        LABELS.forEach(function (item) { item.sprite.visible = !hidden; });
    }
    function paint(c, text, color) {
        var ctx = c.getContext('2d'), font = '600 56px Inter, system-ui, sans-serif';
        var light = document.documentElement.getAttribute('data-theme') === 'light';
        ctx.clearRect(0, 0, c.width, c.height);
        // Hub colours were picked for ink; on paper the yellows and pale blues
        // vanish, so light mode draws every label darker (Safari ignores this).
        ctx.filter = light ? 'brightness(0.62) saturate(1.3)' : 'none';
        ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'middle';
        // A halo in the backdrop's own tone, so a label reads over any part of it.
        ctx.shadowColor = light ? 'rgba(251,247,242,0.95)' : 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 14;
        ctx.fillText(text, 12, 40);
        ctx.shadowBlur = 0; ctx.fillText(text, 12, 40);
    }
    global.addEventListener('themechange', function () {
        LABELS.forEach(function (l) { paint(l.c, l.text, l.color); l.tex.needsUpdate = true; });
    });
    function label(text, color, height) {
        var c = document.createElement('canvas'), ctx = c.getContext('2d');
        ctx.font = '600 56px Inter, system-ui, sans-serif';
        c.width = Math.ceil(ctx.measureText(text).width) + 24; c.height = 76;
        paint(c, text, color);
        var tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        // sizeAttenuation off: a constant size on screen. Sized in world units,
        // labels were unreadable from afar and filled the view up close.
        var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, sizeAttenuation: false }));
        spr.visible = !hubsHidden;
        LABELS.push({ c: c, text: text, color: color, tex: tex, sprite: spr });
        spr.scale.set(height * c.width / c.height, height, 1);
        return spr;
    }

    // A floating name above each domain hub, and above languages big enough to
    // matter, so the 3D estate is readable without hovering. Added to the
    // default sphere (nodeThreeObjectExtend), not instead of it.
    function hubLabel(n, radius) {
        if (!THREE || (n.kind !== 'domain' && n.kind !== 'lang')) return null;
        if (n.kind === 'lang' && !(n.repoCount >= 40)) return null;
        // Fractions of the viewport height, since the sprite ignores distance.
        var h = n.kind === 'domain' ? 0.032 : 0.02;
        var t = label(n.name, n.color, h);
        t.position.set(0, radius + 6, 0);
        // The offset above is in world units and vanishes at estate distance, so
        // a domain and its largest language used to print on top of each other.
        // The anchor is in screen space: domains sit above the hub, languages below.
        // Other, the catch-all, goes below too: its hub lands beside Web & Interfaces.
        if (n.kind === 'domain' && n.name !== 'Other') t.center.set(0.5, -0.25); else t.center.set(0.5, 1.4);
        return t;
    }

    global.CBLayout = { ready: ready, computeSemantic: computeSemantic, captureTree: captureTree, settle: settle,
        place: place, morph: morph, hubLabel: hubLabel, hideHubs: hideHubs };
})(window);
