// Render from the topology snapshot. Only user choices change the graph focus.
(function (global) {
    function render(host, repo, node, ctx) {
        var graph = repo.topology;
        if (!graph) return;
        var facts = global.GlossaAnalysis.analyse(graph), item = facts.inspect(node.id);
        var panel = document.createElement('details');
        panel.className = 'architecture';
        function add(parent,tag,text) {
            var e = document.createElement(tag); e.textContent = text; parent.appendChild(e); return e;
        }
        add(panel,'summary','Impact: ' + item.affected.length + ' · Layer ' + item.layer + ' · ' +
            (item.cycle.length ? 'Cycle: ' + item.cycle.length : 'No cycle'));
        add(panel,'p','Potential importers in this snapshot, not confirmed breakage. Connected component: ' +
            item.componentSize + ' of ' + graph.ids.length + ' modules.');
        if (typeof node.extractedCycle === 'boolean' && node.extractedCycle !== node.cycle) {
            add(panel,'p','Cycle evidence differs. Extracted: ' + (node.extractedCycle ? 'yes' : 'no') +
                '. Loaded snapshot: ' + (node.cycle ? 'yes' : 'no') + '.');
        }
        function targets(parent, ids, scores) {
            ids.forEach(function (id) {
                var n = ctx.g.nodeById[id];
                if (!n) return;
                var button = add(parent,'button',(scores ? scores.get(id) + ' · ' : '') + (n.full || n.name));
                button.type = 'button'; button.disabled = id === node.id;
                button.addEventListener('click', function () { ctx.go(n); });
            });
        }
        function group(label, ids, scores) {
            if (!ids.length) return;
            var box = add(panel,'details',''); add(box,'summary',label + ' (' + ids.length + ')');
            box.addEventListener('toggle',function () {
                if (box.open && box.childElementCount === 1) targets(box,ids,scores);
            });
        }
        group('Affected importers',item.affected);
        group('Cycle members',item.cycle);
        var top = facts.hotspots.slice(0,5);
        var scores = new Map();
        top.forEach(function (h) { scores.set(h.id,h.impact); });
        group('Top dependencies by reach',Array.from(scores.keys()),scores);
        group('Cycle groups: one representative each',facts.cycles.map(function (block) { return block[0]; }));
        var layers = add(panel,'details','');
        add(layers,'summary','Dependency layers (' + facts.layers.length + ')');
        add(layers,'p','Layer 0 has no dependencies outside its cycle group. Higher layers depend on lower ones. Select a layer to inspect it.');
        var largest = Math.max.apply(null,facts.layers.map(function (ids) { return ids.length; }));
        var rows = add(layers,'div',''), members = add(layers,'div','');
        facts.layers.forEach(function (ids,i) {
            var button = add(rows,'button','Layer ' + i + ' · ' + ids.length + (item.layer === i ? ' · current' : ''));
            button.type = 'button'; button.style.setProperty('--share',(100 * ids.length / largest) + '%');
            button.className = 'layer'; button.setAttribute('aria-pressed','false');
            button.addEventListener('click',function () {
                Array.from(rows.children).forEach(function (b) { b.setAttribute('aria-pressed',b===button?'true':'false'); });
                members.textContent = ''; targets(members,ids);
            });
        });
        host.insertBefore(panel,host.querySelector('.mc-list'));
    }
    global.CBInsights = {render:render};
})(window);
