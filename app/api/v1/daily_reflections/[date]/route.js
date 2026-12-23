import {
  authenticatedClient,
  badRequest,
  errorResponse,
  json,
  parseJson,
  notFound,
} from '@/lib/api'
import { dailyReflectionSchema } from '@/lib/validation/backend'
import { calculateDailyCard } from '@/lib/domain'

function validateLocalDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw badRequest('Date must use YYYY-MM-DD format')
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw badRequest('Date must be a valid calendar date')
  }
}

function validateTimezone(timezone) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone }).format()
  } catch {
    throw badRequest('Profile timezone_iana is invalid')
  }
}

export async function GET(_request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { date } = await params
    validateLocalDate(date)
    const { data, error } = await supabase
      .from('daily_reflections')
      .select('*')
      .eq('user_id', user.id)
      .eq('data_local', date)
      .maybeSingle()

    if (error) throw error
    if (!data) throw notFound('Daily reflection')
    return json(data)
  } catch (error) {
    return errorResponse(error)
  }
}

export async function PUT(request, { params }) {
  try {
    const { supabase, user } = await authenticatedClient()
    const { date } = await params
    validateLocalDate(date)
    const payload = await parseJson(request, dailyReflectionSchema)

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('timezone_iana')
      .eq('id', user.id)
      .maybeSingle()

    if (profileError) throw profileError
    if (!profile) throw notFound('Profile')
    validateTimezone(profile.timezone_iana)

    const { data, error } = await supabase
      .from('daily_reflections')
      .upsert(
        {
          user_id: user.id,
          data_local: date,
          carta_do_dia: calculateDailyCard(user.id, date),
          anotacao: payload.anotacao ?? null,
        },
        { onConflict: 'user_id,data_local' },
      )
      .select('*')
      .single()

    if (error) throw error
    return json(data)
  } catch (error) {
    return errorResponse(error)
  }
}
