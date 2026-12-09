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
 * On a narrow stage, where the panel covers most of it, no offset is applied.
 */
(function (global) {
    'use strict';

    function create(Graph, info) {
        var current = 0, target = 0, raf = 0;

        function wanted() {
            if (!info.classList.contains('open') || info.classList.contains('collapsed')) return 0;
            var w = Graph.width(), cover = info.offsetWidth + 18;
            if (cover > w * 0.5) return 0;      // narrow stage: the panel is a sheet, not a column
            return Math.round(cover / 2);
        }

        function apply(x) {
            var cam = Graph.camera(), w = Graph.width(), h = Graph.height();
            if (!cam || !w || !h) return;
            if (Math.abs(x) < 0.5) { if (cam.view && cam.view.enabled) cam.clearViewOffset(); }
            else cam.setViewOffset(w, h, x, 0, w, h);
            cam.updateProjectionMatrix();
        }

        function tick() {
            current += (target - current) * 0.18;
            if (Math.abs(target - current) < 0.5) current = target;
            apply(current);
            raf = current === target ? 0 : requestAnimationFrame(tick);
        }

        function update() {
            target = wanted();
            if (!raf) raf = requestAnimationFrame(tick);
        }

        new MutationObserver(update).observe(info, { attributes: true, attributeFilter: ['class'] });
        // The library resets the projection when the canvas is resized, which
        // drops the offset; re-apply it after the resize has been handled.
        if (global.ResizeObserver) new ResizeObserver(function () { setTimeout(function () { apply(current); update(); }, 0); }).observe(Graph.renderer().domElement.parentNode);
        update();
        return { update: update };
    }

    global.CBView = { create: create };
})(window);
