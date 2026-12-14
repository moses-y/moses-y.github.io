// Inspection order and physical travel are deliberately separate.
(function (root) {
    function path(graph, start, end, mode) {
        if (!graph || !graph.out.has(start) || graph.component.get(start) !== graph.component.get(end)) return null;
        const queue = [start], previous = new Map([[start,null]]);
        for (const id of queue) {
            if (id === end) {
                const result = [];
                for (let p=end; p!==null; p=previous.get(p)) result.push(p);
                return result.reverse();
            }
            for (const next of graph.neighbours(id, mode)) {
                if (previous.has(next)) continue;
                previous.set(next,id); queue.push(next);
            }
        }
        return null;
    }
    function tour(graph) {
        const seen = new Set(), stops = [], via = Object.create(null);
        const degree = id => graph.incoming.get(id).size + graph.out.get(id).size;
        const weight = (a,b) => degree(b)-degree(a) || (a<b?-1:a>b?1:0);
        function visit(start, reason) {
            const stack = [[start,reason]];
            while (stack.length) {
                const [id,how] = stack.pop();
                if (seen.has(id)) continue;
                seen.add(id); stops.push(id); via[id]=how;
                for (const next of [...graph.out.get(id)].sort(weight).reverse()) {
                    if (!seen.has(next)) stack.push([next,'import']);
                }
            }
        }
        // Finish a weak component before jumping to another, isolated nodes last.
        const groups = graph.groups.map(group=>group.slice().sort(weight)).sort((a,b)=>weight(a[0],b[0]));
        for (const group of groups) {
            for (const id of group) if (!graph.incoming.get(id).size) visit(id,degree(id)?'entry':'alone');
            for (const id of group) if (graph.cyclic(id)) visit(id,'cycle');
        }
        return {stops,via};
    }
    root.GlossaRoute = {path,tour};
})(typeof module === 'object' ? module.exports : window);
