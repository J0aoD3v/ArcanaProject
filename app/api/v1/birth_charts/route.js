import {
  authenticatedClient,
  errorResponse,
  json,
  pagination,
  parseJson,
} from '@/lib/api'
import { birthChartCreateSchema } from '@/lib/validation/backend'
import { calculateBirthChartPositions } from '@/lib/domain'

export async function GET(request) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { limit, offset } = pagination(new URL(request.url).searchParams)
    const { data, error, count } = await supabase
      .from('birth_charts')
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
    const payload = await parseJson(request, birthChartCreateSchema)
    const positions = calculateBirthChartPositions(payload.dados_nascimento)
    const { data, error } = await supabase
      .from('birth_charts')
      .insert({
        user_id: user.id,
        dados_nascimento: payload.dados_nascimento,
        posicoes_calculadas: positions,
      })
      .select('*')
      .single()

    if (error) throw error
    return json(data, 201)
  } catch (error) {
    return errorResponse(error)
  }
}
