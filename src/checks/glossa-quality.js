// Static contracts for Glossa's classic scripts (not an ES module bundle).
'use strict';
const boundaries = require('./glossa-boundaries');
const {glossaSources,glossaSnapshot,glossaMetrics} = require('./glossa-snapshot');
const stats=new Map();
const input=glossaSources(process.argv[2]==='--snapshot'?process.argv[3]:null);
const { Linter } = require('eslint');
const linter = new Linter();
const path = require('node:path');
const html = input.read('code-brain.html');
const scripts = new Set([...html.matchAll(/<script\s+src="assets\/js\/([^"?]+)/g)].map(m=>m[1]));
const files = input.files.filter(f=>/^(cb-|glossa-|graph-|kg-|code-brain).*\.js$/.test(f));
const providers = new Map(), uses = [], bodies = new Map(), dependencies = new Map();
let errors=0;
function fail(message) { errors++; console.error(message); }
function owner(node) {
    if (node.type==='Identifier') return node.name==='dom'?'CBDom':node.name;
    if (node.type==='MemberExpression' && ['global','window','root'].includes(node.object.name)) return node.property.name;
}
function inspect(file) {
    const source=input.read(file);
    const metric=glossaMetrics(source);stats.set(file,metric);
    if (source.trimEnd().split('\n').length>450) fail(file+': over 450 lines');
    const deps=new Set(); dependencies.set(file,deps);
    const rule={create(context){
        function record(fn) {
            if (fn.body.type!=='BlockStatement') return;
            const tokens=context.sourceCode.getTokens(fn.body);
            if (tokens.length<45) return;
            const key=JSON.stringify(tokens.map(t=>t.value));
            const at=file+':'+fn.loc.start.line;
            if (bodies.has(key)) fail(at+' duplicates '+bodies.get(key));
            bodies.set(key,at);
        }
        return {
            'IfStatement, ForStatement, ForOfStatement, ForInStatement, WhileStatement, DoWhileStatement, ConditionalExpression, LogicalExpression, SwitchCase'() { metric.branches++; },
            ImportExpression(node) {
                if (file==='assets/js/cb-layout.js' && node.source.value==='https://cdn.jsdelivr.net/npm/three@0.168.0/build/three.module.min.js') return;
                fail(file+': dynamic imports are not indexed');
            },
            CallExpression(node) {
                if(node.callee.name!=='require') return;
                const name=node.arguments[0]?.value;
                if(typeof name!=='string'||!name.startsWith('.')) return boundaries.external(file,name,fail);
                const target=path.posix.join(path.posix.dirname(file),name);
                deps.add(target.endsWith('.js')?target:target+'.js');
            },
            FunctionDeclaration:record,FunctionExpression:record,ArrowFunctionExpression:record,
            AssignmentExpression({left,right}) {
                if (left.type!=='MemberExpression'||!['window','global','root'].includes(left.object.name)) return;
                const name=left.property.name;
                if (name==='__codeBrain') return; // external browser regression driver
                if (providers.has(name)) fail(file+': duplicate provider '+name);
                const fields=right.type==='ObjectExpression'?right.properties.map(p=>p.key.name):[];
                providers.set(name,{file,unused:new Set(fields)});
            },
            Identifier(node) {
                if (node.parent.type==='MemberExpression' && node.parent.property===node) return;
                if (/^(CB[A-Z]|Glossa|GraphShell|GraphGrade|KGTraverse)/.test(node.name)) uses.push([file,node.name]);
            },
            MemberExpression(node) {
                if (node.parent.type==='AssignmentExpression' && node.parent.left===node) return;
                if (['window','global','root'].includes(node.object.name)) uses.push([file,node.property.name]);
                uses.push([file,owner(node.object),node.property.name]);
            }
        };
    }};
    const messages=linter.verify(source,{
        languageOptions:{globals:boundaries.core(file)?{window:'readonly',module:'readonly'}:{},sourceType:file.startsWith('src/')?'commonjs':'script'},
        plugins:{graph:{rules:{contracts:rule}}},
        rules:{...boundaries.rules(file),'graph/contracts':'error','no-unused-vars':['error',{args:'all',argsIgnorePattern:'^_'}],
            'no-unreachable':'error','no-dupe-keys':'error','no-dupe-args':'error','no-redeclare':'error'}
    });
    for(const m of messages) fail(file+':'+m.line+' '+m.message);
}
for(const f of files) {
    if (!scripts.has(f)) fail('Orphan: '+f+' missing from code-brain.html');
    inspect('assets/js/'+f);
}
inspect('src/tools/glossa.js');
for(const [file,name,field] of uses) {
    const provider=providers.get(name);
    if (!provider || provider.file===file) continue;
    dependencies.get(file).add(provider.file);
    if (field) provider.unused.delete(field);
}
for(const [name,p] of providers) for(const key of p.unused) fail(p.file+': unused export '+name+'.'+key);
boundaries.enforce(dependencies,fail);
const visited=new Set();
function walk(file,path=[]) {
    if (path.includes(file)) return fail('Cycle: '+[...path,file].join(' -> '));
    if (visited.has(file)) return;
    visited.add(file);
    if(!dependencies.has(file)) return fail('Untracked dependency: '+file);
    for(const dep of dependencies.get(file)) walk(dep,[...path,file]);
}
walk('assets/js/code-brain.js');
walk('src/tools/glossa.js');
for(const f of files) if(!visited.has('assets/js/'+f)) fail('Unreachable browser module: '+f);
if(process.argv[2]==='--snapshot') console.log(JSON.stringify(glossaSnapshot(dependencies,stats,errors),null,2));
else if(errors) process.exitCode=1;
else console.log('Glossa static checks passed: '+files.length+' browser scripts and CLI');
