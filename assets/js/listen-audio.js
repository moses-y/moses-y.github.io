/*
 * listen-audio.js - the Listen button on insights articles.
 *
 * Plays the narration src/tools/narrate.py made with NVIDIA Magpie TTS
 * (audio/insights/<slug>.mp3), highlighting the block being read from the
 * start times in the matching .json. An article without narration yet falls
 * back to the browser's own voices, and says so plainly when it has none.
 *
 * Blocks are the h2, h3, p and li inside .post-narrated that are not nested
 * in another block: the same rule narrate.py uses, so index i here is block i
 * in the audio. Change both together.
 */
(function () {
    'use strict';

    var bar = document.getElementById('listen-bar');
    var root = document.querySelector('.post-narrated');
    if (!bar || !root) return;
    var btn = document.getElementById('listen-btn');
    var stopBtn = document.getElementById('listen-stop');
    var label = document.getElementById('listen-label');
    var icon = btn.querySelector('.listen-icon');
    var progress = document.getElementById('listen-progress');

    var SEL = 'h2, h3, p, li';
    var blocks = [].slice.call(root.querySelectorAll(SEL)).filter(function (el) {
        var up = el.parentElement.closest(SEL);
        return !(up && root.contains(up)) && el.textContent.trim();
    });
    if (!blocks.length) return;

    var current = -1;
    function mark(i) {
        if (i === current) return;
        if (blocks[current]) blocks[current].classList.remove('speaking');
        current = i;
        if (blocks[i]) blocks[i].classList.add('speaking');
    }
    function setState(state) {
        label.textContent = state === 'playing' ? 'Pause' : state === 'paused' ? 'Resume' : 'Listen';
        icon.innerHTML = state === 'playing' ? '&#10073;&#10073;' : '&#9654;';
        stopBtn.hidden = state === 'idle';
        if (state === 'idle') { mark(-1); progress.textContent = ''; }
    }
    function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

    // Narrated: one MP3 and its block start times.
    function useAudio(meta) {
        var audio = new Audio(bar.getAttribute('data-audio') + '.mp3');
        audio.preload = 'none';
        var starts = meta.starts || [];
        bar.hidden = false;
        progress.textContent = clock(meta.duration || 0) + ' · natural voice';
        btn.addEventListener('click', function () {
            if (audio.paused) audio.play().catch(function () { progress.textContent = 'Could not play the audio.'; });
            else audio.pause();
        });
        stopBtn.addEventListener('click', function () { audio.pause(); audio.currentTime = 0; setState('idle'); progress.textContent = clock(meta.duration || 0) + ' · natural voice'; });
        audio.addEventListener('playing', function () { window.estateCount?.('play'); });
        audio.addEventListener('play', function () { setState('playing'); });
        audio.addEventListener('pause', function () { if (audio.currentTime > 0 && !audio.ended) setState('paused'); });
        audio.addEventListener('ended', function () { window.estateCount?.('finished'); setState('idle'); progress.textContent = clock(meta.duration || 0) + ' · natural voice'; });
        audio.addEventListener('timeupdate', function () {
            var t = audio.currentTime, i = 0;
            while (i + 1 < starts.length && starts[i + 1] <= t) i++;
            if (starts.length === blocks.length) mark(i);
            progress.textContent = clock(t) + ' / ' + clock(meta.duration || audio.duration || 0);
        });
    }

    // Not narrated yet: the browser's voices, one block at a time.
    function useBrowser() {
        if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') return;
        bar.hidden = false;
        var synth = window.speechSynthesis, idx = 0, playing = false, heard = false;
        function stop() { playing = false; synth.cancel(); idx = 0; setState('idle'); }
        function none() {
            progress.textContent = synth.getVoices().length ? 'Your browser did not start speaking.'
                : 'No speech voices in this browser' + (/Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent) ? ' (on Linux, install speech-dispatcher).' : '.');
        }
        function speak(i) {
            if (i >= blocks.length) { window.estateCount?.('finished'); stop(); return; }
            idx = i; mark(i);
            progress.textContent = (i + 1) + ' / ' + blocks.length;
            var u = new SpeechSynthesisUtterance(blocks[i].textContent);
            u.onstart = function () { window.estateCount?.('play'); heard = true; };
            u.onend = function () { if (playing) speak(i + 1); };
            u.onerror = function () { if (!heard) { stop(); none(); } };
            synth.speak(u);
            if (!heard) setTimeout(function () { if (playing && !heard && !synth.speaking) { stop(); none(); } }, 2500);
        }
        btn.addEventListener('click', function () {
            if (!playing) { playing = true; setState('playing'); if (synth.paused) synth.resume(); else speak(idx); }
            else { playing = false; synth.pause(); setState('paused'); }
        });
        stopBtn.addEventListener('click', stop);
        window.addEventListener('beforeunload', function () { synth.cancel(); });
    }

    fetch(bar.getAttribute('data-audio') + '.json')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (meta) { if (meta && meta.starts) useAudio(meta); else useBrowser(); })
        .catch(useBrowser);
})();
