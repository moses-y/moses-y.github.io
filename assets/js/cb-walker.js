/*
 * cb-walker.js - a paraglider that flies the graph with you.
 *
 * Stepping with the arrows or the pad moved the camera and the highlight, but
 * the step itself was invisible: you were somewhere, then somewhere else. The
 * glider makes the hop something you can watch. Each time the focus changes
 * it glides from where it is to the node you arrived at, on a curved path
 * that rises and settles, banking into the turn and flaring to land. At rest
 * it hangs above the focused node, swaying under the canopy.
 *
 * Smoothness comes from three choices:
 *   - a new step starts from wherever the glider is, mid-air included, so a
 *     quick run of steps bends the path instead of snapping back to a node;
 *   - flight time follows screen distance (0.9 to 1.8 s), so short hops are
 *     quick and long ones are not a blur;
 *   - position eases on a sine curve and bank follows velocity, both
 *     smoothed frame to frame, so nothing changes direction instantly.
 * Stepping into or out of a repository climbs higher: it is a change of level.
 *
 * It is an SVG overlay, not a 3D object: a figure that turned edge-on as the
 * camera orbited would be unreadable. Its path is in world space, projected
 * every frame, so it stays with its node while the camera flies, orbits, zooms
 * or pans, and respects the view offset in cb-view.js. It watches the focus
 * rather than being told, so no other file has to call it. With reduced
 * motion it appears at the destination.
 */
(function (global) {
    'use strict';

    var NS = 'http://www.w3.org/2000/svg';
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function make(name, attrs, parent) {
        var e = document.createElementNS(NS, name);
        Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
        if (parent) parent.appendChild(e);
        return e;
    }

    function create(Graph, stage, getFocus) {
        // Drawn around the pilot's harness at the origin; the canopy rides above.
        var svg = make('svg', { 'class': 'walker', width: 72, height: 84, viewBox: '-36 -58 72 84', 'aria-hidden': 'true' });
        var shadow = make('ellipse', { cx: 0, cy: 22, rx: 10, ry: 2.6, 'class': 'walker-shadow' }, svg);
        var rig = make('g', {}, svg);
        make('path', { 'class': 'canopy', d: 'M -30 -40 Q 0 -62 30 -40 Q 0 -45 -30 -40 Z' }, rig);
        make('path', { 'class': 'canopy-ribs', d: 'M -15 -46.5 L -14 -44 M 0 -50 L 0 -45 M 15 -46.5 L 14 -44' }, rig);
        make('path', { 'class': 'lines', d: 'M -29 -40 L -3 -9 M -14 -45 L -2 -9 M 14 -45 L 2 -9 M 29 -40 L 3 -9' }, rig);
        var pilot = make('g', {}, rig);
        make('circle', { cx: 0, cy: -4, r: 4 }, pilot);
        make('line', { x1: 0, y1: 0, x2: 0, y2: 11 }, pilot);
        make('line', { x1: -5, y1: -8, x2: 0, y2: 2 }, pilot);
        make('line', { x1: 5, y1: -8, x2: 0, y2: 2 }, pilot);
        var legs = make('path', { d: 'M 0 11 L -3 19 M 0 11 L 3 19' }, pilot);
        stage.appendChild(svg);

        var flight = null, lastNode = null, pos = null, bank = 0, prevScreen = null;

        function world(n) { return { x: n.x || 0, y: n.y || 0, z: n.z || 0 }; }
        function screen(p) { return Graph.graph2ScreenCoords(p.x, p.y, p.z); }
        function lerp(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t }; }

        function frame(now) {
            requestAnimationFrame(frame);
            var f = getFocus();
            if (!f) { svg.style.opacity = 0; flight = null; lastNode = null; pos = null; return; }

            if (f !== lastNode) {
                var level = lastNode && (!!lastNode.parentRepo !== !!f.parentRepo);
                lastNode = f;
                if (pos && !reduced) {
                    var a = screen(pos), b = screen(world(f));
                    var px = Math.hypot(b.x - a.x, b.y - a.y);
                    flight = { from: pos, to: f, start: now,
                        ms: Math.max(900, Math.min(1800, 700 + px * 2.2)),
                        rise: Math.min(90, 26 + px * 0.18) * (level ? 1.4 : 1) };
                } else { flight = null; pos = world(f); }
            }

            var arc = 0, flare = 0;
            if (flight) {
                var k = Math.min(1, (now - flight.start) / flight.ms);
                var e = 0.5 - Math.cos(Math.PI * k) / 2;          // ease in and out, no corners
                pos = lerp(flight.from, world(flight.to), e);
                arc = Math.sin(Math.PI * Math.pow(k, 0.85)) * flight.rise;
                flare = k > 0.8 ? (k - 0.8) / 0.2 : 0;             // nose up to land
                if (k >= 1) flight = null;
            } else {
                pos = world(f);
            }

            var s = screen(pos);
            var off = !isFinite(s.x) || s.x < -60 || s.y < -90 || s.x > stage.clientWidth + 60 || s.y > stage.clientHeight + 90;
            svg.style.opacity = off ? 0 : 1;

            // Bank into the direction of travel, smoothed so it never snaps.
            var vx = prevScreen ? s.x - prevScreen.x : 0;
            prevScreen = { x: s.x, y: s.y };
            var targetBank = flight ? Math.max(-18, Math.min(18, vx * 1.6)) : 0;
            bank += (targetBank - bank) * 0.12;

            var sway = Math.sin(now / 900) * 3, hover = 16 + (flight ? 0 : Math.sin(now / 650) * 2.5);
            svg.style.transform = 'translate(' + (s.x - 36) + 'px,' + (s.y - 80 - hover - arc) + 'px)';
            rig.setAttribute('transform', 'rotate(' + (bank + (flight ? 0 : sway) - flare * 6) + ' 0 -40)');
            legs.setAttribute('d', flare ? 'M 0 11 L -5 18 M 0 11 L 5 18' : 'M 0 11 L -3 19 M 0 11 L 3 19');
            var height = arc + hover - 16;
            shadow.setAttribute('cy', 22 + height);
            shadow.setAttribute('rx', Math.max(4, 10 - height / 12));
            shadow.style.opacity = Math.max(0.15, 1 - height / 110);
        }
        requestAnimationFrame(frame);
        return {};
    }

    global.CBWalker = { create: create };
})(window);
