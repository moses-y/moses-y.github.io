'use strict';
const {isBuiltin} = require('node:module');
const manifest = require('../../package.json');
const core = file => file.startsWith('assets/js/glossa-');
const cli = 'src/tools/glossa.js';
function enforce(dependencies,fail) {
    for(const [file,targets] of dependencies) for(const target of targets) {
        if ((core(file)||file===cli) && !core(target)) fail(`${file}: cannot depend on adapter ${target}`);
        if (file!==cli && target===cli) fail(`${file}: browser cannot import CLI`);
        if (file.endsWith('/glossa-model.js')) fail(`${file}: model must be a leaf, found ${target}`);
    }
}
function external(file,name,fail) {
    if (typeof name!=='string') return fail(file+': dynamic module specifier');
    if (file!==cli) return fail(file+': external dependency in browser code: '+name);
    if (isBuiltin(name)) return;
    const pkg=name.split('/').slice(0,name.startsWith('@')?2:1).join('/');
    if (!Object.hasOwn(manifest.dependencies,pkg)) fail(file+': undeclared dependency '+pkg);
}
function rules(file) {
    if (!core(file)) return {};
    // The only browser reference is the export bridge at the end of each IIFE.
    return {
        'no-undef':'error',
        'no-restricted-syntax':['error',{
            selector:'Identifier[name="window"]:not(ConditionalExpression > Identifier.alternate)',
            message:'Keep browser APIs outside Glossa core'
        },{
            selector:'MemberExpression[object.name="root"]:not(AssignmentExpression > MemberExpression.left)',
            message:'Only write the exported API through root'
        }]
    };
}
module.exports={core,enforce,external,rules};
