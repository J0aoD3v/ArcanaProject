'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { createClient } from '@/utils/supabase/client'

const ProfileAvatarContext = createContext(null)

function getProviderAvatar(user) {
  const metadata = user?.user_metadata ?? {}
  const imageUrl = metadata.avatar_url ?? metadata.picture
  return typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl : ''
}

export function ProfileAvatarProvider({ children }) {
  const supabase = useMemo(() => createClient(), [])
  const [imageUrl, setImageUrl] = useState('')

  useEffect(() => {
    let active = true

    async function loadAvatar(user) {
      const providerAvatar = getProviderAvatar(user)
      if (active) setImageUrl(providerAvatar)
      if (!user) return

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('avatar_url')
          .eq('id', user.id)
          .maybeSingle()

        if (error) throw error
        if (active) setImageUrl(data?.avatar_url || providerAvatar)
      } catch (error) {
        console.error('Could not load the saved profile photo', error)
      }
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('Could not read the current session for the profile photo', error)
        return
      }
      void loadAvatar(data.session?.user ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null
      setImageUrl(getProviderAvatar(user))
      window.setTimeout(() => {
        if (active) void loadAvatar(user)
      }, 0)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [supabase])

  return (
    <ProfileAvatarContext.Provider value={{ imageUrl, setImageUrl }}>
      {children}
    </ProfileAvatarContext.Provider>
  )
}

export function useProfileAvatar() {
  const context = useContext(ProfileAvatarContext)
  if (!context) {
    throw new Error('useProfileAvatar must be used within ProfileAvatarProvider')
  }
  return context
}

export default function ProfileAvatar({ className, imageUrl }) {
  const { imageUrl: savedImageUrl } = useProfileAvatar()
  const resolvedImageUrl = imageUrl || savedImageUrl
  const [failedImageUrl, setFailedImageUrl] = useState('')

  return (
    <span className={className} aria-hidden="true">
      {resolvedImageUrl && failedImageUrl !== resolvedImageUrl ? (
        <img
          className="profile-avatar-image"
          src={resolvedImageUrl}
          alt=""
          onError={() => setFailedImageUrl(resolvedImageUrl)}
        />
      ) : (
        <svg
          className="profile-avatar-icon"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="8" r="4" fill="currentColor" />
          <path
            d="M4.5 20c.5-4 3.2-6 7.5-6s7 2 7.5 6"
            fill="currentColor"
          />
        </svg>
      )}
    </span>
  )
}
