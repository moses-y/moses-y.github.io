// Let the graph do its warm-up offscreen. On the first visible tick, capture
// the layout and interpolate only the new nodes, leaving the estate pinned.
(function (global) {
    function create(graph) {
        var pending = new Map();
        var reduced = global.matchMedia('(prefers-reduced-motion: reduce)');
        function tick() {
            if (!pending.size) return;
            var now = performance.now();
            pending.forEach(function (job, repo) {
                if (!job.targets) {
                    job.start = now;
                    job.targets = job.nodes.map(function (n) {
                        return { x:n.x - repo.x, y:n.y - repo.y, z:n.z - repo.z };
                    });
                    graph.warmupTicks(0);
                }
                var t = reduced.matches ? 1 : Math.min(1, (now - job.start) / 1050);
                var scale = t * t * (3 - 2 * t);
                job.nodes.forEach(function (n, i) {
                    var d = job.targets[i];
                    n.x = n.fx = repo.x + d.x * scale;
                    n.y = n.fy = repo.y + d.y * scale;
                    n.z = n.fz = repo.z + d.z * scale;
                    n.vx = n.vy = n.vz = 0;
                });
                if (t === 1) finish(repo);
            });
        }
        function finish(repo) {
            var job = pending.get(repo);
            if (!job) return;
            pending.delete(repo);
            job.done();
        }
        graph.onEngineTick(tick);
        return {
            start: function (repo, nodes) {
                // A deterministic spherical seed avoids the enormous first charge
                // impulse of hundreds of overlapping nodes. Keep warm-up short.
                var radius = 9 * Math.cbrt(nodes.length);
                var communities = new Set(nodes.map(function (n) { return n.community; })).size;
                nodes.forEach(function (n, i) {
                    var y = 1 - (2 * i + 1) / nodes.length;
                    var r = radius * Math.sqrt(1 - y * y), angle = i * 2.399963;
                    n.x = repo.x + r * Math.cos(angle);
                    n.y = repo.y + radius * y;
                    n.z = repo.z + r * Math.sin(angle);
                    // Bias the initial placement, never constrain the final forces.
                    if (communities > 1 && n.community != null) {
                        var longitude = 2.399963 * n.community;
                        var h = 1 - (2 * n.community + 1) / communities;
                        var spread = radius * Math.sqrt(1 - h * h);
                        n.x += spread * Math.cos(longitude);
                        n.y += h * radius;
                        n.z += spread * Math.sin(longitude);
                    }
                });
                graph.warmupTicks(12).cooldownTime(4000);
                var done, ready = new Promise(function (resolve) { done = resolve; });
                pending.set(repo, { nodes:nodes, done:done });
                return ready;
            },
            cancel: finish
        };
    }
    global.CBUnfold = {create:create};
})(window);
