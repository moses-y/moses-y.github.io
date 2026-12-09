/*
 * cb-walker.js - a stick figure that walks the graph with you.
 *
 * Stepping with the arrows or the pad moved the camera and the highlight, but
 * the step itself was invisible: you were somewhere, then somewhere else. The
 * walker makes the hop a thing you can watch. Each time the focus changes it
 * walks from the node you left to the node you arrived at; stepping into a
 * repository or out of one, it hops in an arc instead. At rest it stands on
 * the focused node.
 *
 * It is an SVG overlay, not a 3D object: a figure that turned edge-on as the
 * camera orbited would be unreadable. Its position is the path between the
 * two nodes in world space, projected to the screen every frame, so it stays
 * on its node while the camera flies, orbits, zooms or pans, and respects the
 * view offset in cb-view.js because projection goes through the same camera.
 *
 * It watches the focus rather than being told about it, so no other file has
 * to remember to call it. With reduced motion it appears at the destination.
 */
(function (global) {
    'use strict';

    var NS = 'http://www.w3.org/2000/svg';
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function el(name, attrs) {
        var e = document.createElementNS(NS, name);
        Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
        return e;
    }

    function create(Graph, stage, getFocus) {
        // A 24 x 40 figure, feet at the origin, drawn upward, shown at 1.2x.
        var svg = el('svg', { 'class': 'walker', width: 48, height: 62, viewBox: '-20 -46 40 52', 'aria-hidden': 'true' });
        var g = el('g', {});
        var shadow = el('ellipse', { cx: 0, cy: 2, rx: 9, ry: 2.5, 'class': 'walker-shadow' });
        var head = el('circle', { cx: 0, cy: -36, r: 5 });
        var body = el('line', { x1: 0, y1: -31, x2: 0, y2: -16 });
        var armL = el('line', {}), armR = el('line', {}), legL = el('line', {}), legR = el('line', {});
        [head, body, armL, armR, legL, legR].forEach(function (p) { g.appendChild(p); });
        svg.appendChild(shadow); svg.appendChild(g);
        stage.appendChild(svg);

        // Limbs from a swing phase: 0 is standing, +-1 is a full stride.
        function pose(swing, lift) {
            var hip = -16 - lift, sh = -28 - lift;
            body.setAttribute('y1', -31 - lift); body.setAttribute('y2', hip);
            head.setAttribute('cy', -36 - lift);
            function limb(line, x0, y0, len, ang) {
                line.setAttribute('x1', x0); line.setAttribute('y1', y0);
                line.setAttribute('x2', x0 + Math.sin(ang) * len); line.setAttribute('y2', y0 + Math.cos(ang) * len);
            }
            limb(legL, 0, hip, 16 + lift, swing * 0.55);
            limb(legR, 0, hip, 16 + lift, -swing * 0.55);
            limb(armL, 0, sh, 11, -swing * 0.7 + 0.15);
            limb(armR, 0, sh, 11, swing * 0.7 - 0.15);
        }
        pose(0, 0);

        var walk = null, at = null, lastId = null, facing = 1;

        function world(n) { return { x: n.x || 0, y: n.y || 0, z: n.z || 0 }; }
        function screen(p) { return Graph.graph2ScreenCoords(p.x, p.y, p.z); }
        function isHop(a, b) { return a.parentRepo === b.id || b.parentRepo === a.id || (!!a.parentRepo !== !!b.parentRepo); }

        function frame(now) {
            requestAnimationFrame(frame);
            var f = getFocus();
            if (!f) { svg.style.opacity = 0; at = null; lastId = null; walk = null; return; }
            if (f.id !== lastId) {
                var from = lastId && at ? at : null;
                lastId = f.id;
                if (from && !reduced) {
                    walk = { from: from, to: f, hop: isHop(from, f), start: now,
                        ms: isHop(from, f) ? 900 : 1100 };
                } else { walk = null; }
                at = f;
            }
            var p, swing = 0, lift = 0, arc = 0;
            if (walk) {
                var k = Math.min(1, (now - walk.start) / walk.ms);
                var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
                var a = world(walk.from), b = world(walk.to);
                p = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: a.z + (b.z - a.z) * e };
                if (walk.hop) { arc = Math.sin(Math.PI * e) * 46; lift = k < 0.15 || k > 0.85 ? 3 : 0; swing = 0.5; }
                else swing = Math.sin(k * Math.PI * 7) * (1 - Math.abs(2 * k - 1) * 0.4);
                var sa = screen(a), sb = screen(b);
                if (Math.abs(sb.x - sa.x) > 2) facing = sb.x >= sa.x ? 1 : -1;
                if (k >= 1) walk = null;
            } else {
                p = world(f);
                lift = Math.sin(now / 520) * 0.6;   // breathing
            }
            var s = screen(p);
            var off = !isFinite(s.x) || s.x < -40 || s.y < -60 || s.x > stage.clientWidth + 40 || s.y > stage.clientHeight + 60;
            svg.style.opacity = off ? 0 : 1;
            // Stand on top of the node's sphere, not through it.
            svg.style.transform = 'translate(' + (s.x - 24) + 'px,' + (s.y - 55 - 7 - arc) + 'px)';
            g.setAttribute('transform', 'scale(' + facing + ',1)');
            shadow.setAttribute('rx', 9 - Math.min(6, arc / 10));
            shadow.setAttribute('transform', 'translate(0,' + arc + ')');
            pose(swing, lift);
        }
        requestAnimationFrame(frame);
        return {};
    }

    global.CBWalker = { create: create };
})(window);
