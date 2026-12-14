// Repository snapshot. IDs, not renderer object identities, are the graph keys.
(function (root) {
    'use strict';
    function build(nodes, links) {
        const ids = nodes.map(n => n.id).sort();
        const out = new Map(ids.map(id => [id, new Set()]));
        const incoming = new Map(ids.map(id => [id, new Set()]));
        if (out.size !== nodes.length) throw Error('Duplicate graph node');
        for (const {source, target, relation} of links) {
            if (relation === 'membership') continue;
            if (!out.has(source) || !out.has(target)) throw Error('Unknown graph endpoint');
            out.get(source).add(target);
            incoming.get(target).add(source);
        }
        function neighbours(id, mode) {
            if (!out.has(id)) return [];
            if (mode === 'dependencies') return [...out.get(id)].sort();
            if (mode === 'impact') return [...incoming.get(id)].sort();
            return [...new Set([...out.get(id), ...incoming.get(id)])].sort();
        }
        const component = new Map(), groups = [];
        for (const id of ids) {
            if (component.has(id)) continue;
            const queue = [id];
            component.set(id, groups.length);
            for (const item of queue) for (const next of neighbours(item)) {
                if (component.has(next)) continue;
                component.set(next, groups.length);
                queue.push(next);
            }
            groups.push(queue);
        }
        // Tarjan: only a back edge to an active vertex can lower lowlink.
        const index = new Map(), low = new Map(), stack = [], active = new Set();
        const scc = new Map(), blocks = [];
        function visit(id) {
            index.set(id, index.size); low.set(id, index.get(id));
            stack.push(id); active.add(id);
            for (const next of out.get(id)) {
                if (!index.has(next)) {
                    visit(next); low.set(id, Math.min(low.get(id), low.get(next)));
                } else if (active.has(next)) low.set(id, Math.min(low.get(id), index.get(next)));
            }
            if (low.get(id) !== index.get(id)) return;
            const block = [];
            do {
                const member = stack.pop(); active.delete(member);
                scc.set(member, blocks.length); block.push(member);
            } while (block[block.length - 1] !== id);
            blocks.push(block.sort());
        }
        ids.forEach(id => { if (!index.has(id)) visit(id); });
        function cyclic(id) { return blocks[scc.get(id)].length > 1 || out.get(id).has(id); }
        return { ids, out, incoming, neighbours, component, groups, scc, blocks, cyclic };
    }
    root.GlossaModel = { build };
})(typeof module === 'object' ? module.exports : window);
