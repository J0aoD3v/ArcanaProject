import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import {
  errorResponse,
  HttpError,
  json,
  parseJson,
} from '@/lib/api'
import { passwordRecoverySchema } from '@/lib/validation/backend'
import { getSupabaseConfig } from '@/utils/supabase/config'

function createAdminClient() {
  const { url } = getSupabaseConfig()
  const privilegedKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!privilegedKey) {
    throw new HttpError(
      503,
      'PASSWORD_RECOVERY_UNAVAILABLE',
      'A recuperação de senha não está disponível neste momento.',
    )
  }

  return createSupabaseClient(url, privilegedKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

export async function POST(request) {
  try {
    const { email } = await parseJson(request, passwordRecoverySchema)
    const admin = createAdminClient()
    const { data: isGoogleOnlyAccount, error: lookupError } = await admin.rpc(
      'is_google_only_account',
      { p_email: email },
    )

    if (lookupError) throw lookupError

    if (!isGoogleOnlyAccount) {
      const { url, publishableKey } = getSupabaseConfig()
      const supabase = createSupabaseClient(url, publishableKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
      const redirectTo = new URL('/auth/confirm', request.nextUrl.origin)
      redirectTo.searchParams.set('next', '/redefinir-senha')
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectTo.toString(),
      })

      if (error) throw error
    }

    return json({ accepted: true })
  } catch (error) {
    return errorResponse(error)
  }
}
