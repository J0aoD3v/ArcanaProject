'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import {
  JOURNAL_ANONYMOUS_PREFIX,
  JOURNAL_CHALLENGE_KEY,
  JOURNAL_ENTRIES_KEY,
  JOURNAL_PERSONA_INSIGHT_KEY,
  JOURNAL_PERSONA_KEY,
  JOURNAL_PROFILE_KEY,
  JOURNAL_RECENT_QUESTIONS_KEY,
  cleanPersona,
  normalizeJournalChallenge,
  normalizeJournalEntries,
  normalizeJournalProfile,
  normalizePersonaInsight,
  normalizeRecentQuestions,
} from './journal.js'

const SECTIONS = [
  'persona',
  'personaInsight',
  'profile',
  'entries',
  'recentQuestions',
  'challenge',
]

const KEY_SUFFIX = {
  persona: 'persona',
  personaInsight: 'persona-insight',
  profile: 'profile',
  entries: 'entries',
  recentQuestions: 'recent-questions',
  challenge: 'challenge',
}

const LEGACY_KEYS = {
  persona: JOURNAL_PERSONA_KEY,
  personaInsight: JOURNAL_PERSONA_INSIGHT_KEY,
  profile: JOURNAL_PROFILE_KEY,
  entries: JOURNAL_ENTRIES_KEY,
  recentQuestions: JOURNAL_RECENT_QUESTIONS_KEY,
  challenge: JOURNAL_CHALLENGE_KEY,
}

const ANONYMOUS_KEYS = Object.fromEntries(
  Object.entries(KEY_SUFFIX).map(([section, suffix]) => [
    section,
    `${JOURNAL_ANONYMOUS_PREFIX}${suffix}`,
  ]),
)

function createEmptyData() {
  return {
    persona: null,
    personaInsight: null,
    profile: null,
    entries: [],
    recentQuestions: [],
    challenge: null,
  }
}

function normalizeSection(section, value) {
  switch (section) {
    case 'persona':
      return cleanPersona(value)
    case 'personaInsight':
      return normalizePersonaInsight(value)
    case 'profile':
      return normalizeJournalProfile(value)
    case 'entries':
      return normalizeJournalEntries(value)
    case 'recentQuestions':
      return normalizeRecentQuestions(value)
    case 'challenge':
      return normalizeJournalChallenge(value)
    default:
      return null
  }
}

function normalizeSnapshot(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const snapshot = {}
  for (const section of SECTIONS) {
    snapshot[section] = normalizeSection(section, source[section])
  }
  snapshot.entries = Array.isArray(snapshot.entries) ? snapshot.entries : []
  snapshot.recentQuestions = Array.isArray(snapshot.recentQuestions)
    ? snapshot.recentQuestions
    : []
  return snapshot
}

function hasSnapshotData(snapshot) {
  return Boolean(
    snapshot.persona ||
      snapshot.personaInsight ||
      snapshot.profile ||
      snapshot.challenge ||
      snapshot.entries.length > 0 ||
      snapshot.recentQuestions.length > 0,
  )
}

function readStorage(key) {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? null : JSON.parse(raw)
  } catch (error) {
    console.error(`Não foi possível ler o diário local "${key}".`, error)
    return null
  }
}

function readSnapshotFromKeys(keys) {
  const raw = {}
  for (const section of SECTIONS) {
    raw[section] = readStorage(keys[section])
  }
  return normalizeSnapshot(raw)
}

function removeKeys(keys) {
  if (typeof window === 'undefined') return
  for (const section of SECTIONS) {
    try {
      window.localStorage.removeItem(keys[section])
    } catch (error) {
      console.error('Não foi possível limpar dados antigos do diário.', error)
    }
  }
}

