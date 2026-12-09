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
        // Seen from in front and a little below, like a glider passing overhead.
        // The harness carabiners are the origin; the wing rides 52 above.
        var svg = make('svg', { 'class': 'walker', width: 84, height: 96, viewBox: '-42 -66 84 96', 'aria-hidden': 'true' });
        var defs = make('defs', {}, svg);
        var uid = 'pg' + Math.random().toString(36).slice(2, 7);
        var grad = make('linearGradient', { id: uid, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
        make('stop', { offset: '0', 'class': 'wing-hi' }, grad);
        make('stop', { offset: '1', 'class': 'wing-lo' }, grad);
        var shadow = make('ellipse', { cx: 0, cy: 26, rx: 11, ry: 2.8, 'class': 'walker-shadow' }, svg);
        var rig = make('g', {}, svg);
        // Suspension lines first, so the wing and pilot draw over their ends:
        // ten attachment points along the underside, gathered onto two risers.
        var attach = [-34, -26, -18, -10, -3, 3, 10, 18, 26, 34];
        var lineD = attach.map(function (x) {
            var y = -50 + Math.pow(Math.abs(x) / 36, 2) * 14, riser = x < 0 ? -4 : 4;
            return 'M ' + x + ' ' + y + ' L ' + riser + ' -6';
        }).join(' ');
        make('path', { 'class': 'lines', d: lineD }, rig);
        // The wing: an arched ram-air canopy with real thickness, curled tips.
        make('path', { 'class': 'canopy', fill: 'url(#' + uid + ')',
            d: 'M -38 -34 C -36 -52, -20 -60, 0 -60 C 20 -60, 36 -52, 38 -34 ' +
               'C 36 -40, 30 -48, 0 -49 C -30 -48, -36 -40, -38 -34 Z' }, rig);
        // Cell walls, following the arch.
        make('path', { 'class': 'cells', d: [-28, -20, -12, -4, 4, 12, 20, 28].map(function (x) {
            var top = -60 + Math.pow(Math.abs(x) / 38, 2) * 22, bot = -49 + Math.pow(Math.abs(x) / 38, 2) * 12;
            return 'M ' + x + ' ' + top + ' L ' + (x * 1.02) + ' ' + bot;
        }).join(' ') }, rig);
        // Leading-edge intakes, a darker band along the front of the wing.
        make('path', { 'class': 'intakes', d: 'M -33 -42 C -26 -52, 26 -52, 33 -42' }, rig);
        // Risers and brake lines down to the pilot's hands.
        make('path', { 'class': 'risers', d: 'M -4 -6 L -5 1 M 4 -6 L 5 1' }, rig);
        var brakes = make('path', { 'class': 'brakes', d: '' }, rig);
        // The pilot, seated in a pod harness, helmet on.
        var pilot = make('g', {}, rig);
        make('path', { 'class': 'harness', d: 'M -6 2 C -8 10, -6 18, 0 22 C 6 18, 8 10, 6 2 Z' }, pilot);
        make('path', { 'class': 'torso', d: 'M -4 1 C -4 -3, 4 -3, 4 1' }, pilot);
        make('circle', { 'class': 'helmet', cx: 0, cy: -6.5, r: 4.2 }, pilot);
        make('path', { 'class': 'visor', d: 'M -3 -6 C -1.5 -4.6, 1.5 -4.6, 3 -6' }, pilot);
        var arms = make('path', { 'class': 'arms', d: '' }, pilot);
        function hands(pull) {
            // Hands at the risers in flight; pulled down to the hips to flare.
            var hy = -3 + pull * 9, hx = 7 - pull * 1.5;
            arms.setAttribute('d', 'M -4 0 L ' + -hx + ' ' + hy + ' M 4 0 L ' + hx + ' ' + hy);
            brakes.setAttribute('d', 'M -36 -35 L ' + -hx + ' ' + hy + ' M 36 -35 L ' + hx + ' ' + hy);
        }
        hands(0);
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
            svg.style.transform = 'translate(' + (s.x - 42) + 'px,' + (s.y - 92 - hover - arc) + 'px)';
            rig.setAttribute('transform', 'rotate(' + (bank + (flight ? 0 : sway) - flare * 6) + ' 0 -50)');
            hands(flare);
            var height = arc + hover - 16;
            shadow.setAttribute('cy', 26 + height);
            shadow.setAttribute('rx', Math.max(4, 10 - height / 12));
            shadow.style.opacity = Math.max(0.15, 1 - height / 110);
        }
        requestAnimationFrame(frame);
        return {};
    }

    global.CBWalker = { create: create };
})(window);
