/*
 * glass-mode.js - Omarchy's three window-opacity modes, for the Code Graph.
 *
 * Opaque, Transparent and Glassy set data-glass on <html>, and a light/dark
 * button beside them sets data-theme; glass.css does the
 * rest. The choice is remembered in localStorage. The attribute is applied by
 * a one-line inline script in the head, so the page never flashes the wrong
 * mode before this file loads; this file only builds the switch.
 */
(function () {
    'use strict';
    var MODES = [
        ['opaque', 'Opaque', '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>'],
        ['transparent', 'Transparent', '<rect x="5" y="5" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>'],
        ['glassy', 'Glassy', '<g fill="currentColor">' + [6, 10, 14, 18].map(function (x) {
            return [6, 10, 14, 18].map(function (y) { return '<circle cx="' + x + '" cy="' + y + '" r="1.2"/>'; }).join('');
        }).join('') + '</g>']
    ];
    var root = document.documentElement;
    function current() { return root.getAttribute('data-glass') || 'glassy'; }

    var nav = document.querySelector('nav.cg-nav');
    if (!nav) return;
    var box = document.createElement('div');
    box.className = 'glass-switch';
    box.setAttribute('role', 'radiogroup');
    box.setAttribute('aria-label', 'Window opacity');
    MODES.forEach(function (m) {
        var b = document.createElement('button');
        b.type = 'button';
        b.dataset.mode = m[0];
        b.title = m[1] + ' windows';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-label', m[1] + ' windows');
        b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">' + m[2] + '</svg>';
        b.addEventListener('click', function () { set(m[0]); });
        box.appendChild(b);
    });
    function set(mode) {
        root.setAttribute('data-glass', mode);
        try { localStorage.setItem('glass-mode', mode); } catch (e) { /* private mode */ }
        sync();
    }
    function sync() {
        [].forEach.call(box.children, function (b) {
            b.setAttribute('aria-checked', String(b.dataset.mode === current()));
        });
    }
    sync();
    nav.insertBefore(box, nav.querySelector('.nav-cta'));

    // Light and dark, next to the opacity modes. Same 'theme' key as site.js,
    // so a choice made on any page carries over. Labels listen for the event.
    var theme = document.createElement('button');
    theme.type = 'button';
    theme.className = 'glass-theme';
    theme.setAttribute('aria-label', 'Toggle light and dark mode');
    theme.innerHTML = '<svg class="sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' +
        '<svg class="moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
    theme.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
        window.dispatchEvent(new CustomEvent('themechange', { detail: next }));
    });
    nav.insertBefore(theme, nav.querySelector('.nav-cta'));
})();