function persistAnonymousPatch(patch) {
  if (typeof window === 'undefined') return
  for (const [section, value] of Object.entries(patch)) {
    const key = ANONYMOUS_KEYS[section]
    if (!key) continue
    try {
      const isEmptyArray =
        (section === 'entries' || section === 'recentQuestions') &&
        Array.isArray(value) &&
        value.length === 0
      if (value === null || isEmptyArray) {
        window.localStorage.removeItem(key)
      } else {
        window.localStorage.setItem(key, JSON.stringify(value))
      }
    } catch (error) {
      console.error(`Não foi possível salvar o diário local "${key}".`, error)
    }
  }
}

export function useJournalAccount() {
  const [data, setData] = useState(createEmptyData)
  const [ready, setReady] = useState(false)
  const [mode, setMode] = useState('anonymous')
  const [user, setUser] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [syncError, setSyncError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [hasLegacy, setHasLegacy] = useState(false)
  const [legacyDismissed, setLegacyDismissed] = useState(false)
  const [importingLegacy, setImportingLegacy] = useState(false)
  const [legacyError, setLegacyError] = useState(null)

  const storeRef = useRef({
    data: createEmptyData(),
    mode: 'anonymous',
    user: null,
    ready: false,
  })
  const mountedRef = useRef(false)
  const generationRef = useRef(0)
  const saveChainRef = useRef(Promise.resolve())
  const activeControllersRef = useRef(new Set())
  const pendingSavesRef = useRef(0)
  const importingLegacyRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const loadUser = useCallback(async (nextUser) => {
    const generation = ++generationRef.current
    for (const controller of activeControllersRef.current) controller.abort()
    activeControllersRef.current.clear()
    pendingSavesRef.current = 0
    saveChainRef.current = Promise.resolve()
    if (mountedRef.current) {
      setSaving(false)
      setSyncError(null)
      setLoadError(null)
      setLegacyError(null)
      setImportingLegacy(false)
      setLegacyDismissed(false)
    }
    importingLegacyRef.current = false

    const nextMode = nextUser ? 'account' : 'anonymous'
    const empty = createEmptyData()
    storeRef.current = { data: empty, mode: nextMode, user: nextUser, ready: false }
    if (mountedRef.current) {
      setData(empty)
      setMode(nextMode)
      setUser(nextUser)
      setReady(false)
    }

    if (nextUser) {
      try {
        const response = await fetch('/api/diario/dados', { cache: 'no-store' })
        if (generation !== generationRef.current) return
        if (!response.ok) {
          throw new Error(`Falha ao carregar o diário da conta (${response.status})`)
        }
        const payload = await response.json()
        if (generation !== generationRef.current) return
        const snapshot = normalizeSnapshot(payload)
        storeRef.current = { ...storeRef.current, data: snapshot, ready: true }
        if (mountedRef.current) {
          setData(snapshot)
          setReady(true)
        }
      } catch (error) {
        if (generation !== generationRef.current) return
        console.error('Não foi possível carregar os dados do diário da conta.', error)
        if (mountedRef.current) {
          setLoadError(
            'Não foi possível carregar os dados do diário da sua conta. Verifique sua conexão e tente novamente.',
          )
        }
      }
    } else {
      const snapshot = readSnapshotFromKeys(ANONYMOUS_KEYS)
      storeRef.current = { ...storeRef.current, data: snapshot, ready: true }
      if (mountedRef.current) {
        setData(snapshot)
        setReady(true)
      }
    }

    if (generation === generationRef.current && mountedRef.current) {
      const legacy = readSnapshotFromKeys(LEGACY_KEYS)
      setHasLegacy(hasSnapshotData(legacy))
    }
  }, [])

  useEffect(() => {
    let active = true
    let subscription = null
    let initialized = false
    let currentUserId = null
    let supabase = null

    try {
      supabase = createClient()
    } catch (error) {
      console.error('Supabase indisponível; usando o diário local deste navegador.', error)
      void loadUser(null)
      return () => {
        active = false
        generationRef.current += 1
      }
    }

    function handleUser(nextUser) {
      if (!active) return
      const nextId = nextUser?.id ?? null
      if (initialized && nextId === currentUserId) return
      initialized = true
      currentUserId = nextId
      void loadUser(nextUser)
    }

    supabase.auth
      .getSession()
      .then(({ data: sessionData, error }) => {
        if (error) {
          console.error('Não foi possível ler a sessão do diário.', error)
        }
        if (active) handleUser(sessionData?.session?.user ?? null)
      })
      .catch((error) => {
        console.error('Não foi possível verificar a sessão do diário.', error)
        if (active) handleUser(null)
      })

    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null
      window.setTimeout(() => handleUser(nextUser), 0)
    })
    subscription = authSubscription

    return () => {
      active = false
      generationRef.current += 1
      for (const controller of activeControllersRef.current) controller.abort()
      activeControllersRef.current.clear()
      subscription?.unsubscribe()
    }
  }, [loadUser])

  const enqueueSave = useCallback((patch) => {
    const generation = generationRef.current
    const cleanPatch = {}
    for (const [section, rawValue] of Object.entries(patch)) {
      if (!SECTIONS.includes(section)) continue
      const value = normalizeSection(section, rawValue)
      cleanPatch[section] =
        (section === 'entries' || section === 'recentQuestions') && !Array.isArray(value)
          ? []
          : value
    }
    if (Object.keys(cleanPatch).length === 0) return Promise.resolve({ ok: true })

    pendingSavesRef.current += 1
    if (mountedRef.current) setSaving(true)

    const run = async () => {
      if (generation !== generationRef.current) return { ok: false, canceled: true }
      const controller = new AbortController()
      activeControllersRef.current.add(controller)
      try {
        const response = await fetch('/api/diario/dados', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cleanPatch),
          signal: controller.signal,
        })
        if (generation !== generationRef.current) return { ok: false, canceled: true }
        if (!response.ok) {
          let message = 'Não foi possível salvar os dados na sua conta agora.'
          if (response.status === 401) {
            message = 'Sua sessão expirou. Entre novamente para salvar na sua conta.'
          } else if (response.status === 404 || response.status >= 500) {
            message =
              'Não foi possível salvar na sua conta. Verifique sua conexão ou tente novamente em instantes.'
          }
          if (mountedRef.current) setSyncError(message)
          return { ok: false, error: message }
        }
        return { ok: true }
      } catch (error) {
        if (error?.name === 'AbortError' || generation !== generationRef.current) {
          return { ok: false, canceled: true }
        }
        const message =
          'Não foi possível salvar na sua conta. Verifique sua conexão e tente novamente.'
        if (mountedRef.current) setSyncError(message)
        return { ok: false, error: message }
      } finally {
        activeControllersRef.current.delete(controller)
        if (generation === generationRef.current) {
          pendingSavesRef.current = Math.max(0, pendingSavesRef.current - 1)
          if (mountedRef.current) setSaving(pendingSavesRef.current > 0)
        }
      }
    }

    const result = saveChainRef.current.then(run, run)
    saveChainRef.current = result.then(
      () => undefined,
      () => undefined,
    )
    return result
  }, [])

  const updateSections = useCallback(
    (patchOrUpdater) => {
      const current = storeRef.current
      if (!current.ready) {
        return Promise.resolve({
          ok: false,
          error: 'Os dados do diário ainda não foram carregados.',
        })
      }
      const patch =
        typeof patchOrUpdater === 'function'
          ? patchOrUpdater(current.data)
          : patchOrUpdater
      if (!patch || typeof patch !== 'object') return Promise.resolve({ ok: true })

      const cleanPatch = {}
      for (const [section, rawValue] of Object.entries(patch)) {
        if (!SECTIONS.includes(section) || rawValue === undefined) continue
        const value = normalizeSection(section, rawValue)
        cleanPatch[section] =
          (section === 'entries' || section === 'recentQuestions') &&
          !Array.isArray(value)
            ? []
            : value
      }
      if (Object.keys(cleanPatch).length === 0) return Promise.resolve({ ok: true })

      const nextData = { ...current.data, ...cleanPatch }
      storeRef.current = { ...current, data: nextData }
      if (mountedRef.current) setData(nextData)

      if (current.mode === 'account') {
        if (!current.user) {
          const message = 'Entre na sua conta para salvar os dados do diário.'
          if (mountedRef.current) setSyncError(message)
          return Promise.resolve({ ok: false, error: message })
        }
        return enqueueSave(cleanPatch)
      }

      persistAnonymousPatch(cleanPatch)
      return Promise.resolve({ ok: true })
    },
    [enqueueSave],
  )

  const setters = useMemo(() => {
    const makeSetter = (section) => (valueOrUpdater) =>
      updateSections((current) => ({
        [section]:
          typeof valueOrUpdater === 'function'
            ? valueOrUpdater(current[section])
            : valueOrUpdater,
      }))
    return {
      setPersona: makeSetter('persona'),
      setPersonaInsight: makeSetter('personaInsight'),
      setProfile: makeSetter('profile'),
      setEntries: makeSetter('entries'),
      setRecentQuestions: makeSetter('recentQuestions'),
      setChallenge: makeSetter('challenge'),
    }
  }, [updateSections])

  const reload = useCallback(() => loadUser(storeRef.current.user), [loadUser])

  const retrySync = useCallback(async () => {
    const current = storeRef.current
    if (current.mode !== 'account' || !current.user || !current.ready) {
      return { ok: true }
    }
    const result = await enqueueSave(current.data)
    if (result.ok && mountedRef.current) setSyncError(null)
    return result
  }, [enqueueSave])

  const dismissLegacy = useCallback(() => {
    setLegacyDismissed(true)
  }, [])

  const importLegacy = useCallback(async () => {
    const current = storeRef.current
    if (!current.ready || importingLegacyRef.current) return
    importingLegacyRef.current = true
    setImportingLegacy(true)
    setLegacyError(null)

    try {
      const legacy = readSnapshotFromKeys(LEGACY_KEYS)
      const patch = {}
      if (!current.data.persona && legacy.persona) patch.persona = legacy.persona
      if (!current.data.personaInsight && legacy.personaInsight) {
        patch.personaInsight = legacy.personaInsight
      }
      if (!current.data.profile && legacy.profile) patch.profile = legacy.profile
      if (current.data.entries.length === 0 && legacy.entries.length > 0) {
        patch.entries = legacy.entries
      }
      if (
        current.data.recentQuestions.length === 0 &&
        legacy.recentQuestions.length > 0
      ) {
        patch.recentQuestions = legacy.recentQuestions
      }
      if (!current.data.challenge && legacy.challenge) {
        patch.challenge = legacy.challenge
      }

      if (Object.keys(patch).length === 0) {
        removeKeys(LEGACY_KEYS)
        if (mountedRef.current) {
          setHasLegacy(false)
          setLegacyDismissed(true)
        }
        return
      }

      const result = await updateSections(patch)
      if (!result.ok) {
        if (!result.canceled && mountedRef.current) {
          setLegacyError(
            result.error ||
              'Não foi possível importar os dados deste navegador agora. Tente novamente.',
          )
        }
        return
      }

      removeKeys(LEGACY_KEYS)
      if (mountedRef.current) {
        setHasLegacy(false)
        setLegacyDismissed(true)
      }
    } finally {
      importingLegacyRef.current = false
      if (mountedRef.current) setImportingLegacy(false)
    }
  }, [updateSections])

  return {
    data,
    ready,
    mode,
    user,
    loadError,
    syncError,
    saving,
    legacyAvailable: hasLegacy && !legacyDismissed,
    importingLegacy,
    legacyError,
    reload,
    updateSections,
    retrySync,
    dismissLegacy,
    importLegacy,
    ...setters,
  }
}
