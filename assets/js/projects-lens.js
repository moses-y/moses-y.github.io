/*
 * projects-lens.js - two lenses over the same repositories on projects.html.
 *
 * Briefings and the audit index listed the same estate twice, on two pages,
 * with two nav-less front doors. They are one page now: Briefings is the feed
 * site.js already renders, Code Audits is the ranked audit index that used to
 * be report.html. Neither loses anything; this only decides which is shown.
 *
 * ?view=audits opens the audit lens directly, so old report.html links (which
 * now redirect here) and the Code Graph's "All audits" land on it. The search
 * box filters whichever lens is showing.
 */
(function () {
    'use strict';
    var R = window.ReportRender;
    var host = document.getElementById('audits-view');
    var tabs = document.querySelectorAll('.lens-tab');
    if (!R || !host || !tabs.length) return;

    // Feed-only controls: they sort and filter briefings, not audits.
    var FEED = ['featured-section', 'projects-container', 'pagination'];
    var FEED_CTL = ['.filter-chips', '.view-toggle', '.sort-dropdown', '.lens-alt'];
    var loaded = false;

    function show(view) {
        var audits = view === 'audits';
        host.hidden = !audits;
        FEED.forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.classList.toggle('lens-hidden', audits);
        });
        FEED_CTL.forEach(function (sel) {
            var el = document.querySelector(sel);
            if (el) el.classList.toggle('lens-hidden', audits);
        });
        [].forEach.call(tabs, function (t) {
            t.setAttribute('aria-selected', String(t.dataset.view === view));
        });
        var q = new URLSearchParams(location.search);
        if (audits) q.set('view', 'audits'); else q.delete('view');
        history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
        if (audits && !loaded) {
            loaded = true;
            host.innerHTML = '<p class="note">Loading audits&hellip;</p>';
            fetch('structure/reports.json').then(function (r) { return r.ok ? r.json() : []; })
                .catch(function () { return []; })
                .then(function (reports) { host.innerHTML = R.index(reports); filter(); });
        }
        filter();
    }

    var input = document.getElementById('search-input');
    function filter() {
        if (host.hidden || !input) return;
        var q = input.value.trim().toLowerCase();
        host.querySelectorAll('.rcard').forEach(function (c) {
            c.hidden = !!q && c.textContent.toLowerCase().indexOf(q) === -1;
        });
    }
    if (input) input.addEventListener('input', filter);

    [].forEach.call(tabs, function (t) {
        t.addEventListener('click', function () { show(t.dataset.view); });
    });
    show(new URLSearchParams(location.search).get('view') === 'audits' ? 'audits' : 'briefings');
})();
