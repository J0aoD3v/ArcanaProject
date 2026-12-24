'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const LibraryContext = createContext(null)

function readStoredValue(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored === null ? fallback : JSON.parse(stored)
  } catch (error) {
    console.error(`Não foi possível ler a preferência local "${key}".`, error)
    return fallback
  }
}

function persist(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Não foi possível salvar a preferência local "${key}".`, error)
  }
}

export function LibraryProvider({ children }) {
  const [favorites, setFavorites] = useState([])
  const [history, setHistory] = useState([])
  const [reduceMotion, setReduceMotion] = useState(false)
  const [compactCards, setCompactCards] = useState(false)
  const [theme, setTheme] = useState('light')
  const [exploreQuery, setExploreQuery] = useState('')
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setFavorites(readStoredValue('arcana:favorites', []))
    setHistory(readStoredValue('arcana:history', []))
    setReduceMotion(readStoredValue('arcana:reduce-motion', false))
    setCompactCards(readStoredValue('arcana:compact-cards', false))
    setTheme(readStoredValue('arcana:theme', 'light') === 'dark' ? 'dark' : 'light')
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    persist('arcana:favorites', favorites)
    persist('arcana:history', history)
    persist('arcana:reduce-motion', reduceMotion)
    persist('arcana:compact-cards', compactCards)
    persist('arcana:theme', theme)
  }, [compactCards, favorites, history, hydrated, reduceMotion, theme])

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion)
  }, [reduceMotion])

  useEffect(() => {
    document.documentElement.classList.toggle('dark-theme', theme === 'dark')
  }, [theme])

  const toggleFavorite = useCallback((id) => {
    setFavorites((current) => (
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [id, ...current]
    ))
  }, [])

  const addToHistory = useCallback((id) => {
    setHistory((current) => [id, ...current.filter((item) => item !== id)].slice(0, 20))
  }, [])

  const clearLibrary = useCallback(() => {
    setFavorites([])
    setHistory([])
  }, [])

  const value = useMemo(() => ({
    favorites,
    history,
    reduceMotion,
    compactCards,
    theme,
    exploreQuery,
    setExploreQuery,
    setReduceMotion,
    setCompactCards,
    setTheme,
    toggleFavorite,
    addToHistory,
    clearLibrary,
  }), [
    addToHistory,
    clearLibrary,
    compactCards,
    exploreQuery,
    favorites,
    history,
    reduceMotion,
    setTheme,
    theme,
    toggleFavorite,
  ])

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}

export function useLibrary() {
  const context = useContext(LibraryContext)
  if (!context) throw new Error('useLibrary must be used inside LibraryProvider')
  return context
}
