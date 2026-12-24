// SERVER ONLY
import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { createSupabaseServerClient } from './supabase/server.js'

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function unauthorized() {
  return new HttpError(401, 'UNAUTHORIZED', 'Authentication required')
}

export function notFound(resource = 'Resource') {
  return new HttpError(404, 'NOT_FOUND', `${resource} not found`)
}

export function badRequest(message = 'Invalid request') {
  return new HttpError(400, 'BAD_REQUEST', message)
}

export async function authenticatedClient() {
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    throw unauthorized()
  }

  return { supabase, user: data.user }
}

export function pagination(searchParams) {
  const limit = Number.parseInt(searchParams.get('limit') ?? '20', 10)
  const offset = Number.parseInt(searchParams.get('offset') ?? '0', 10)

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw badRequest('limit must be an integer between 1 and 100')
  }
  if (!Number.isInteger(offset) || offset < 0) {
    throw badRequest('offset must be a non-negative integer')
  }

  return { limit, offset }
}

export function json(data, status = 200, headers) {
  return NextResponse.json(data, { status, headers })
}

export function errorResponse(error) {
  if (error instanceof ZodError) {
    return json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request',
          issues: error.issues,
        },
      },
      400,
    )
  }

  if (error instanceof HttpError) {
    return json(
      { error: { code: error.code, message: error.message } },
      error.status,
    )
  }

  if (error?.code === 'PGRST116') {
    return json(
      { error: { code: 'NOT_FOUND', message: 'Resource not found' } },
      404,
    )
  }

  console.error('API error', error)
  return json(
    { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
    500,
  )
}

export async function parseJson(request, schema) {
  const body = await request.json().catch(() => null)
  if (body === null) {
    throw badRequest('Request body must contain valid JSON')
  }
  return schema.parse(body)
}
