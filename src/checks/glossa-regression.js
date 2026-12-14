// Compare the production algorithms against simple independent traversals on
// real checked-in module data. No fetches, generated fixtures or mutations.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {GlossaModel} = require('../../assets/js/glossa-model');
const {GlossaRoute} = require('../../assets/js/glossa-route');
const {GlossaAnalysis} = require('../../assets/js/glossa-analysis');
let graphs=0, modules=0, cyclic=0, disconnected=0;
function verify(data) {
    const links=data.links.map(({s,t})=>({source:s,target:t,relation:'imports'}));
    const graph=GlossaModel.build(data.nodes,links);
    const analysis=GlossaAnalysis.analyse(graph);
    const {stops}=GlossaRoute.tour(graph);
    assert.equal(stops.length,data.nodes.length);
    assert.deepEqual([...stops].sort(),graph.ids);
    const reverse=new Map(graph.ids.map(id=>[id,[]]));
    const level=new Map();
    analysis.layers.forEach((layer,i)=>layer.forEach(id=>level.set(id,i)));
    for(const {s,t} of data.links) {
        reverse.get(t).push(s);
        assert(graph.out.get(s).has(t) && graph.incoming.get(t).has(s));
        if(graph.scc.get(s)===graph.scc.get(t)) assert.equal(level.get(s),level.get(t));
        else assert(level.get(s)>level.get(t));
    }
    let jumps=0;
    for(const [i,id] of stops.entries()) {
        const seen=new Set(reverse.get(id));
        for(const parent of seen) for(const next of reverse.get(parent)) seen.add(next);
        assert.equal(graph.cyclic(id),seen.delete(id),id);
        assert.deepEqual(analysis.inspect(id).affected,[...seen].sort(),id);
        if(!i) continue;
        const path=GlossaRoute.path(graph,stops[i-1],id,'explore');
        if(!path) { jumps++;continue; }
        assert.equal(path[0],stops[i-1]); assert.equal(path.at(-1),id);
        for(let j=1;j<path.length;j++) {
            const a=path[j-1],b=path[j];
            assert(reverse.get(a).includes(b)||reverse.get(b).includes(a));
        }
    }
    assert.equal(jumps,graph.groups.length-1);
    graphs++;modules+=stops.length;cyclic+=analysis.cycles.length;
    if(jumps) disconnected++;
}
for(const file of fs.readdirSync('structure').filter(f=>f.endsWith('.deep.json'))) {
    const data=JSON.parse(fs.readFileSync('structure/'+file,'utf8'));
    if (!data.nodes?.length) continue;
    try {verify(data);} catch(error) {console.error('Regression in '+file);throw error;}
}
assert(graphs && cyclic && disconnected,'Missing real graph, cycle or disconnected coverage');
console.log({graphs,modules,cyclic,disconnected});
