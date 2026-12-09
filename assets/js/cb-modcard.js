/*
 * cb-modcard.js - the inspector's view of one module inside a grown repository.
 *
 * The generic panel gave a module the same glossary sentence every time
 * ("Fan-in (Ca) = who imports it..."), four loose chips and a neighbour walk
 * that, for a module with no imports, could only reach its repository. This
 * renders a small view of its own instead, answering in order:
 *   where is it      the repository and the module's path, the repo clickable
 *   what is it       one plain sentence read off its fan-in and fan-out
 *   how big a deal   a 2 x 2 grid: imported by, imports, instability, community
 *   what touches it  the modules that import it and that it imports, clickable
 * The route through the repository sits under it (cb-walk.js owns that).
 */
(function (global) {
    'use strict';

    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };

    // One sentence on the module's role, from the numbers the grid shows.
    function role(n) {
        var ca = n.ca || 0, ce = n.ce || 0, inst = n.inst || 0, s;
        if (!ca && !ce) s = 'Stands alone: nothing in this repository imports it and it imports nothing here. Usually a script, a test, an entry point or configuration.';
        else if (!ca) s = 'An entry point: it imports ' + plural(ce, 'module', 'modules') + ' and nothing imports it, so a change here affects only this module.';
        else if (!ce) s = 'A foundation: ' + plural(ca, 'module imports', 'modules import') + ' it and it depends on nothing here, so a change here reaches every importer.';
        else if (ca >= 5 && inst >= 0.5) s = 'A change-risk hotspot: widely imported, and itself depends on more than depends on it.';
        else if (inst < 0.35) s = 'Stable core: more modules depend on it than it depends on.';
        else if (inst > 0.65) s = 'Close to the edge: it depends on more modules than depend on it.';
        else s = 'A connector, roughly as depended on as it depends on others.';
        return s + (n.cycle ? ' It is part of an import cycle.' : '');
    }

    function create(ctx) {
        var g = ctx.g, idOf = ctx.idOf;

        function edges(node) {
            var importers = [], imports = [];
            g.links.forEach(function (l) {
                var s = idOf(l.source), t = idOf(l.target), a = g.nodeById[s], b = g.nodeById[t];
                if (!a || !b || !a.parentRepo || !b.parentRepo) return;
                if (t === node.id) importers.push(a); else if (s === node.id) imports.push(b);
            });
            var byName = function (x, y) { return (y.ca || 0) - (x.ca || 0) || (x.name < y.name ? -1 : 1); };
            return { importers: importers.sort(byName), imports: imports.sort(byName) };
        }

        function list(title, items) {
            if (!items.length) return '';
            var max = 6, shown = items.slice(0, max);
            return '<div class="mc-list"><div class="mc-h">' + esc(title) + ' <span>' + items.length + '</span></div>' +
                shown.map(function (m) {
                    return '<button type="button" data-go="' + esc(m.id) + '"><i style="background:' + esc(m.color || '#888') + '"></i>' +
                        '<span class="mc-n">' + esc(m.name) + '</span><span class="mc-p">' + esc(m.full || '') + '</span></button>';
                }).join('') +
                (items.length > max ? '<div class="mc-more">and ' + (items.length - max) + ' more</div>' : '') + '</div>';
        }

        function render(node, host) {
            var repo = g.nodeById[node.parentRepo] || {}, e = edges(node);
            var inst = Math.max(0, Math.min(1, node.inst || 0)), linked = (node.ca || 0) + (node.ce || 0) > 0;
            host.innerHTML =
                '<div class="mc-where"><button type="button" data-go="' + esc(repo.id) + '">' + esc(repo.name || 'repository') + '</button>' +
                '<span>/</span><code title="' + esc(node.full) + '">' + esc(node.full || node.name) + '</code></div>' +
                '<p class="mc-role">' + esc(role(node)) + '</p>' +
                '<div class="mc-grid">' +
                '<div><b>' + (node.ca || 0) + '</b><span>imported by</span></div>' +
                '<div><b>' + (node.ce || 0) + '</b><span>imports</span></div>' +
                '<div title="Imports divided by all connections. 0 is depended on, 1 depends on others."><b>' + (linked ? inst.toFixed(2) : '–') + '</b>' +
                '<span class="mc-bar"><i style="width:' + (linked ? Math.round(inst * 100) : 0) + '%"></i></span><span>instability</span></div>' +
                '<div><b><i class="mc-dot" style="background:' + esc(node.color || '#888') + '"></i>' + (node.community != null ? node.community + 1 : '-') + '</b><span>community</span></div>' +
                '</div>' +
                list('Imported by', e.importers) + list('Imports', e.imports);
            host.querySelectorAll('[data-go]').forEach(function (b) {
                b.addEventListener('click', function () { var t = g.nodeById[b.getAttribute('data-go')]; if (t) ctx.go(t); });
            });
        }

        return { render: render };
    }

    global.CBModCard = { create: create, role: role };
})(window);
