/*
 * cb-walker.js - a stick figure that walks and jumps the graph with you.
 *
 * Stepping with the arrows or the pad moved the camera and the highlight, but
 * the step itself was invisible: you were somewhere, then somewhere else. The
 * figure makes it something you can watch, and how it moves says what kind
 * of step it was:
 *   walk   between modules (or files) of the same repository: a level path,
 *          stride count set by the distance;
 *   jump   everywhere else - repo to repo, across languages and domains, and
 *          into or out of a repository. Higher the further apart the two
 *          places are in the hierarchy: a neighbour in the same language is a
 *          hop, another domain is a leap. Crouch, take off, tuck, land, absorb.
 * At rest it stands on the focused node, breathing.
 *
 * Smoothness: a new step starts from wherever the figure is, mid-air
 * included, so a quick run of steps bends the path rather than snapping back;
 * timing follows on-screen distance; position eases on a sine curve; facing
 * only flips on real horizontal movement.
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

    // How far apart two places are in the hierarchy, as a jump height in px.
    // 0 means the same repository: walk.
    function leap(a, b) {
        if (a.parentRepo && b.parentRepo && a.parentRepo === b.parentRepo) return 0;
        if (!!a.parentRepo !== !!b.parentRepo) return 58;                  // into or out of a repo
        var da = a.domain, db = b.domain, la = a.language || a.lang, lb = b.language || b.lang;
        if (da && db && da !== db) return 84;                               // another domain
        if (la && lb && la !== lb) return 64;                               // another language
        return 44;                                                          // a neighbour
    }

    function create(Graph, stage, getFocus) {
        // A 24 x 44 figure at 1.2x, feet at the origin, drawn upward.
        var svg = make('svg', { 'class': 'walker', width: 48, height: 64, viewBox: '-20 -48 40 54', 'aria-hidden': 'true' });
        var shadow = make('ellipse', { cx: 0, cy: 2, rx: 9, ry: 2.5, 'class': 'walker-shadow' }, svg);
        var fig = make('g', {}, svg);
        var legs = make('path', {}, fig), body = make('line', {}, fig), arms = make('path', {}, fig);
        var head = make('circle', { r: 5 }, fig);
        stage.appendChild(svg);

        /*
         * One pose from four numbers:
         *   swing   stride phase, -1..1 (walking)
         *   crouch  knee bend, 0..1 (before take-off, on landing)
         *   tuck    legs drawn up in the air, 0..1
         *   reach   arms raised, 0..1
         */
        function pose(swing, crouch, tuck, reach) {
            var drop = crouch * 7;
            var hipY = -18 + drop, neckY = -32 + drop;
            body.setAttribute('x1', 0); body.setAttribute('y1', neckY); body.setAttribute('x2', 0); body.setAttribute('y2', hipY);
            head.setAttribute('cx', 0); head.setAttribute('cy', neckY - 5);
            function leg(side) {
                var stride = side * swing * 6;
                var footX = stride * (1 - tuck) + side * (2 + crouch * 3), footY = 0 - tuck * 9;
                var kneeX = (footX * 0.5) + side * (crouch * 4 + tuck * 3) + Math.max(0, side * swing) * 2;
                var kneeY = (hipY + footY) / 2 - tuck * 3;
                return 'M 0 ' + hipY + ' L ' + kneeX + ' ' + kneeY + ' L ' + footX + ' ' + footY;
            }
            legs.setAttribute('d', leg(1) + ' ' + leg(-1));
            var shY = neckY + 3;
            function arm(side) {
                var a = side * swing * 0.7 * (1 - reach);
                var hx = Math.sin(a) * 10 + side * (2 + reach * 6), hy = shY + Math.cos(a) * 10 * (1 - reach * 1.9);
                var ex = hx * 0.55 + side * 1.5, ey = (shY + hy) / 2 + 1;
                return 'M 0 ' + shY + ' L ' + ex + ' ' + ey + ' L ' + hx + ' ' + hy;
            }
            arms.setAttribute('d', arm(1) + ' ' + arm(-1));
        }
        pose(0, 0, 0, 0);

        var move = null, lastNode = null, pos = null, facing = 1;

        function world(n) { return { x: n.x || 0, y: n.y || 0, z: n.z || 0 }; }
        function screen(p) { return Graph.graph2ScreenCoords(p.x, p.y, p.z); }
        function lerp(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t }; }
        var smooth = function (k) { return 0.5 - Math.cos(Math.PI * k) / 2; };

        function frame(now) {
            requestAnimationFrame(frame);
            var f = getFocus();
            if (!f) { svg.style.opacity = 0; move = null; lastNode = null; pos = null; return; }

            if (f !== lastNode) {
                var height = lastNode ? leap(lastNode, f) : 0;
                lastNode = f;
                if (pos && !reduced) {
                    var a = screen(pos), b = screen(world(f)), px = Math.hypot(b.x - a.x, b.y - a.y);
                    if (Math.abs(b.x - a.x) > 3) facing = b.x >= a.x ? 1 : -1;
                    move = height
                        ? { jump: true, from: pos, to: f, start: now, h: height + Math.min(40, px * 0.08),
                            ms: Math.max(750, Math.min(1500, 600 + px * 1.6)) }
                        : { jump: false, from: pos, to: f, start: now,
                            ms: Math.max(700, Math.min(2000, px * 9)), strides: Math.max(2, Math.round(px / 16)) };
                } else { move = null; pos = world(f); }
            }

            var arc = 0, swing = 0, crouch = 0, tuck = 0, reach = 0, squash = 1;
            if (move) {
                var k = Math.min(1, (now - move.start) / move.ms);
                if (move.jump) {
                    // 0-0.18 crouch, 0.18-0.85 flight, 0.85-1 land and absorb.
                    var air = Math.max(0, Math.min(1, (k - 0.18) / 0.67));
                    pos = lerp(move.from, world(move.to), smooth(air));
                    arc = Math.sin(Math.PI * air) * move.h;
                    if (k < 0.18) { crouch = smooth(k / 0.18); reach = crouch * 0.2; }
                    else if (k < 0.85) { tuck = Math.sin(Math.PI * air) * 0.9; reach = 0.6 + Math.sin(Math.PI * air) * 0.4; }
                    else { var l = (k - 0.85) / 0.15; crouch = Math.sin(Math.PI * l) * 0.8; reach = (1 - l) * 0.4; }
                    squash = 1 - crouch * 0.08 + tuck * 0.04;
                } else {
                    pos = lerp(move.from, world(move.to), smooth(k));
                    var gait = Math.sin(k * Math.PI * move.strides);
                    swing = gait * Math.min(1, Math.sin(Math.PI * k) * 2.2);       // starts and ends standing
                    arc = Math.abs(gait) * 1.4;                                      // a little bob per step
                }
                if (k >= 1) move = null;
            } else {
                pos = world(f);
                crouch = (Math.sin(now / 700) + 1) * 0.04;                           // breathing
            }
            pose(swing, crouch, tuck, reach);

            var s = screen(pos);
            var off = !isFinite(s.x) || s.x < -40 || s.y < -80 || s.x > stage.clientWidth + 40 || s.y > stage.clientHeight + 80;
            svg.style.opacity = off ? 0 : 1;
            // Feet 12px above the node's centre, so it stands on the sphere.
            svg.style.transform = 'translate(' + (s.x - 24) + 'px,' + (s.y - 57.6 - 12 - arc) + 'px)';
            fig.setAttribute('transform', 'scale(' + facing + ',' + squash + ')');
            shadow.setAttribute('cy', 2 + arc / 1.2);
            shadow.setAttribute('rx', Math.max(3, 9 - arc / 12));
            shadow.style.opacity = Math.max(0.15, 1 - arc / 120);
        }
        requestAnimationFrame(frame);
        return {};
    }

    global.CBWalker = { create: create, leap: leap };
})(window);
