// The anchors work as ordinary links without JavaScript or native dialog support.
(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return
  // Keep the instrument controls visible while the browser handles track selection.
  function addCaptionStrip(video) {
    const strip = document.createElement('p')
    strip.className = 'film-captions'
    strip.setAttribute('aria-hidden', 'true')
    const title = document.createElement('strong')
    const detail = document.createElement('span')
    strip.append(title, detail)
    video.after(strip)
    const update = () => {
      const track = Array.from(video.textTracks).find(item => item.mode === 'showing')
      const cue = track?.activeCues?.[0]
      strip.hidden = !track
      strip.lang = track?.language || ''
      const [heading, ...lines] = (cue?.text || '').split('\n')
      title.textContent = heading
      detail.textContent = lines.join('\n')
      video.classList.toggle('captioned', Boolean(cue))
    }
    for (const track of video.textTracks) track.addEventListener('cuechange', update)
    video.textTracks.addEventListener('change', update)
    update()
  }

  const dialog = document.createElement('dialog')
  dialog.className = 'film-viewer'
  dialog.innerHTML = '<div class="film-bar"><strong></strong><a target="_blank" rel="noopener">YouTube ↗</a><button type="button" autofocus>×</button></div>'
  const button = dialog.querySelector('button')
  button.onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close()
  }
  dialog.onclose = () => {
    dialog.querySelector('iframe')?.remove()
    dialog.querySelector('.film-captions')?.remove()
    const video = dialog.querySelector('video')
    if (video) {
      video.pause()
      video.removeAttribute('src')
      video.load()
      video.remove()
    }
  }
  document.body.append(dialog)
  for (const link of document.querySelectorAll('a[data-trailer]')) {
    const source = new URL(link.href)
    const id = source.pathname.slice(1)
    const start = source.searchParams.get('t')
    const template = link.dataset.player && document.getElementById(link.dataset.player)
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) continue
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
      const title = link.getAttribute('aria-label')
      dialog.setAttribute('aria-label', title)
      dialog.querySelector('strong').textContent = link.dataset.trailer
      dialog.querySelector('a').href = link.href
      button.setAttribute('aria-label', link.dataset.close)
      // For chapter links, seek in the local copy and keep the timestamped YouTube link.
      if (template && start !== null && /^(0|[1-9]\d*)$/.test(start)) {
        const video = document.importNode(template.content.querySelector('video'), true)
        video.setAttribute('aria-label', title)
        video.addEventListener('loadedmetadata', () => {
          for (const track of video.textTracks) {
            track.mode = track.language === link.dataset.captions ? 'showing' : 'disabled'
          }
        }, { once: true })
        video.src += '#t=' + start
        dialog.append(video)
        if (video.hasAttribute('data-caption-strip')) addCaptionStrip(video)
        dialog.showModal()
        video.play().catch(() => { /* Native controls remain available. */ })
        event.preventDefault()
        return
      }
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
