// A lens over the existing layout. Never remove force links or move nodes.
(function (global) {
    function modeFor(count, edges, distance) {
        var dense = count > 75 || edges > count * 2;
        if (distance < 75) return 'focus';
        if (!dense && count <= 20) return 'full';
        if (distance < 160) return dense ? 'focus' : 'neighbors';
        if (distance < 280) return dense ? 'neighbors' : 'community';
        return dense ? 'community' : 'full';
    }

    function create(g, idOf, graph, refresh) {
        var panel = document.getElementById('module-lens');
        var membership = document.getElementById('show-membership');
        membership.addEventListener('change', refresh);
        var select = panel.querySelector('select'), status = panel.querySelector('output');
        var controls = graph.controls(), active, overview, members, edges, mode;
        var visible = new Set(), direct = new Map(), near = new Set(), zoomTimer;
        function resolve() {
            if (select.value !== 'auto') return select.value;
            return modeFor(members.length, edges.length, graph.camera().position.distanceTo(controls.target));
        }
        function apply() {
            mode = resolve();
            visible.clear();
            var imports = 0, incoming = 0;
            edges.forEach(function (edge) {
                var direction = direct.get(edge.link);
                if (direction) {
                    if (direction === 'out') imports++; else incoming++;
                } else if (mode !== 'full' && !(mode === 'neighbors' && (near.has(edge.a) || near.has(edge.b))) &&
                    !(mode === 'community' && active.community != null && edge.a.community === active.community && edge.b.community === active.community)) return;
                visible.add(edge.link);
            });
            panel.querySelector('.lens-in').textContent = 'Imported by ' + incoming;
            panel.querySelector('.lens-out').textContent = 'Imports ' + imports;
            var label = {focus:'1 hop', neighbors:'2 hops', community:'Community', full:'Full graph'}[mode];
            status.textContent = label + ' · ' + visible.size + ' / ' + edges.length + ' links';
        }
        function focus(node) {
            clearTimeout(zoomTimer);
            active = node && node.kind === 'module' ? node : null;
            panel.hidden = !active;
            direct.clear(); near.clear(); visible.clear();
            members = []; edges = [];
            overview = node && node.kind === 'repo' && g.nodes.some(function (n) {
                return n.parentRepo === node.id && n.kind === 'module';
            }) ? node : null;
            global.CBLayout.hideHubs(!!(active || overview || (node && node.parentRepo)));
            if (!active) return;
            near.add(node);
            members = g.nodes.filter(function (n) { return n.parentRepo === node.parentRepo; });
            g.links.forEach(function (link) {
                if (!link._dive) return;
                var a = g.nodeById[idOf(link.source)], b = g.nodeById[idOf(link.target)];
                // The spokes attaching entry points to the repo are not imports.
                if (!a || !b || a.parentRepo !== node.parentRepo || b.parentRepo !== node.parentRepo) return;
                edges.push({link:link, a:a, b:b});
                if (a === node || b === node) {
                    direct.set(link, a === node ? 'out' : 'in'); near.add(a); near.add(b);
                }
            });
            apply();
        }
        function isolated(link) {
            if (link.relation !== 'membership' || !membership.checked) return false;
            var repo = overview || (active && g.nodeById[active.parentRepo]);
            if (!repo || idOf(link.source) !== repo.id || !repo.topology) return false;
            var id = idOf(link.target);
            if (active && mode !== 'full' && active.id !== id) return false;
            return repo.topology.neighbours(id).length === 0;
        }
        function sparse() {
            var repo = overview || (active && g.nodeById[active.parentRepo]);
            return repo && repo.topology && repo.topology.ids.length <= 40 && (!active || visible.size <= 80);
        }
        function overviewEdge(link) {
            if (!overview || !link._dive) return false;
            var a = g.nodeById[idOf(link.source)], b = g.nodeById[idOf(link.target)];
            return a && b && a.parentRepo === overview.id && b.parentRepo === overview.id;
        }
        select.addEventListener('change', function () {
            if (active) { apply(); refresh(); }
            select.blur();
        });
        controls.addEventListener('change', function () {
            if (!active || select.value !== 'auto') return;
            // A camera flight can cross the same zoom boundary twice.
            clearTimeout(zoomTimer);
            if (resolve() !== mode) zoomTimer = setTimeout(function () {
                if (active && select.value === 'auto' && resolve() !== mode) { apply(); refresh(); }
            }, 140);
        });
        return {
            focus:focus,
            shown:function (link) { if (isolated(link)) return true; return overview && link._dive ? overviewEdge(link) : !active || visible.has(link); },
            colour:function (link) {
                if (isolated(link)) return '#94999d';
                if (overviewEdge(link)) return sparse() ? '#91adc7' : 'rgba(151,177,201,0.32)';
                if (!active) return null;
                return direct.get(link) === 'out' ? '#38d9ff' : direct.has(link) ? '#ffb454' : sparse() ? '#91adc7' : 'rgba(151,177,201,0.29)';
            },
            node:function (n) {
                if (overview && n.parentRepo === overview.id) return n.color;
                if (!active) return null;
                if (n === active) return '#fff5cc';
                // Focus filters edges, not the landmarks the walker moves between.
                if (n.parentRepo === active.parentRepo) return n.color;
                if (n.id === active.parentRepo) return 'rgba(151,177,201,0.46)';
                return 'rgba(120,130,160,0.075)';
            },
            width:function (link) {
                if (isolated(link)) return 0;
                if (direct.has(link)) return direct.size > 25 ? 0.35 : 0.8;
                if (active || overviewEdge(link)) return sparse() ? 0.34 : 0;
                return null;
            },
            particles:function (link) { return isolated(link) || overviewEdge(link) ? 0 : active ? (direct.has(link) ? 1 : 0) : null; }
        };
    }
    global.CBFocus = {create:create, modeFor:modeFor};
})(window);
