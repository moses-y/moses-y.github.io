/*
 * cb-walk.js - walking the whole structure of one repository.
 *
 * "Walk to a neighbour" follows drawn edges, so inside a grown repository it
 * only reaches modules joined by an import. A module that imports nothing and
 * is imported by nothing (a script, an entry point, a config) has one edge,
 * its tether to the repository, and the walk stopped there at 1 / 1.
 *
 * This adds a second walk: one stable route through every module of the
 * repository the focus belongs to. The route follows imports wherever it can,
 * so consecutive steps are usually connected:
 *   1. depth-first from the entry points (imported by nothing, importing
 *      something), widest first, along what each module imports;
 *   2. then whatever a cycle kept out of reach, most-imported first;
 *   3. then the unconnected modules, by path, so files in one folder are
 *      visited together.
 * Shift+Left / Shift+Right step along it; plain arrows still walk neighbours.
 */
(function (global) {
    'use strict';

    function create(ctx) {
        var g = ctx.g, idOf = ctx.idOf, el = ctx.el;
        var cache = { key: null, route: [], via: {} };

        function repoOf(node) {
            if (!node) return null;
            if (node.parentRepo) return g.nodeById[node.parentRepo] || null;
            return node.kind === 'repo' && node.dived ? node : null;
        }

        function build(repo) {
            var members = g.nodes.filter(function (n) { return n.parentRepo === repo.id; });
            var key = repo.id + ':' + members.length;
            if (cache.key === key) return cache;
            var inRepo = {}, out = {}, indeg = {};
            members.forEach(function (n) { inRepo[n.id] = n; out[n.id] = []; indeg[n.id] = 0; });
            g.links.forEach(function (l) {
                var s = idOf(l.source), t = idOf(l.target);
                if (!inRepo[s] || !inRepo[t] || s === t) return;
                out[s].push(t); indeg[t]++;
            });
            var degree = function (id) { return out[id].length + indeg[id]; };
            var byWeight = function (a, b) { return degree(b) - degree(a) || (a < b ? -1 : 1); };
            Object.keys(out).forEach(function (id) { out[id].sort(byWeight); });

            var route = [], via = {}, seen = {};
            function dfs(start, how) {
                var stack = [[start, how]];
                while (stack.length) {
                    var top = stack.pop(), id = top[0];
                    if (seen[id]) continue;
                    seen[id] = 1; route.push(inRepo[id]); via[id] = top[1];
                    // Reverse so the widest import is visited first.
                    for (var i = out[id].length - 1; i >= 0; i--) {
                        if (!seen[out[id][i]]) stack.push([out[id][i], 'import']);
                    }
                }
            }
            var ids = Object.keys(inRepo);
            ids.filter(function (id) { return indeg[id] === 0 && out[id].length; })
                .sort(byWeight).forEach(function (id) { dfs(id, 'entry'); });
            ids.filter(function (id) { return !seen[id] && degree(id); })
                .sort(function (a, b) { return indeg[b] - indeg[a] || (a < b ? -1 : 1); })
                .forEach(function (id) { dfs(id, 'cycle'); });
            ids.filter(function (id) { return !seen[id]; })
                .sort(function (a, b) { var x = inRepo[a].full || '', y = inRepo[b].full || ''; return x < y ? -1 : x > y ? 1 : 0; })
                .forEach(function (id) { seen[id] = 1; route.push(inRepo[id]); via[id] = 'alone'; });

            cache = { key: key, route: route, via: via };
            return cache;
        }

        var WHY = { entry: 'entry point', 'import': 'imported by the previous', cycle: 'inside a cycle', alone: 'no imports either way' };

        function sync() {
            var focus = ctx.getFocus(), repo = repoOf(focus);
            if (!repo) { el.tour.style.display = 'none'; return; }
            var c = build(repo), n = c.route.length;
            if (!n) { el.tour.style.display = 'none'; return; }
            var at = c.route.indexOf(focus);
            el.tour.style.display = '';
            el.tourCount.textContent = at < 0 ? '– / ' + n : (at + 1) + ' / ' + n;
            el.tourWhy.textContent = at < 0 ? 'Next starts at the first entry point.' : WHY[c.via[focus.id]] || '';
            el.tourPrev.disabled = at <= 0;
            el.tourNext.disabled = at >= n - 1;
        }

        function step(dir) {
            var focus = ctx.getFocus(), repo = repoOf(focus);
            if (!repo) return;
            var route = build(repo).route, at = route.indexOf(focus);
            var to = at < 0 ? (dir > 0 ? 0 : route.length - 1) : at + dir;
            if (to >= 0 && to < route.length) ctx.go(route[to]);
        }

        el.tourPrev.addEventListener('click', function () { step(-1); });
        el.tourNext.addEventListener('click', function () { step(1); });
        document.addEventListener('keydown', function (e) {
            if (!e.shiftKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
            var ae = document.activeElement;
            if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'SELECT')) return;
            e.preventDefault();
            step(e.key === 'ArrowRight' ? 1 : -1);
        });

        return { sync: sync, step: step };
    }

    global.CBWalk = { create: create };
})(window);
