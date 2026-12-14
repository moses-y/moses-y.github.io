// Set only after the Worker is provisioned. No cookies, storage or retry queue.
(function () {
    const endpoint = 'https://analytics.apisai.solutions';
    if (!endpoint || location.origin !== 'https://moses-y.github.io' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
    const [root, file] = location.pathname.slice(1).split('/');
    const section = ({'':'home','index.html':'home','code-brain.html':'graph','projects.html':'projects',
        'case-studies.html':'case-studies','report.html':'report'})[root] || root;
    const article = file && file !== 'index.html' ? decodeURIComponent(file.replace(/\.html$/, '')) : '';
    const sent = new Set();
    function count(action, subject = article) {
        const body = [section, action, subject].join('|');
        if (sent.has(body) || sent.size >= 50) return;
        sent.add(body);
        fetch(endpoint + '/event', {method:'POST', body, credentials:'omit', referrerPolicy:'no-referrer', keepalive:true}).catch(() => {});
    }
    window.estateCount = count;
    count('load');
    let first;
    function activity(e) {
        if (!e.isTrusted || document.hidden) return;
        first ??= performance.now();
        if (performance.now() - first >= 15000) count('engaged');
    }
    for (const name of ['pointerdown','keydown','wheel']) document.addEventListener(name, activity, {passive:true,capture:true});
    document.addEventListener('click', e => {
        if (!e.isTrusted) return;
        if (e.target.closest('.filter-chip')) count('filter');
        const link = e.target.closest('a[href]');
        if (!link) return;
        if (link.hostname === 'github.com') count('github');
        else if (link.protocol === 'mailto:') count('contact');
        else if (link.pathname.startsWith('/Resume/')) count('resume');
        else if (link.origin === location.origin) count('navigate');
    }, true);
    document.addEventListener('input', e => {
        if (e.isTrusted && e.target.id === 'search-input' && e.target.value.trim()) count('search');
    });
    if (article) {
        const content = document.querySelector('.post-narrated,article,main');
        if (content) addEventListener('scroll', () => {
            const rect = content.getBoundingClientRect();
            if (!rect.height || rect.bottom < 0) return;
            const fraction = (innerHeight - rect.top) / rect.height;
            if (fraction >= .5) count('halfway');
            if (fraction >= .98) count('end');
        }, {passive:true});
    }
    if (section === 'report') addEventListener('scroll', () => {
        if ([...document.querySelectorAll('h2')].some(h => {
            const {top} = h.getBoundingClientRect();
            return top >= 0 && top < innerHeight;
        })) count('section');
    }, {passive:true});
})();
