// The anchors work as ordinary links without JavaScript or native dialog support.
(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return
  const dialog = document.createElement('dialog')
  dialog.className = 'film-viewer'
  dialog.innerHTML = '<div class="film-bar"><strong></strong><a target="_blank" rel="noopener">YouTube ↗</a><button type="button" autofocus>×</button></div>'
  const button = dialog.querySelector('button')
  button.onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close()
  }
  dialog.onclose = () => dialog.querySelector('iframe')?.remove()
  document.body.append(dialog)
  for (const link of document.querySelectorAll('a[data-trailer]')) {
    const source = new URL(link.href)
    const id = source.pathname.slice(1)
    const start = source.searchParams.get('t')
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) continue
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
      const title = link.getAttribute('aria-label')
      dialog.setAttribute('aria-label', title)
      dialog.querySelector('strong').textContent = link.dataset.trailer
      dialog.querySelector('a').href = link.href
      button.setAttribute('aria-label', link.dataset.close)
      const frame = document.createElement('iframe')
      frame.title = title
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      frame.allowFullscreen = true
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      const embed = new URL('https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0')
      if (start && /^[1-9]\d*$/.test(start)) embed.searchParams.set('start', start)
      if (link.dataset.captions) {
        embed.searchParams.set('cc_lang_pref', link.dataset.captions)
        embed.searchParams.set('cc_load_policy', '1')
      }
      frame.src = embed.href
      dialog.append(frame)
      dialog.showModal()
      event.preventDefault()
    })
  }
})()
