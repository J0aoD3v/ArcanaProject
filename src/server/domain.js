// SERVER ONLY
export function calculateBirthChartPositions(dadosNascimento) {
  const dateValue =
    dadosNascimento?.data_nascimento ||
    dadosNascimento?.date ||
    dadosNascimento?.birthDate

  if (typeof dateValue !== 'string') {
    return {
      method: 'deterministic-zodiac-v1',
      status: 'dados_insuficientes',
    }
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue)
  if (!match) {
    return {
      method: 'deterministic-zodiac-v1',
      status: 'data_invalida',
    }
  }

  const month = Number(match[2])
  const day = Number(match[3])
  const value = month * 100 + day

  let sunSign
  if (value >= 1222 || value <= 119) sunSign = 'Capricornio'
  else if (value <= 218) sunSign = 'Aquario'
  else if (value <= 320) sunSign = 'Peixes'
  else if (value <= 419) sunSign = 'Aries'
  else if (value <= 520) sunSign = 'Touro'
  else if (value <= 620) sunSign = 'Gemeos'
  else if (value <= 722) sunSign = 'Cancer'
  else if (value <= 822) sunSign = 'Leao'
  else if (value <= 922) sunSign = 'Virgem'
  else if (value <= 1022) sunSign = 'Libra'
  else if (value <= 1121) sunSign = 'Escorpiao'
  else sunSign = 'Sagitario'

  return {
    method: 'deterministic-zodiac-v1',
    status: 'calculado',
    sunSign,
  }
}

export function calculateDailyCard(userId, localDate) {
  const seed = `${userId}:${localDate}`
  let hash = 2166136261

  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }

  const index = (hash >>> 0) % 78
  return { index, seed: 'arcana-daily-v1', data_local: localDate }
}
