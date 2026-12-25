import { normalizeChallengeQuestions } from "../../../../src/lib/journal.js";
import {
  generateOmniJson,
  getOmniRouteConfig,
  isAiDiaryEnabled,
  parseModelJson,
} from "../../../../src/server/omniroute.js";

export const runtime = "nodejs";
export const maxDuration = 60;

function cleanText(value, max = 300) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanList(value, maxItems = 80, maxText = 240) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanText(item, maxText))
    .filter(Boolean)
    .slice(0, maxItems);
}

function cleanPersona(value) {
  if (!value || typeof value !== "object") return null;
  const persona = {
    name: cleanText(value.name, 80),
    gender: cleanText(value.gender, 40),
    age: cleanText(typeof value.age === "number" ? String(value.age) : value.age, 3),
    mbti: cleanText(value.mbti, 8),
    belief: cleanText(value.belief, 400),
    values: cleanText(value.values, 600),
    personality: cleanText(value.personality, 800),
    lifeMoment: cleanText(value.lifeMoment, 600),
  };
  return Object.values(persona).some(Boolean) ? persona : null;
}

function unavailableMessage(reason) {
  return reason === "upstream"
    ? "A IA não conseguiu montar o desafio agora. Tenta de novo em instantes."
    : "A IA está indisponível agora. Tenta novamente em instantes.";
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
      { error: "Crie sua persona antes de gerar o desafio de 30 dias." },
      { status: 400 }
    );
  }

  const profile = {
    focus: cleanText(body.profile?.focus, 160),
    tone: cleanText(body.profile?.tone, 120),
    rhythm: cleanText(body.profile?.rhythm, 120),
  };
  const usedQuestions = cleanList(body.usedQuestions, 80, 240);

  const prompt = `
Você é a voz reflexiva do Arcana, um diário simbólico em português brasileiro.
Sua tarefa é criar um desafio de 30 dias com exatamente 30 perguntas únicas, uma para cada dia, usando a persona da pessoa como base principal.

Regras:
- Fale em português brasileiro, com tom acolhedor, poético sem exagero e fácil de entender.
- Use a persona (nome, gênero, idade, MBTI, crença ou visão de mundo, valores, personalidade e momento de vida) como base para personalizar as perguntas.
- Respeite gênero, idade e crenças; nunca faça estereótipos, julgamentos, proselitismo ou suposições além do que foi escrito.
- Não trate MBTI, idade ou crença como destino, diagnóstico ou verdade absoluta.
- Cada pergunta deve ser aberta, curta (até 140 caracteres), em português brasileiro, sem sim/não, e ajudar a pessoa a escrever sobre si.
- Não faça diagnóstico de saúde mental nem promessas médicas, jurídicas ou financeiras.
- Progressão em quatro etapas: dias 1-7 observação e presença; dias 8-14 valores, crenças e limites; dias 15-21 padrões, relações e escolhas; dias 22-30 integração e pequenos passos.
- Não repita perguntas entre os dias nem repita as perguntas já usadas listadas abaixo.
- Responda somente com JSON válido, sem markdown e sem texto fora do JSON.

Formato exato:
{
  "title": "título curto do desafio",
  "questions": [
    { "day": 1, "question": "pergunta do dia 1?" },
    { "day": 2, "question": "pergunta do dia 2?" }
  ]
}
O array "questions" deve ter exatamente 30 objetos, dias de 1 a 30, sem faltar nem sobrar.

Dados em JSON:
${JSON.stringify(
    {
      persona,
      perfilSimbolico: profile,
      perguntasJaUsadas: usedQuestions,
    },
    null,
    2
  )}

Responda somente com o objeto JSON válido no formato exato acima.`;

  const result = await generateOmniJson(prompt);
  if (!result.ok) {
    return Response.json(
      { error: unavailableMessage(result.reason) },
      { status: 502 }
    );
  }

  const data = parseModelJson(result.content);
  const rawQuestions = Array.isArray(data?.questions)
    ? data.questions
    : Array.isArray(data?.perguntas)
      ? data.perguntas
      : [];
  const questions = normalizeChallengeQuestions(
    rawQuestions.map((item) => (
      typeof item === "string"
        ? item
        : item && typeof item === "object"
          ? {
              day: Number.isInteger(item.day) ? item.day : item.dia,
              question:
                typeof item.question === "string" ? item.question : item.pergunta,
            }
          : item
    ))
  );

  if (!questions) {
    return Response.json(
      { error: "A IA não gerou as 30 perguntas completas. Tenta gerar novamente." },
      { status: 502 }
    );
  }

  const title =
    cleanText(data?.title, 90) ||
    cleanText(data?.titulo, 90) ||
    "Desafio de 30 dias";

  return Response.json({ challenge: { title, questions } });
}
