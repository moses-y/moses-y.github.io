/*
 * cb-walk.js - one walk from the estate into a repository and back out.
 *
 * "Walk to a neighbour" follows drawn edges, so inside a grown repository it
 * only reached modules joined by an import. A module that imports nothing and
 * is imported by nothing (a script, an entry point, a config) has one edge,
 * its tether to the repository, and the walk stopped there at 1 / 1.
 *
 * The keys now make one continuous walk:
 *   Left / Right  along: repo neighbours outside, the module route inside
 *   Down          into the focused repository (grown first if needed)
 *   Up            out of the repository, back to its node
 * Passing either end of the route also steps out, so a walk never dead-ends.
 *
 * The route visits every module once and follows imports wherever it can,
 * so consecutive steps are usually connected:
 *   1. depth-first from the entry points (imported by nothing, importing
 *      something), widest first, along what each module imports;
 *   2. then whatever a cycle kept out of reach, most-imported first;
 *   3. then the unconnected modules, by path, so a folder is visited together.
 *
 * While the focus is inside a repository, the whole repository stays lit and
 * only the rest of the estate dims: a module is read against its siblings.
 */
(function (global) {
    'use strict';

    function create(ctx) {
        var g = ctx.g, idOf = ctx.idOf, el = ctx.el;
        var cache = { key: null, route: [], via: {} };
        var card = global.CBModCard ? global.CBModCard.create({ g: g, idOf: idOf, go: function (n) { ctx.go(n); } }) : null;
        var treeCard = global.CBTreeCard ? global.CBTreeCard.create({ g: g, idOf: idOf, go: function (n) { ctx.go(n); } }) : null;
        // A module gets its own view; these generic blocks make way for it.
        var GENERIC = ['iDesc', 'iMeta', 'iLinks', 'iKin', 'iFindings', 'iStep'];
        function moduleMode(on) {
            GENERIC.forEach(function (k) { if (el[k]) el[k].style.display = on ? 'none' : ''; });
            el.iMod.style.display = on ? '' : 'none';
            if (!on) el.iMod.innerHTML = '';
        }

        function repoOf(node) {
            if (!node) return null;
            if (node.parentRepo) return g.nodeById[node.parentRepo] || null;
            return node.kind === 'repo' ? node : null;
        }
        function inside() { var f = ctx.getFocus(); return !!(f && f.parentRepo); }

        function build(repo) {
            var members = g.nodes.filter(function (n) { return n.parentRepo === repo.id; });
            var key = repo.topology || repo;
            if (cache.key === key && repo.topology) return cache;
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
                .forEach(function (id) { dfs(id, inRepo[id].cycle ? 'cycle' : 'dependency'); });
            ids.filter(function (id) { return !seen[id]; })
                .sort(function (a, b) { var x = inRepo[a].full || '', y = inRepo[b].full || ''; return x < y ? -1 : x > y ? 1 : 0; })
                .forEach(function (id) { seen[id] = 1; route.push(inRepo[id]); via[id] = 'alone'; });

            cache = { key: key, route: route, via: via };
            return cache;
        }

        var WHY = { entry: 'Entry point.', 'import': 'Imported by the previous module.',
            dependency: 'Dependency in this component.', cycle: 'Member of an import cycle.', alone: 'No imports either way.' };

        // Module graphs tour modules; repos without one tour their file tree.
        function noun(route) { return route[0] && route[0].kind === 'module' ? ' modules' : ' files and folders'; }

        function sync() {
            var focus = ctx.getFocus(), repo = repoOf(focus);
            if (typeof syncPad === 'function') syncPad();
            // Modules, folders and files inside a grown repo each get their own view.
            var view = focus && focus.parentRepo ? (focus.kind === 'module' ? card : treeCard) : null;
            moduleMode(!!view);
            if (view) {
                view.render(focus, el.iMod);
                el.iKind.textContent = { module: 'Module', dir: 'Folder', file: 'File' }[focus.kind] + (focus.kind !== 'dir' && focus.lang ? ' · ' + focus.lang : '');
            }
            if (!repo || !repo.structFile) { el.tour.style.display = 'none'; return; }
            el.tour.style.display = '';
            if (!focus.parentRepo) {
                var n0 = repo.dived ? build(repo).route.length : 0;
                el.tourLabel.textContent = n0 ? 'Tour all ' + n0.toLocaleString('en-US') + noun(build(repo).route) : 'Tour the repository';
                el.tourCount.textContent = n0 ? 'Not started' : 'Not grown yet';
                el.tourFill.style.width = '0';
                el.tourWhy.textContent = 'Down arrow, or the next button, steps into this repository.';
                el.tourPrev.disabled = true; el.tourNext.disabled = false;
                return;
            }
            var c = build(repo), n = c.route.length, at = c.route.indexOf(focus);
            if (at >= 0) window.estateStop?.(repo.repo.name, focus.id, n);
            el.tourLabel.textContent = 'Tour all ' + n.toLocaleString('en-US') + noun(c.route);
            el.tourCount.textContent = 'Stop ' + (at + 1).toLocaleString('en-US') + ' of ' + n.toLocaleString('en-US');
            el.tourFill.style.width = (n ? ((at + 1) / n) * 100 : 0) + '%';
            el.tourWhy.textContent = (focus.kind === 'module' ? WHY[c.via[focus.id]] || '' : focus.kind === 'dir' ? 'Folder, then what it contains.' : 'Next file in its folder.') +
                (at === n - 1 ? ' Next steps out.' : at === 0 ? ' Previous steps out.' : '');
            el.tourPrev.disabled = false; el.tourNext.disabled = false;
        }

        function enter() {
            var focus = ctx.getFocus(), repo = repoOf(focus);
            if (!repo || focus.parentRepo) return;
            Promise.resolve(ctx.dive(repo)).then(function () {
                var route = build(repo).route;
                // Give the grown nodes a moment to leave the repo before flying.
                if (route.length) setTimeout(function () { ctx.go(route[0]); }, 450);
            });
        }
        function leave() {
            var focus = ctx.getFocus();
            if (focus && focus.parentRepo && g.nodeById[focus.parentRepo]) ctx.go(g.nodeById[focus.parentRepo]);
        }
        function step(dir) {
            var focus = ctx.getFocus(), repo = repoOf(focus);
            if (!repo) return;
            if (!focus.parentRepo) { if (dir > 0) enter(); return; }
            var route = build(repo).route, to = route.indexOf(focus) + dir;
            if (to < 0 || to >= route.length) leave(); else ctx.go(route[to]);
        }

        // Keep the focused module's repository lit, not just its direct edges.
        function widen(id, hiNodes, hiLinks, drawn, linkId) {
            var f = id && g.nodeById[id], rid = f && f.parentRepo;
            if (!rid) return;
            hiNodes.add(rid);
            g.nodes.forEach(function (n) { if (n.parentRepo === rid) hiNodes.add(n.id); });
            drawn.forEach(function (l) { if (l._dive && hiNodes.has(idOf(l.source)) && hiNodes.has(idOf(l.target))) hiLinks.add(linkId(l)); });
        }


        // ---- the pad: the four arrow keys as on-screen controls ----------
        // It sends the same key events the keyboard does, so the pad and the
        // keys can never disagree about what a direction means.
        var KEYS = { up: 'ArrowUp', left: 'ArrowLeft', right: 'ArrowRight', down: 'ArrowDown' };
        var TIP = { up: 'Step out (Up arrow)', left: 'Previous (Left arrow)', right: 'Next (Right arrow)', down: 'Step into the repository (Down arrow)' };
        var GLYPH = { up: '▲', left: '◀', right: '▶', down: '▼' };
        var pad = document.createElement('div');
        pad.className = 'dpad'; pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', 'Walk the graph');
        Object.keys(KEYS).forEach(function (d) {
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'dpad-' + d; b.title = TIP[d]; b.setAttribute('aria-label', TIP[d]);
            b.textContent = GLYPH[d];
            b.addEventListener('click', function () {
                document.dispatchEvent(new KeyboardEvent('keydown', { key: KEYS[d], bubbles: true }));
            });
            pad.appendChild(b);
        });
        var hub = document.createElement('span'); hub.className = 'dpad-hub'; pad.appendChild(hub);
        el.info.parentNode.appendChild(pad);
        var btn = function (d) { return pad.querySelector('.dpad-' + d); };
        function syncPad() {
            var f = ctx.getFocus(), inRepo = !!(f && f.parentRepo);
            btn('up').disabled = !inRepo;
            btn('down').disabled = !(f && f.kind === 'repo' && f.structFile);
            btn('left').disabled = btn('right').disabled = !f;
            hub.textContent = !f ? '' : inRepo ? 'in' : f.kind === 'repo' ? 'repo' : '';
            pad.classList.toggle('idle', !f);
        }
        document.addEventListener('keydown', function (e) {
            var d = { ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down' }[e.key];
            if (!d) return;
            var b = btn(d); b.classList.add('hit');
            setTimeout(function () { b.classList.remove('hit'); }, 140);
            setTimeout(syncPad, 0);
        });

        el.tourPrev.addEventListener('click', function () { step(-1); });
        el.tourNext.addEventListener('click', function () { step(1); });
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            var ae = document.activeElement;
            if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'SELECT' || ae.tagName === 'TEXTAREA')) return;
            if (!ctx.getFocus()) return;
            e.preventDefault();
            if (e.key === 'ArrowDown') enter(); else leave();
        });

        syncPad();
        return { sync: sync, step: step, inside: inside, widen: widen };
    }

    global.CBWalk = { create: create };
})(window);
