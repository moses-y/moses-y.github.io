#!/usr/bin/env node
// Offline JSON queries against the same published graph used by the inspector.
'use strict';
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {GlossaModel} = require('../../assets/js/glossa-model');
const {GlossaAnalysis} = require('../../assets/js/glossa-analysis');
const {GlossaRoute} = require('../../assets/js/glossa-route');
function query([repo,command='summary',from,to,mode='explore']) {
    if (!/^\d+$/.test(repo)) throw Error('Expected numeric repository ID');
    const data=JSON.parse(readFileSync(join(__dirname,'../../structure',repo+'.deep.json'),'utf8'));
    if (!data.nodes?.length) throw Error('No extracted modules');
    const graph=GlossaModel.build(data.nodes,data.links.map(({s,t})=>({source:s,target:t,relation:'imports'})));
    const facts=GlossaAnalysis.analyse(graph);
    const result={repo, scope:data.scope, shown:graph.ids.length, components:graph.groups.length};
    if (command==='summary') return {...result,layers:facts.layers,cycles:facts.cycles,hotspots:facts.hotspots};
    if (command==='inspect') return {...result,...facts.inspect(from)};
    if (command==='path') {
        if (!graph.out.has(from)||!graph.out.has(to)) throw Error('Unknown endpoint');
        if (!['dependencies','impact','explore'].includes(mode)) throw Error('Unknown traversal mode');
        return {...result,mode,path:GlossaRoute.path(graph,from,to,mode)};
    }
    throw Error('Choose summary, inspect or path');
}
try { console.log(JSON.stringify(query(process.argv.slice(2)))); }
catch (error) { console.error(JSON.stringify({error:error.code==='ENOENT'?'No published module graph':error.message}));process.exitCode=1; }
