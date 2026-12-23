<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const iframe = ref(null)
const volumeStorageKey = 'arcana:soundcloud-volume'
const volume = ref(readStoredVolume())
const widgetReady = ref(false)
const isPlaying = ref(false)
const expanded = ref(true)

let widget
let widgetApi
let mounted = true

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

function setVolume(event) {
  volume.value = Number(event.currentTarget.value)
  saveVolume(volume.value)
  if (widgetReady.value) widget.setVolume(volume.value)
}

function togglePlayback() {
  if (!widgetReady.value) return

  if (isPlaying.value) widget.pause()
  else widget.play()
}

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
  togglePlayback()
}

onMounted(async () => {
  window.addEventListener('keydown', handleKeydown)

  try {
    widgetApi = await loadWidgetApi()
    if (!mounted || !iframe.value) return

    widget = widgetApi.Widget(iframe.value)
    widget.bind(widgetApi.Widget.Events.READY, () => {
      widgetReady.value = true
      widget.setVolume(volume.value)
      widget.isPaused((paused) => { isPlaying.value = !paused })
      widget.bind(widgetApi.Widget.Events.PLAY, () => { isPlaying.value = true })
      widget.bind(widgetApi.Widget.Events.PAUSE, () => { isPlaying.value = false })
    })
  } catch (error) {
    console.error('SoundCloud controls could not connect to the embedded player.', error)
  }
})

onBeforeUnmount(() => {
  mounted = false
  window.removeEventListener('keydown', handleKeydown)
  if (widget && widgetApi) {
    widget.unbind(widgetApi.Widget.Events.READY)
    widget.unbind(widgetApi.Widget.Events.PLAY)
    widget.unbind(widgetApi.Widget.Events.PAUSE)
  }
})
</script>

<template>
  <div class="soundcloud-popup" :class="{ 'is-collapsed': !expanded }">
    <button
      v-show="!expanded"
      class="soundcloud-launcher"
      type="button"
      aria-label="Abrir player de música"
      :aria-expanded="expanded"
      @click="expanded = true"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
        <path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12" />
      </svg>
    </button>

    <section v-show="expanded" class="soundcloud-card" aria-label="Player SoundCloud">
      <header class="soundcloud-popup-header">
        <span class="sr-only">NO SIGNAL FUNK</span>
        <button type="button" aria-label="Recolher player" :aria-expanded="expanded" @click="expanded = false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14" /></svg>
          <span>Recolher</span>
        </button>
      </header>
      <iframe
        ref="iframe"
        class="soundcloud-frame"
        title="Player do SoundCloud — playlist NO SIGNAL FUNK"
        src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/soundcloud%253Aplaylists%253A2349977730&color=%234b9fc5&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&show_artwork=false&show_playcount=false&download=false&sharing=false&buying=false&visual=false"
        width="100%"
        height="166"
        scrolling="no"
        frameborder="0"
        allow="autoplay; encrypted-media"
      ></iframe>
      <div class="soundcloud-controls">
        <div class="soundcloud-track-buttons">
          <button type="button" aria-label="Faixa anterior" :disabled="!widgetReady" @click="widget.prev()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5 9 12l10 7V5Z" /><path d="M5 5v14" /></svg>
          </button>
          <button
            type="button"
            class="soundcloud-play-toggle"
            :aria-label="isPlaying ? 'Pausar música' : 'Retomar música'"
            :disabled="!widgetReady"
            @click="togglePlayback"
          >
            <svg v-if="isPlaying" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM15 5h4v14h-4z" /></svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="m7 4 13 8-13 8V4Z" /></svg>
          </button>
          <button type="button" aria-label="Próxima faixa" :disabled="!widgetReady" @click="widget.next()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 10 7-10 7V5Z" /><path d="M19 5v14" /></svg>
          </button>
        </div>
        <label class="soundcloud-volume">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4Z" /><path d="M16 9a5 5 0 0 1 0 6" /></svg>
          <span class="sr-only">Volume</span>
          <input :value="volume" type="range" min="0" max="100" step="1" aria-label="Volume da música" :disabled="!widgetReady" @input="setVolume">
        </label>
      </div>
    </section>
  </div>
</template>
