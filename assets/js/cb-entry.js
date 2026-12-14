/* External entry points: regression driver and deep links. */
window.bindGraphEntry = function (nodes, nodeById, onNodeClick, diveInto, onReady, setView, fitAll, getFocus) {
    // Read-only handle for the run-skill's regression loop, which asserts that
    // growing a repo does not re-lay-out the estate. Exposes no setters.
    window.__codeBrain = {
        positions: function () {
            var out = {};
            nodes.forEach(function (n) {
                if (n.kind === 'repo' || n.kind === 'lang' || n.kind === 'domain') out[n.id] = [n.x, n.y, n.z];
            });
            return out;
        },
        grow: function (id) { var n = nodeById[id]; if (n && n.kind === 'repo') { onNodeClick(n); diveInto(n); return n.id; } return null; },
        // Where a grown structure sits relative to its repo, for the loop's
        // check that dives stay attached instead of flying off the plane.
        grown: function (id) {
            var r = nodeById[id]; if (!r) return null;
            var kids = nodes.filter(function (n) { return n.parentRepo === id; });
            var far = 0;
            kids.forEach(function (n) { far = Math.max(far, Math.hypot((n.x || 0) - r.x, (n.y || 0) - r.y, (n.z || 0) - r.z)); });
            return { count: kids.length, repo: [r.x, r.y, r.z].map(Math.round), farthest: Math.round(far) };
        },
        firstRepo: function () {
            var r = nodes.filter(function (n) { return n.kind === 'repo' && n.files > 40; })[0];
            return r ? r.id : null;
        }
    };

    // Deep links. Old Code Graph URLs redirect here with ?view=semantic,
    // and blog posts link ?repo=<id> to open a repository directly.
    // Deep links wait for the frozen layout: there is nothing to glide
    // to, or fly to, until it exists.
    var qs = new URLSearchParams(location.search);
    var wantRepo = qs.get('repo');
    onReady.push(function () {
        window.estateCount?.('render');
        if (qs.get('view') === 'semantic') setView('semantic', true);
        var hit = wantRepo && (nodeById['repo:' + wantRepo] || nodes.find(function (n) {
            return n.kind === 'repo' && n.name.toLowerCase() === wantRepo.toLowerCase();
        }));
        // After the library's own first-frame camera placement, which
        // would otherwise override an immediate fit.
        if (hit) setTimeout(function () { onNodeClick(hit); }, 400);
        else setTimeout(function () { if (!getFocus()) fitAll(600); }, 250);
    });

};
