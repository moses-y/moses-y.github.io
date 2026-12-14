// Keep the links usable without JS. Contact Cal.com only on request.
(function () {
    const dialog = document.getElementById('booking');
    if (!dialog?.showModal) return;
    const frame = dialog.querySelector('iframe');
    for (const link of document.querySelectorAll('a[href="https://cal.com/moses-yebei"]')) {
        if (dialog.contains(link)) continue;
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            dialog.showModal();
            event.preventDefault();
            frame.src = link.href + '/embed';
        });
    }
    dialog.addEventListener('close', () => frame.removeAttribute('src'));
})();
