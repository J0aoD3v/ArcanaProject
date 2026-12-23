import {
  authenticatedClient,
  errorResponse,
  json,
  notFound,
  parseJson,
} from '@/lib/api'
import { birthChartPatchSchema } from '@/lib/validation/backend'
import { calculateBirthChartPositions } from '@/lib/domain'

async function ownedChart(supabase, userId, chartId) {
  const { data, error } = await supabase
    .from('birth_charts')
    .select('*')
    .eq('id', chartId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  if (!data) throw notFound('Birth chart')
  return data
}

export async function GET(_request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { chartId } = await params
    return json(await ownedChart(supabase, user.id, chartId))
  } catch (error) {
    return errorResponse(error)
  }
}

export async function PATCH(request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { chartId } = await params
    await ownedChart(supabase, user.id, chartId)
    const payload = await parseJson(request, birthChartPatchSchema)
    const positions = calculateBirthChartPositions(payload.dados_nascimento)
    const { data, error } = await supabase
      .from('birth_charts')
      .update({
        dados_nascimento: payload.dados_nascimento,
        posicoes_calculadas: positions,
      })
      .eq('id', chartId)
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
    const { chartId } = await params
    await ownedChart(supabase, user.id, chartId)
    const { error } = await supabase
      .from('birth_charts')
      .delete()
      .eq('id', chartId)
      .eq('user_id', user.id)

    if (error) throw error
    return new Response(null, { status: 204 })
  } catch (error) {
    return errorResponse(error)
  }
}
