/*
 * cb-view.js - keep the 3D space centred on the part of the stage you can see.
 *
 * The inspector sits over the right of the canvas. The camera centred the
 * scene on the whole canvas, so whatever you flew to, orbited or zoomed onto
 * landed half behind the panel, and the graph there could not be grabbed.
 * Moving content out from under the panel one case at a time (fly-to here,
 * fit there) would leave every other camera move still aimed at the hidden
 * middle.
 *
 * Instead this shifts the camera's optical centre: a view offset on the
 * projection, the same mechanism three.js uses for multi-monitor rigs. The
 * scene is rendered as if the canvas ended at the inspector's left edge, so
 * every move - fly-to, orbit, zoom, fit, the idle spin - centres on the
 * visible area without being told. Clicks still land, because picking uses
 * the same projection matrix.
 *
 * The offset follows the inspector: it eases in when the panel opens, out
 * when it closes or collapses to its header, and is recomputed on resize.
 *
 * On a phone the panel is a bottom sheet (code-brain.css), so the offset is
 * vertical instead: the scene centres in the strip above the sheet. The
 * sheet's height is also published as --sheet-h on the stage, so the pad can
 * sit just above it rather than under it.
 */
(function (global) {
    'use strict';

    function create(Graph, info) {
        var stage = info.parentNode;
        var cur = { x: 0, y: 0 }, target = { x: 0, y: 0 }, raf = 0;

        // A sheet when the panel spans most of the stage's width.
        function isSheet() { return info.offsetWidth > Graph.width() * 0.6; }

        function wanted() {
            var open = info.classList.contains('open');
            var sheetH = open && isSheet() ? info.offsetHeight : 0;
            stage.style.setProperty('--sheet-h', sheetH + 'px');
            if (!open || info.classList.contains('collapsed')) return { x: 0, y: 0 };
            if (sheetH) return { x: 0, y: Math.round(sheetH / 2) };
            var cover = info.offsetWidth + 18;
            if (cover > Graph.width() * 0.5) return { x: 0, y: 0 };
            return { x: Math.round(cover / 2), y: 0 };
        }

        function apply(o) {
            var cam = Graph.camera(), w = Graph.width(), h = Graph.height();
            if (!cam || !w || !h) return;
            if (Math.abs(o.x) < 0.5 && Math.abs(o.y) < 0.5) { if (cam.view && cam.view.enabled) cam.clearViewOffset(); }
            else cam.setViewOffset(w, h, o.x, o.y, w, h);
            cam.updateProjectionMatrix();
        }

        function tick() {
            cur.x += (target.x - cur.x) * 0.18; cur.y += (target.y - cur.y) * 0.18;
            var done = Math.abs(target.x - cur.x) < 0.5 && Math.abs(target.y - cur.y) < 0.5;
            if (done) cur = { x: target.x, y: target.y };
            apply(cur);
            raf = done ? 0 : requestAnimationFrame(tick);
        }

        function update() {
            target = wanted();
            if (!raf) raf = requestAnimationFrame(tick);
        }

        new MutationObserver(update).observe(info, { attributes: true, attributeFilter: ['class'] });
        // The library resets the projection when the canvas is resized, which
        // drops the offset; re-apply it after the resize has been handled.
        if (global.ResizeObserver) new ResizeObserver(function () { setTimeout(function () { apply(cur); update(); }, 0); }).observe(Graph.renderer().domElement.parentNode);
        // The sheet's height changes with its content, not only its class.
        if (global.ResizeObserver) new ResizeObserver(update).observe(info);
        update();
        return { update: update };
    }

    global.CBView = { create: create };
})(window);
