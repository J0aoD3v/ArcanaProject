import {
  authenticatedClient,
  errorResponse,
  json,
  notFound,
  parseJson,
} from '@/lib/api'
import { readingPatchSchema } from '@/lib/validation/backend'

async function ownedReading(supabase, userId, readingId) {
  const { data, error } = await supabase
    .from('readings')
    .select('*')
    .eq('id', readingId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  if (!data) throw notFound('Reading')
  return data
}

export async function GET(_request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { readingId } = await params
    return json(await ownedReading(supabase, user.id, readingId))
  } catch (error) {
    return errorResponse(error)
  }
}

export async function PATCH(request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { readingId } = await params
    await ownedReading(supabase, user.id, readingId)
    const payload = await parseJson(request, readingPatchSchema)
    const { data, error } = await supabase
      .from('readings')
      .update(payload)
      .eq('id', readingId)
      .eq('user_id', user.id)
      .select('*')
      .single()

    if (error) throw error
    return json(data)
  } catch (error) {
    return errorResponse(error)
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { readingId } = await params
    await ownedReading(supabase, user.id, readingId)
    const { error } = await supabase
      .from('readings')
      .delete()
      .eq('id', readingId)
      .eq('user_id', user.id)

    if (error) throw error
    return new Response(null, { status: 204 })
  } catch (error) {
    return errorResponse(error)
  }
}
