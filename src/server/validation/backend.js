import { z } from 'zod'

export const profilePatchSchema = z.object({
  nome: z.string().trim().max(120).nullable().optional(),
  data_nascimento: z.string().date().nullable().optional(),
  hora_nascimento: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?$/).nullable().optional(),
  local_nascimento: z.string().trim().max(200).nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  timezone_iana: z.string().trim().min(1).max(100).optional(),
  avatar_url: z.string().url().nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: 'At least one field is required',
})

export const accountDeleteSchema = z.object({
  confirmation: z.literal('EXCLUIR'),
}).strict()

export const passwordRecoverySchema = z.object({
  email: z.string().trim().email().max(254),
}).strict()

export const readingCreateSchema = z.object({
  tipo: z.enum(['taro', 'astrologia', 'numerologia', 'oraculo']),
  pergunta: z.string().trim().max(5000).nullable().optional(),
  resultado: z.record(z.string(), z.unknown()).optional(),
}).strict()

export const readingPatchSchema = readingCreateSchema.partial().strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  })

export const tarotCardSchema = z.object({
  posicao: z.union([z.string().max(120), z.number().int().min(0)]),
  carta: z.union([z.string().max(200), z.record(z.string(), z.unknown())]),
  invertida: z.boolean().optional().default(false),
}).strict()

export const tarotDrawCreateSchema = z.object({
  tipo_tiragem: z.string().trim().max(120).nullable().optional(),
  cartas: z.array(tarotCardSchema).min(1).max(78),
}).strict()

export const tarotDrawPatchSchema = tarotDrawCreateSchema.partial().strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  })

export const birthChartCreateSchema = z.object({
  dados_nascimento: z.record(z.string(), z.unknown()),
}).strict()

export const birthChartPatchSchema = z.object({
  dados_nascimento: z.record(z.string(), z.unknown()),
}).strict()

export const dailyReflectionSchema = z.object({
  anotacao: z.string().trim().max(10000).nullable().optional(),
}).strict()
