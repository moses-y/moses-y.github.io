'use strict';
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {GlossaModel} = require('../../assets/js/glossa-model');
const {GlossaAnalysis} = require('../../assets/js/glossa-analysis');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trimEnd();
function glossaSources(revision) {
    if(!revision) return {read:file=>fs.readFileSync(file,'utf8'),files:fs.readdirSync('assets/js')};
    if(!/^[a-f0-9]{40}$/.test(revision)) throw Error('Expected full Git commit SHA');
    return {read:file=>git('show',revision+':'+file),
        files:git('ls-tree','--name-only',revision+':assets/js').split('\n')};
}
function glossaSnapshot(deps,stats,errors) {
    const nodes=[...stats.keys()].sort().map(id=>({id,...stats.get(id),imports:[...deps.get(id)].sort()}));
    const links=nodes.flatMap(n=>n.imports.filter(id=>stats.has(id)).map(target=>({source:n.id,target,relation:'imports'})));
    const model=GlossaModel.build(nodes,links);
    const facts=GlossaAnalysis.analyse(model);
    for(const n of nodes) {
        n.impact=facts.inspect(n.id).affected;
        n.importers=model.neighbours(n.id,'impact');
    }
    const totals={modules:nodes.length,edges:links.length,cycles:facts.cycles.length,
        lines:nodes.reduce((s,n)=>s+n.lines,0),maxLines:Math.max(0,...nodes.map(n=>n.lines)),
        branches:nodes.reduce((s,n)=>s+n.branches,0),maxFanOut:Math.max(0,...nodes.map(n=>n.imports.length)),
        maxImpact:Math.max(0,...nodes.map(n=>n.impact.length)),violations:errors};
    return {schema:1,totals,nodes,cycles:facts.cycles};
}
function glossaMetrics(source) {
    const text=source.trimEnd();
    return {hash:createHash('sha256').update(text).digest('hex'),lines:text.split('\n').length,branches:0};
}
module.exports={glossaSources,glossaSnapshot,glossaMetrics};
