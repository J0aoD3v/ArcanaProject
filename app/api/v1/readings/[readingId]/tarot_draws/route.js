import {
  authenticatedClient,
  errorResponse,
  json,
  notFound,
  pagination,
  parseJson,
} from '@/lib/api'
import { tarotDrawCreateSchema } from '@/lib/validation/backend'

async function ownedReading(supabase, userId, readingId) {
  const { data, error } = await supabase
    .from('readings')
    .select('id')
    .eq('id', readingId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  if (!data) throw notFound('Reading')
  return data
}

export async function GET(request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { readingId } = await params
    await ownedReading(supabase, user.id, readingId)
    const { limit, offset } = pagination(new URL(request.url).searchParams)
    const { data, error, count } = await supabase
      .from('tarot_draws')
      .select('*', { count: 'exact' })
      .eq('reading_id', readingId)
      .order('criado_em', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    return json({ data: data ?? [], pagination: { limit, offset, count: count ?? 0 } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { readingId } = await params
    await ownedReading(supabase, user.id, readingId)
    const payload = await parseJson(request, tarotDrawCreateSchema)
    const { data, error } = await supabase
      .from('tarot_draws')
      .insert({
        reading_id: readingId,
        tipo_tiragem: payload.tipo_tiragem ?? null,
        cartas: payload.cartas,
      })
      .select('*')
      .single()

    if (error) throw error
    return json(data, 201)
  } catch (error) {
    return errorResponse(error)
  }
}
