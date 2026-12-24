import {
  authenticatedClient,
  errorResponse,
  HttpError,
  json,
  parseJson,
  notFound,
} from '@/lib/api'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import {
  accountDeleteSchema,
  profilePatchSchema,
} from '@/lib/validation/backend'

function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new HttpError(
      503,
      'ACCOUNT_DELETION_UNAVAILABLE',
      'A exclusão de conta não está configurada neste ambiente.',
    )
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

async function removeAccountAvatars(admin, userId) {
  const storage = admin.storage.from('arcana-avatars')
  const files = []
  let offset = 0
  const pageSize = 1000

  while (true) {
    const { data, error } = await storage.list(userId, {
      limit: pageSize,
      offset,
    })
    if (error) throw error

    const page = data ?? []
    files.push(
      ...page
        .filter((item) => item.id && item.name)
        .map((item) => `${userId}/${item.name}`),
    )

    if (page.length < pageSize) break
    offset += page.length
  }

  for (let index = 0; index < files.length; index += 100) {
    const { error } = await storage.remove(files.slice(index, index + 100))
    if (error) throw error
  }
}

export async function GET() {
  try {
    const { supabase, user } = await authenticatedClient()
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) throw error
    return json(data)
  } catch (error) {
    return errorResponse(error)
  }
}

export async function PATCH(request) {
  try {
    const { supabase, user } = await authenticatedClient()
    const payload = await parseJson(request, profilePatchSchema)
    const { data, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', user.id)
      .select('*')
      .maybeSingle()

    if (error) throw error
    if (!data) throw notFound('Profile')
    return json(data)
  } catch (error) {
    return errorResponse(error)
  }
}

export async function DELETE(request) {
  try {
    const { user } = await authenticatedClient()
    const { confirmation } = await parseJson(request, accountDeleteSchema)

    const admin = createAdminClient()
    await removeAccountAvatars(admin, user.id)

    const { error } = await admin.auth.admin.deleteUser(user.id, false)
    if (error) throw error

    return json({ deleted: true })
  } catch (error) {
    return errorResponse(error)
  }
}
