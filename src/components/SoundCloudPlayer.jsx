'use client'

import { useEffect, useRef, useState } from 'react'

const volumeStorageKey = 'arcana:soundcloud-volume'

function readStoredVolume() {
  try {
    const stored = window.localStorage.getItem(volumeStorageKey)
    if (stored === null) return 100

    const parsed = JSON.parse(stored)
    if (typeof parsed === 'number' && Number.isInteger(parsed) && parsed >= 0 && parsed <= 100) return parsed

    console.error(`A preferência local "${volumeStorageKey}" precisa ser um número entre 0 e 100.`)
  } catch (error) {
    console.error(`Não foi possível ler a preferência local "${volumeStorageKey}".`, error)
  }

  return 100
}

function saveVolume(value) {
  try {
    window.localStorage.setItem(volumeStorageKey, JSON.stringify(value))
  } catch (error) {
    console.error(`Não foi possível salvar a preferência local "${volumeStorageKey}".`, error)
  }
}

function loadWidgetApi() {
  if (window.SC?.Widget) return Promise.resolve(window.SC)

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://w.soundcloud.com/player/api.js'
    script.async = true
    script.addEventListener('load', () => {
      if (window.SC?.Widget) resolve(window.SC)
      else reject(new Error('SoundCloud Widget API loaded without its Widget interface'))
    }, { once: true })
    script.addEventListener('error', () => reject(new Error('SoundCloud Widget API could not be loaded')), { once: true })
    document.head.append(script)
  })
}

export default function SoundCloudPlayer() {
  const iframe = useRef(null)
  const widget = useRef(null)
  const widgetApi = useRef(null)
  const volumeRef = useRef(100)
  const [volume, setVolume] = useState(100)
  const [widgetReady, setWidgetReady] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [expanded, setExpanded] = useState(true)

  function setVolumeFromInput(event) {
    const nextVolume = Number(event.currentTarget.value)
    volumeRef.current = nextVolume
    setVolume(nextVolume)
    saveVolume(nextVolume)
    if (widgetReady) widget.current?.setVolume(nextVolume)
  }

  function togglePlayback() {
    if (!widgetReady) return
    if (isPlaying) widget.current?.pause()
    else widget.current?.play()
  }

  useEffect(() => {
    let mounted = true
    volumeRef.current = readStoredVolume()
    setVolume(volumeRef.current)

    function handleKeydown(event) {
      if (
        event.code !== 'Space'
        || event.repeat
        || event.defaultPrevented
        || event.altKey
        || event.ctrlKey
        || event.metaKey
        || event.target?.isContentEditable
        || event.target?.closest?.('input, textarea, select, button, a, iframe, [role="button"]')
      ) return

      event.preventDefault()
      if (!widget.current) return
      if (widget.current.isPaused) {
        widget.current.isPaused((paused) => {
          if (paused) widget.current?.play()
          else widget.current?.pause()
        })
      }
    }

    window.addEventListener('keydown', handleKeydown)

    loadWidgetApi()
      .then((api) => {
        if (!mounted || !iframe.current) return

        widgetApi.current = api
        widget.current = api.Widget(iframe.current)
        widget.current.bind(api.Widget.Events.READY, () => {
          setWidgetReady(true)
          widget.current?.setVolume(volumeRef.current)
          widget.current?.isPaused((paused) => setIsPlaying(!paused))
          widget.current?.bind(api.Widget.Events.PLAY, () => setIsPlaying(true))
          widget.current?.bind(api.Widget.Events.PAUSE, () => setIsPlaying(false))
        })
      })
      .catch((error) => {
        console.error('SoundCloud controls could not connect to the embedded player.', error)
      })

    return () => {
      mounted = false
      window.removeEventListener('keydown', handleKeydown)
      if (widget.current && widgetApi.current) {
        widget.current.unbind(widgetApi.current.Widget.Events.READY)
        widget.current.unbind(widgetApi.current.Widget.Events.PLAY)
        widget.current.unbind(widgetApi.current.Widget.Events.PAUSE)
      }
      widget.current = null
    }
  }, [])

  return (
    <div className={`soundcloud-popup${expanded ? '' : ' is-collapsed'}`}>
      {!expanded && (
        <button
          className="soundcloud-launcher"
          type="button"
          aria-label="Abrir player de música"
          aria-expanded={expanded}
          onClick={() => setExpanded(true)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
            <path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12" />
          </svg>
        </button>
      )}

      {expanded && (
        <section className="soundcloud-card" aria-label="Player SoundCloud">
          <header className="soundcloud-popup-header">
            <span className="sr-only">NO SIGNAL FUNK</span>
            <button type="button" aria-label="Recolher player" aria-expanded={expanded} onClick={() => setExpanded(false)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14" /></svg>
              <span>Recolher</span>
            </button>
          </header>
          <iframe
            ref={iframe}
            className="soundcloud-frame"
            title="Player do SoundCloud — playlist NO SIGNAL FUNK"
            src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/soundcloud%253Aplaylists%253A2349977730&color=%234b9fc5&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&show_artwork=false&show_playcount=false&download=false&sharing=false&buying=false&visual=false"
            width="100%"
            height="166"
            scrolling="no"
            frameBorder="0"
            allow="autoplay; encrypted-media"
          />
          <div className="soundcloud-controls">
            <div className="soundcloud-track-buttons">
              <button type="button" aria-label="Faixa anterior" disabled={!widgetReady} onClick={() => widget.current?.prev()}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5 9 12l10 7V5Z" /><path d="M5 5v14" /></svg>
              </button>
              <button
                type="button"
                className="soundcloud-play-toggle"
                aria-label={isPlaying ? 'Pausar música' : 'Retomar música'}
                disabled={!widgetReady}
                onClick={togglePlayback}
              >
                {isPlaying
                  ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM15 5h4v14h-4z" /></svg>
                  : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 4 13 8-13 8V4Z" /></svg>}
              </button>
              <button type="button" aria-label="Próxima faixa" disabled={!widgetReady} onClick={() => widget.current?.next()}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 10 7-10 7V5Z" /><path d="M19 5v14" /></svg>
              </button>
            </div>
            <label className="soundcloud-volume">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4Z" /><path d="M16 9a5 5 0 0 1 0 6" /></svg>
              <span className="sr-only">Volume</span>
              <input
                value={volume}
                type="range"
                min="0"
                max="100"
                step="1"
                aria-label="Volume da música"
                disabled={!widgetReady}
                onChange={setVolumeFromInput}
              />
            </label>
          </div>
        </section>
      )}
    </div>
  )
}
