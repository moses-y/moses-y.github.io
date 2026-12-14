// Count distinct stops, not visits to the final card. State dies on navigation.
(function () {
    const tours = new Map();
    window.estateStop = function (repo, node, length) {
        if (!window.estateCount || !length) return;
        if (!tours.has(repo)) {
            tours.set(repo, new Set());
            window.estateCount('tour-start', repo);
        }
        const seen = tours.get(repo);
        seen.add(node);
        if (seen.size === length) window.estateCount('tour-complete', repo);
    };
})();
