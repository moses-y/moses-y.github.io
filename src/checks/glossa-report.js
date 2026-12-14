#!/usr/bin/env node
'use strict';
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
function resolve(ref) { return git('rev-parse','--verify','--end-of-options',ref+'^{commit}'); }
function measure(sha) {
    const checker=path.join(__dirname,'glossa-quality.js');
    const json=execFileSync(process.execPath,[checker,'--snapshot',sha],{encoding:'utf8',maxBuffer:4194304});
    return {sha,...JSON.parse(json)};
}
function compare(before,after) {
    const index=snapshot=>new Map(snapshot.nodes.map(n=>[n.id,n]));
    const a=index(before), b=index(after);
    const changed=new Set([...a.keys(),...b.keys()].filter(id=>a.get(id)?.hash!==b.get(id)?.hash));
    // Union both graphs so removing an edge cannot hide an affected caller.
    const affected=key=>[...new Set([...before.nodes,...after.nodes]
        .filter(n=>changed.has(n.id)).flatMap(n=>n[key]))].filter(id=>!changed.has(id)).sort();
    const direct=affected('importers');
    const indirect=affected('impact').filter(id=>!direct.includes(id));
    const lines=['## Glossa architecture review','',
        'Comparing '+before.sha.slice(0,10)+' to '+after.sha.slice(0,10)+'.','',
        '| Metric | Before | After | Change |','|---|---:|---:|---:|'];
    for(const [key,value] of Object.entries(after.totals)) {
        const base=before.totals[key],delta=value-base;
        lines.push(`| ${key} | ${base} | ${value} | ${delta>0?'+':''}${delta} |`);
    }
    lines.push('',`Changed modules: ${changed.size}. Other direct callers: ${direct.length}. Additional transitive callers: ${indirect.length}.`,
        '', 'Potential exposure only. Branches are syntax counts. See ADR 08 for scope.');
    return {before,after,changed:[...changed].sort(),direct,indirect,markdown:lines.join('\n')+'\n'};
}
const args=process.argv.slice(2);
if(args[0]==='--history') {
    const count=Number(args[1]||10);
    if(!Number.isInteger(count)||count<1||count>100) throw Error('Choose 1 to 100 revisions');
    const commits=git('rev-list','--first-parent','--max-count='+count,'HEAD').split('\n').reverse();
    for(const sha of commits) {
        const date=git('show','-s','--format=%cI',sha);
        console.log(JSON.stringify({sha,date,...measure(sha).totals}));
    }
} else {
    const result=compare(measure(resolve(args[0]||'HEAD^1')),measure(resolve(args[1]||'HEAD')));
    process.stdout.write(result.markdown);
    if(process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,result.markdown);
    if(process.env.RUNNER_TEMP) fs.writeFileSync(path.join(process.env.RUNNER_TEMP,'glossa-architecture.json'),JSON.stringify(result,null,2));
}
