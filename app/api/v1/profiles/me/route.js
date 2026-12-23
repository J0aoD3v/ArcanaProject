import {
  authenticatedClient,
  errorResponse,
  json,
  parseJson,
  notFound,
} from '@/lib/api'
import { profilePatchSchema } from '@/lib/validation/backend'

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
