import { reactive, watch } from 'vue'

function readStoredValue(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored === null ? fallback : JSON.parse(stored)
  } catch (error) {
    console.error(`Não foi possível ler a preferência local "${key}".`, error)
    return fallback
  }
}

const state = reactive({
  favorites: readStoredValue('arcana:favorites', []),
  history: readStoredValue('arcana:history', []),
  reduceMotion: readStoredValue('arcana:reduce-motion', false),
  compactCards: readStoredValue('arcana:compact-cards', false),
})

watch(
  () => state.favorites,
  (value) => persist('arcana:favorites', value),
  { deep: true },
)
watch(
  () => state.history,
  (value) => persist('arcana:history', value),
  { deep: true },
)
watch(
  () => state.reduceMotion,
  (value) => persist('arcana:reduce-motion', value),
)
watch(
  () => state.compactCards,
  (value) => persist('arcana:compact-cards', value),
)

function persist(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Não foi possível salvar a preferência local "${key}".`, error)
  }
}

export function toggleFavorite(id) {
  const index = state.favorites.indexOf(id)
  if (index >= 0) state.favorites.splice(index, 1)
  else state.favorites.unshift(id)
}

export function addToHistory(id) {
  state.history = [id, ...state.history.filter((item) => item !== id)].slice(0, 20)
}

export function clearLibrary() {
  state.favorites = []
  state.history = []
}

export { state as libraryState }
