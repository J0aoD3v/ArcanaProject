import {
  authenticatedClient,
  errorResponse,
  json,
  notFound,
  parseJson,
} from '@/lib/api'
import { tarotDrawPatchSchema } from '@/lib/validation/backend'

async function ownedDraw(supabase, userId, readingId, drawId) {
  const { data, error } = await supabase
    .from('tarot_draws')
    .select('*, readings!inner(id,user_id)')
    .eq('id', drawId)
    .eq('reading_id', readingId)
    .eq('readings.user_id', userId)
    .maybeSingle()

  if (error) throw error
  if (!data) throw notFound('Tarot draw')

  const { readings, ...draw } = data
  return draw
}

export async function GET(_request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { readingId, drawId } = await params
    return json(await ownedDraw(supabase, user.id, readingId, drawId))
  } catch (error) {
    return errorResponse(error)
  }
}

export async function PATCH(request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { readingId, drawId } = await params
    await ownedDraw(supabase, user.id, readingId, drawId)
    const payload = await parseJson(request, tarotDrawPatchSchema)
    const { data, error } = await supabase
      .from('tarot_draws')
      .update(payload)
      .eq('id', drawId)
      .eq('reading_id', readingId)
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
    const { readingId, drawId } = await params
    await ownedDraw(supabase, user.id, readingId, drawId)
    const { error } = await supabase
      .from('tarot_draws')
      .delete()
      .eq('id', drawId)
      .eq('reading_id', readingId)

    if (error) throw error
    return new Response(null, { status: 204 })
  } catch (error) {
    return errorResponse(error)
  }
}
