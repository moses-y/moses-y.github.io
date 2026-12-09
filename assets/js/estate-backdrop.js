/*
 * estate-backdrop.js - the estate map as a fixed background on every page
 * except the Code Graph, which has its own 3D graph.
 *
 * 1,295 repositories at their semantic (umap) positions, with their strongest
 * similarity links, drawn on one fixed 2D canvas behind the content, so it
 * stays in view from the top of a page to the bottom. Self-contained: pages
 * without site.css (articles, the sitemap) load only this file.
 *
 * Follows the window-opacity modes: shown in glassy and transparent, hidden
 * in opaque, which is the solid look.
 */
(function () {
    'use strict';
    if (document.getElementById('estate-map') || document.querySelector('nav.cg-nav ~ .stage, #graph')) return;
    var root = document.documentElement;
    var DOM_COLOR = {
        'AI & Data': '#E0521F', 'Web & Interfaces': '#C08457',
        'Systems & Infra': '#6d9e70', 'Mobile': '#D9A441'
    };

    var cv = document.createElement('canvas');
    cv.id = 'estate-map';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;opacity:0.32';
    // After any other background layers: at equal z-index the later one paints on top.
    var under = document.querySelectorAll('body > .gradient-bg, body > .grid-pattern');
    if (under.length) under[under.length - 1].after(cv); else document.body.prepend(cv);

    // A body background paints over a z-index -1 layer, so the colour moves to
    // <html> (where the page still shows it) and body becomes see-through.
    function letThrough() {
        var opaque = root.getAttribute('data-glass') === 'opaque';
        cv.style.display = opaque ? 'none' : '';
        document.body.style.removeProperty('background');
        if (opaque) return;
        var bb = getComputedStyle(document.body).backgroundColor;
        if (bb && bb !== 'rgba(0, 0, 0, 0)' && bb !== 'transparent') {
            if (getComputedStyle(root).backgroundColor === 'rgba(0, 0, 0, 0)') root.style.backgroundColor = bb;
            // important: glass.css pins the audit page's body background that way.
            document.body.style.setProperty('background', 'transparent', 'important');
        }
    }
    letThrough();
    new MutationObserver(letThrough).observe(root, { attributes: true, attributeFilter: ['data-glass', 'data-theme'] });

    // Shares the page's one copy of the index when site.js is loaded (it
    // carries IndexRecord); the articles load this script alone.
    (window.IndexRecord ? window.IndexRecord.fetchIndex()
        : fetch('/data/index.json').then(function (r) { return r.ok ? r.json() : null; }))
        .then(draw).catch(function () { /* no map */ });

    function draw(idx) {
        if (!idx || !idx.repos) return;
        var pts = idx.repos.filter(function (r) { return r.u; });
        if (!pts.length) return;
        var pos = new Map(pts.map(function (r) { return [r.i, r]; }));
        // The strongest links only: thousands of faint lines is noise, not a picture.
        var links = (idx.links || []).filter(function (l) {
            return l[2] >= 0.55 && pos.has(l[0]) && pos.has(l[1]);
        }).slice(0, 900);
        var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        var ctx = cv.getContext('2d');
        var w = 0, h = 0, t = 0, raf = 0;

        function size() {
            var d = Math.min(2, window.devicePixelRatio || 1);
            w = innerWidth; h = innerHeight;
            cv.width = Math.max(1, w * d); cv.height = Math.max(1, h * d);
            ctx.setTransform(d, 0, 0, d, 0, 0);
        }
        // Fill the frame and keep the layout square so clusters stay recognisable.
        function P(r) {
            var span = Math.max(w, h) * 1.05;
            var wob = still ? 0 : Math.sin(t / 90 + r.u[2] * 6) * 3;
            return { x: (w - span) / 2 + r.u[0] * span + wob, y: (h - span) / 2 + r.u[1] * span - wob };
        }
        function frame() {
            raf = 0;
            ctx.clearRect(0, 0, w, h);
            ctx.strokeStyle = getComputedStyle(root).getPropertyValue('--accent').trim() || '#C08457';
            ctx.globalAlpha = 0.10; ctx.lineWidth = 0.6;
            ctx.beginPath();
            links.forEach(function (l) {
                var a = P(pos.get(l[0])), b = P(pos.get(l[1]));
                ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            });
            ctx.stroke();
            pts.forEach(function (r) {
                var p = P(r);
                ctx.globalAlpha = r.x ? 0.75 : 0.42;
                ctx.fillStyle = DOM_COLOR[r.g] || '#9C8B7D';
                ctx.beginPath(); ctx.arc(p.x, p.y, 1 + Math.min(2.6, (r.f || 0) / 400), 0, 6.284); ctx.fill();
            });
            ctx.globalAlpha = 1;
            t += 1;
            // Nothing to animate in a background tab or in opaque mode.
            if (!still && !document.hidden && cv.style.display !== 'none') raf = requestAnimationFrame(frame);
        }
        size(); frame();
        addEventListener('resize', function () { size(); if (!raf) frame(); });
        document.addEventListener('visibilitychange', function () { if (!raf) frame(); });
        new MutationObserver(function () { if (!raf) frame(); }).observe(root, { attributes: true, attributeFilter: ['data-glass'] });
    }
})();
