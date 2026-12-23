import {
  authenticatedClient,
  errorResponse,
  json,
  pagination,
} from '@/lib/api'

export async function GET(request) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { limit, offset } = pagination(new URL(request.url).searchParams)
    const { data, error, count } = await supabase
      .from('daily_reflections')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order('data_local', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    return json({ data: data ?? [], pagination: { limit, offset, count: count ?? 0 } })
  } catch (error) {
    return errorResponse(error)
  }
}
