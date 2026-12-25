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
Sua tarefa é escrever um resumo acolhedor do que você percebeu na persona que a pessoa descreveu.

Regras:
- Fale em português brasileiro, com tom respeitoso, claro e poético sem exagero.
- Baseie-se somente no que a pessoa escreveu. Não invente fatos, diagnósticos, traumas ou experiências.
- Identidade e expressão de gênero, atração sexual, atração romântica e neurotipo são autodescrições: acolha sem julgar, sem estereotipar e sem tratá-los como problemas, sintomas ou destino.
- Respeite a relação da pessoa com religião ou espiritualidade (inclusive fé pessoal sem organização).
- Não faça diagnósticos de saúde mental nem sugestões médicas ou espirituais. Use expressões como "pelo que você descreveu" e "parece que".
- Ao citar neurodivergência, reconheça como parte de como a pessoa funciona e aprende, nunca como defeito.
- Se houver sinal de sofrimento intenso ou risco, acolha sem julgamento e incentive procurar ajuda de uma pessoa de confiança, serviço de emergência local ou CVV 188 no Brasil.
- Não repita a persona inteira; sintetize o que percebeu.
- Responda somente com JSON válido, sem markdown e sem texto fora do JSON.

Formato exato:
{
  "title": "título curto e acolhedor",
  "summary": "leitura em 2 ou 3 parágrafos curtos sobre como você percebe a persona",
  "highlights": ["3 a 5 pontos de destaque que você percebeu"],
  "gentleNote": "um lembrete gentil e respeitoso para a pessoa",
  "question": "uma pergunta curta para continuar se conhecendo"
}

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
