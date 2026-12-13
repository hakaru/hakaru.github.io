(() => {
    const section = document.getElementById('videos');
    const player = section.querySelector('video');
    const captions = player.querySelector('track');
    const films = section.querySelectorAll('.film-list a');

    for (const film of films) {
        film.addEventListener('click', event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (!film.hasAttribute('aria-current')) {
                for (const link of films) link.removeAttribute('aria-current');
                film.setAttribute('aria-current', 'true');
                player.poster = film.href.replace(/\.mp4$/, '.jpg');
                captions.src = film.href.replace(/\.mp4$/, '.vtt');
                player.src = film.href;
                player.setAttribute('aria-label', film.textContent.trim());
            }
            // Keep native controls available if playback is blocked.
            player.play().catch(() => player.focus());
        });
    }
})();
