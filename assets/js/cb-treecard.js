/*
 * cb-treecard.js - the inspector's view of a folder or a file in a grown repo.
 *
 * Repositories without an import graph grow their file tree instead of
 * modules, and the generic panel gave those nodes one line ("TypeScript
 * source file.", "Folder within the repository.") and a neighbour walk that
 * could only reach the parent. This is their counterpart to cb-modcard.js,
 * in the same visual language, answering:
 *   where is it      repository / path, each folder on the path clickable
 *   what is it       one sentence: what the folder holds, or what the file is
 *   how big          a 2 x 2 grid of counts and sizes
 *   what is in it    a folder's languages as one bar, then its contents;
 *                    a file's neighbours in the same folder
 * Everything is read from the grown tree itself: the containment edges and
 * the language and size each file carries from structure/<id>.json.
 */
(function (global) {
    'use strict';

    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var plural = function (n, one, many) { return n.toLocaleString('en-US') + ' ' + (n === 1 ? one : many); };
    function bytes(n) {
        if (!n) return '-';
        return n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
    }
    var LANG_COLORS = ['#C8814A', '#7FA6B8', '#9BB872', '#B98BC9', '#D9A441'];

    // What a file is, from its name alone: stated as a guess, because it is one.
    // Word lists, not patterns, so each rule reads as what it matches.
    var DOC_EXT = ['md', 'rst', 'txt', 'adoc'], DOC_NAME = ['readme', 'changelog', 'contributing', 'license', 'licence', 'notice'];
    var BUILD = ['dockerfile', 'makefile', 'package.json', 'pyproject.toml', 'setup.py', 'cargo.toml', 'go.mod', 'requirements.txt'];
    var CONF_EXT = ['json', 'yml', 'yaml', 'toml', 'ini', 'cfg', 'conf', 'env', 'lock'];
    var ENTRY = ['main', 'index', 'app', 'server', 'cli', '__main__', '__init__'];
    var MEDIA = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'ico', 'webp', 'mp4', 'wav', 'mp3'];
    function fileRole(n) {
        var name = (n.name || '').toLowerCase(), parts = name.split('.'), ext = parts.length > 1 ? parts.pop() : '', stem = parts.join('.');
        var words = stem.split(/[._-]/);
        var has = function (list, v) { return list.indexOf(v) >= 0; };
        if (has(words, 'test') || has(words, 'tests') || has(words, 'spec')) return 'A test file, by its name.';
        if (has(BUILD, name)) return 'Build or dependency configuration.';
        if (has(DOC_EXT, ext) || DOC_NAME.some(function (d) { return name.indexOf(d) === 0; })) return 'Documentation.';
        if (has(CONF_EXT, ext) || name.indexOf('config') >= 0 || name.indexOf('settings') >= 0) return 'Configuration.';
        if (has(ENTRY, stem)) return 'Likely an entry point, by its name' + (n.lang ? ', in ' + n.lang : '') + '.';
        if (has(MEDIA, ext)) return 'An asset: image or media.';
        return n.lang ? n.lang + ' source.' : 'A project file.';
    }

    function create(ctx) {
        var g = ctx.g, idOf = ctx.idOf;

        function children(node) {
            var out = [];
            g.links.forEach(function (l) {
                if (idOf(l.source) !== node.id) return;
                var c = g.nodeById[idOf(l.target)];
                if (c && c.parentRepo === node.parentRepo) out.push(c);
            });
            return out.sort(function (a, b) {
                return (a.kind === 'dir' ? 0 : 1) - (b.kind === 'dir' ? 0 : 1) || (b.size || 0) - (a.size || 0) || (a.name < b.name ? -1 : 1);
            });
        }
        function parentOf(node) {
            var p = null;
            g.links.forEach(function (l) {
                if (!p && idOf(l.target) === node.id) { var s = g.nodeById[idOf(l.source)]; if (s && s.parentRepo === node.parentRepo) p = s; }
            });
            return p;
        }
        function totals(node) {
            var t = { files: 0, dirs: 0, size: 0, langs: {} }, stack = children(node);
            while (stack.length) {
                var c = stack.pop();
                if (c.kind === 'dir') { t.dirs++; stack.push.apply(stack, children(c)); continue; }
                t.files++; t.size += c.size || 0;
                var L = c.lang || 'Other'; t.langs[L] = (t.langs[L] || 0) + 1;
            }
            return t;
        }

        // repository / a / b / c, every folder a way back up.
        function where(node, repo) {
            var chain = [], p = parentOf(node);
            while (p) { chain.unshift(p); p = parentOf(p); }
            return '<div class="mc-where tc-where"><button type="button" data-go="' + esc(repo.id) + '">' + esc(repo.name || 'repository') + '</button>' +
                chain.map(function (d) { return '<span>/</span><button type="button" class="tc-crumb" data-go="' + esc(d.id) + '">' + esc(d.name) + '</button>'; }).join('') +
                '<span>/</span><code>' + esc(node.name) + '</code></div>';
        }

        function list(title, items, count) {
            if (!items.length) return '';
            var max = 8;
            return '<div class="mc-list"><div class="mc-h">' + esc(title) + ' <span>' + (count || items.length) + '</span></div>' +
                items.slice(0, max).map(function (m) {
                    var tag = m.kind === 'dir' ? 'folder' : bytes(m.size);
                    return '<button type="button" data-go="' + esc(m.id) + '"><i class="' + (m.kind === 'dir' ? 'tc-dir' : '') + '" style="background:' + esc(m.color || '#888') + '"></i>' +
                        '<span class="mc-n">' + esc(m.name) + '</span><span class="mc-p">' + esc(tag) + '</span></button>';
                }).join('') + (items.length > max ? '<div class="mc-more">and ' + (items.length - max) + ' more</div>' : '') + '</div>';
        }

        function langBar(langs, files) {
            var rows = Object.keys(langs).map(function (k) { return [k, langs[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
            if (!rows.length) return '';
            var top = rows.slice(0, 4), rest = rows.slice(4).reduce(function (s, r) { return s + r[1]; }, 0);
            if (rest) top.push(['Other', rest]);
            return '<div class="tc-langs"><div class="tc-bar">' + top.map(function (r, i) {
                return '<i style="width:' + (r[1] / files * 100) + '%;background:' + LANG_COLORS[i % LANG_COLORS.length] + '"></i>';
            }).join('') + '</div><div class="tc-key">' + top.map(function (r, i) {
                return '<span><i style="background:' + LANG_COLORS[i % LANG_COLORS.length] + '"></i>' + esc(r[0]) + ' <b>' + Math.round(r[1] / files * 100) + '%</b></span>';
            }).join('') + '</div></div>';
        }

        function render(node, host) {
            var repo = g.nodeById[node.parentRepo] || {}, html = where(node, repo);
            if (node.kind === 'dir') {
                var t = totals(node), kids = children(node), lead = Object.keys(t.langs).sort(function (a, b) { return t.langs[b] - t.langs[a]; })[0];
                html += '<p class="mc-role">' + (t.files
                    ? 'Holds ' + plural(t.files, 'file', 'files') + (t.dirs ? ' across ' + plural(t.dirs, 'subfolder', 'subfolders') : '') + (lead && lead !== 'Other' ? ', mostly ' + esc(lead) : '') + '.'
                    : 'An empty folder in the grown tree.') + '</p>' +
                    '<div class="mc-grid">' +
                    '<div><b>' + t.files.toLocaleString('en-US') + '</b><span>files</span></div>' +
                    '<div><b>' + t.dirs.toLocaleString('en-US') + '</b><span>subfolders</span></div>' +
                    '<div><b>' + bytes(t.size) + '</b><span>total size</span></div>' +
                    '<div><b>' + Object.keys(t.langs).length + '</b><span>languages</span></div>' +
                    '</div>' + langBar(t.langs, t.files) + list('Contents', kids);
            } else {
                var parent = parentOf(node), sibs = parent ? children(parent) : [], files = sibs.filter(function (x) { return x.kind !== 'dir'; });
                var rank = files.slice().sort(function (a, b) { return (b.size || 0) - (a.size || 0); }).indexOf(node) + 1;
                html += '<p class="mc-role">' + esc(fileRole(node)) + '</p>' +
                    '<div class="mc-grid">' +
                    '<div><b>' + esc(node.lang || '-') + '</b><span>language</span></div>' +
                    '<div><b>' + bytes(node.size) + '</b><span>size</span></div>' +
                    '<div><b>' + (rank ? rank + ' of ' + files.length : '-') + '</b><span>by size in its folder</span></div>' +
                    '<div><b>' + esc((node.name.split('.').length > 1 ? '.' + node.name.split('.').pop() : '-')) + '</b><span>extension</span></div>' +
                    '</div>' + list('Also in ' + (parent ? parent.name : 'the repository root'), sibs.filter(function (x) { return x !== node; }));
            }
            host.innerHTML = html;
            host.querySelectorAll('[data-go]').forEach(function (b) {
                b.addEventListener('click', function () { var to = g.nodeById[b.getAttribute('data-go')]; if (to) ctx.go(to); });
            });
        }

        return { render: render };
    }

    global.CBTreeCard = { create: create, fileRole: fileRole };
})(window);
