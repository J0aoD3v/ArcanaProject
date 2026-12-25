import {
  cleanPersona,
  normalizePersonaInsight,
} from "../../../../src/lib/journal.js";
import {
  generateOmniJson,
  getOmniRouteConfig,
  isAiDiaryEnabled,
  parseModelJson,
} from "../../../../src/server/omniroute.js";

export const runtime = "nodejs";
export const maxDuration = 60;

function unavailableMessage(reason) {
  return reason === "upstream"
    ? "A IA não conseguiu resumir sua persona agora. Tenta de novo em instantes."
    : "A IA está indisponível agora. Sua persona continua salva neste dispositivo.";
}

export async function POST(request) {
  if (!isAiDiaryEnabled()) {
    return Response.json(
      { error: "A reflexão com IA está desativada." },
      { status: 503 }
    );
  }

  if (!getOmniRouteConfig()) {
    return Response.json(
      { error: "IA não configurada no servidor." },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "JSON inválido." }, { status: 400 });
  }

  if (body?.consent !== true) {
    return Response.json(
      { error: "Consentimento necessário para usar IA." },
      { status: 400 }
    );
  }

  const persona = cleanPersona(body.persona);
  if (!persona) {
    return Response.json(
      { error: "Preencha sua persona antes de gerar o resumo." },
      { status: 400 }
    );
  }

  const prompt = `
Você é a voz reflexiva do Arcana, um diário simbólico em português brasileiro.
Sua tarefa é escrever uma leitura acolhedora e detalhada da persona que a pessoa descreveu, sem perder nenhuma informação respondida.

Regras:
- Fale em português brasileiro, com tom respeitoso, claro e poético sem exagero.
- Baseie-se somente no que a pessoa escreveu. Não invente fatos, diagnósticos, traumas ou experiências.
- Use TODOS os campos preenchidos da persona. Não omita, não resuma demais e não generalize informações que a pessoa respondeu: cada detalhe respondido deve aparecer em "summary" ou em "sections".
- Dê atenção especial a religião, espiritualidade, crenças e valores: quando preenchidos, cite explicitamente a prática física ou participação coletiva (religionPhysical), a fé ou relação interna (religionMental), o que a pessoa acredita (belief) e os valores (values). Não reduza isso a "tem fé" ou "é religiosa" e não troque as palavras da pessoa por rótulos genéricos.
- Também detalhe, quando preenchidos: identidade e expressão de gênero, MBTI, atrações sexual e romântica, neurotipo e observações de neurodivergência, personalidade, gostos e entretenimento, habilidades e momento de vida.
- Se um campo estiver vazio, não invente e não diga que foi respondido.
- Identidade e expressão de gênero, atração sexual, atração romântica e neurotipo são autodescrições: acolha sem julgar, sem estereotipar e sem tratá-los como problemas, sintomas ou destino.
- Não faça diagnósticos de saúde mental nem sugestões médicas ou espirituais. Use expressões como "pelo que você descreveu" e "parece que".
- Ao citar neurodivergência, reconheça como parte de como a pessoa funciona e aprende, nunca como defeito.
- Se houver sinal de sofrimento intenso ou risco, acolha sem julgamento e incentive procurar ajuda de uma pessoa de confiança, serviço de emergência local ou CVV 188 no Brasil.
- Responda somente com JSON válido, sem markdown e sem texto fora do JSON.

Formato exato:
{
  "title": "título curto e acolhedor",
  "summary": "leitura em 3 a 6 parágrafos curtos cobrindo de modo explícito todos os campos preenchidos, inclusive fé, crenças e valores",
  "highlights": ["até 8 pontos de destaque, incluindo fé/crenças, valores, gostos ou habilidades quando houver"],
  "sections": [
    { "label": "Fé, crenças e valores", "text": "tudo o que a pessoa respondeu sobre prática física/coletiva, fé interna, crença e valores" },
    { "label": "Identidade e atrações", "text": "tudo o que a pessoa respondeu sobre identidade e expressão de gênero, MBTI e atrações sexual e romântica" },
    { "label": "Neurotipo e jeito de funcionar", "text": "tudo o que a pessoa respondeu sobre neurotipo, observações e personalidade" },
    { "label": "Gostos, habilidades e vida", "text": "tudo o que a pessoa respondeu sobre entretenimento, habilidades e momento de vida" }
  ],
  "gentleNote": "um lembrete gentil e respeitoso para a pessoa",
  "question": "uma pergunta curta para continuar se conhecendo"
}

Orientações sobre "sections":
- Inclua apenas os blocos que tenham informações respondidas; adapte os rótulos se algum bloco não se aplicar.
- Sempre que houver qualquer informação em religião, espiritualidade, crença ou valores, inclua um bloco com o label exatamente "Fé, crenças e valores" detalhando tudo o que foi respondido nesses campos.
- Cada "text" deve trazer o conteúdo completo e concreto daquele tema (2 a 4 frases), sem frases vagas.

Persona em JSON:
${JSON.stringify(persona, null, 2)}

Responda somente com o objeto JSON válido no formato exato acima, sem markdown e sem texto fora do JSON.`;

  const result = await generateOmniJson(prompt);
  if (!result.ok) {
    return Response.json(
      { error: unavailableMessage(result.reason) },
      { status: 502 }
    );
  }

  const insight = normalizePersonaInsight(parseModelJson(result.content));
  if (!insight) {
    return Response.json(
      { error: "A IA respondeu num formato inesperado. Tenta gerar novamente." },
      { status: 502 }
    );
  }

  return Response.json({ insight });
}
