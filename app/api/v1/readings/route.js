import {
  authenticatedClient,
  errorResponse,
  json,
  pagination,
  parseJson,
} from '@/lib/api'
import { readingCreateSchema } from '@/lib/validation/backend'

export async function GET(request) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { limit, offset } = pagination(new URL(request.url).searchParams)
    const { data, error, count } = await supabase
      .from('readings')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order('criado_em', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    return json({ data: data ?? [], pagination: { limit, offset, count: count ?? 0 } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request) {
  try {
    const { supabase, user } = await authenticatedClient()
    const payload = await parseJson(request, readingCreateSchema)
    const { data, error } = await supabase
      .from('readings')
      .insert({
        user_id: user.id,
        tipo: payload.tipo,
        pergunta: payload.pergunta ?? null,
        resultado: payload.resultado ?? {},
      })
      .select('*')
      .single()

    if (error) throw error
    return json(data, 201)
  } catch (error) {
    return errorResponse(error)
  }
}
