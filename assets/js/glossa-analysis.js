// Derived facts about the loaded subgraph only. Shared by browser and Node.
(function (root) {
    'use strict';
    const cache = new WeakMap();
    function analyse(graph) {
        if (cache.has(graph)) return cache.get(graph);
        // Tarjan emits sink components first. Each component is one DAG vertex.
        const levels = [], upstream = [], layers = [];
        graph.blocks.forEach((block,i) => {
            const inputs = new Set();
            let level = 0;
            for (const id of block) for (const target of graph.out.get(id)) {
                const j = graph.scc.get(target);
                if (i === j) continue;
                level = Math.max(level, levels[j]+1);
                inputs.add(j);
            }
            levels[i] = level;
            if (!layers[level]) layers[level] = [];
            layers[level].push(...block);
            upstream.push(inputs);
        });
        const dependents = graph.blocks.map(()=>new Set());
        for (let i=upstream.length-1; i>=0; --i) {
            for (const target of upstream[i]) {
                dependents[target].add(i);
                for (const id of dependents[i]) dependents[target].add(id);
            }
        }
        const impact = dependents.map((set,i)=>graph.blocks[i].length-1+
            [...set].reduce((count,j)=>count+graph.blocks[j].length,0));
        const ranked = graph.ids.map(id=>({id,impact:impact[graph.scc.get(id)],
            importers:graph.incoming.get(id).size,imports:graph.out.get(id).size}));
        ranked.sort((a,b)=>b.impact-a.impact || b.importers-a.importers || (a.id<b.id?-1:a.id>b.id?1:0));
        function inspect(id) {
            if (!graph.scc.has(id)) throw Error('Unknown module ID');
            const i=graph.scc.get(id);
            const affected=[...graph.blocks[i], ...[...dependents[i]].flatMap(j=>graph.blocks[j])];
            return {id,layer:levels[i],componentSize:graph.groups[graph.component.get(id)].length,
                cycle:graph.cyclic(id)?graph.blocks[i].slice():[],
                imports:graph.neighbours(id,'dependencies'),importers:graph.neighbours(id,'impact'),
                affected:affected.filter(other=>other!==id).sort()};
        }
        const result = {inspect, layers, hotspots:ranked.filter(r=>r.impact>0),
            cycles:graph.blocks.filter(block=>graph.cyclic(block[0]))};
        cache.set(graph,result);
        return result;
    }
    root.GlossaAnalysis = {analyse};
})(typeof module === 'object' ? module.exports : window);
