import {
  generateOmniJson,
  getOmniRouteConfig,
  isAiDiaryEnabled,
  parseModelJson,
} from "../../../../src/server/omniroute.js";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_TEXT = 4000;

function cleanText(value, max = 300) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanList(value, maxItems = 8, maxText = 60) {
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

function normalizeReflection(value) {
  if (!value || typeof value !== "object") return null;

  const reflection = {
    title: cleanText(value.title, 90),
    opening: cleanText(value.opening, 500),
    symbol: {
      name: cleanText(value.symbol?.name, 60),
      meaning: cleanText(value.symbol?.meaning, 500),
    },
    reflection: cleanText(value.reflection, 1600),
    question: cleanText(value.question, 300),
    smallAction: cleanText(value.smallAction, 400),
    closing: cleanText(value.closing, 400),
    tags: cleanList(value.tags, 6, 40),
  };

  if (!reflection.title || !reflection.reflection || !reflection.question) {
    return null;
  }

  return reflection;
}

function unavailableMessage(reason) {
  return reason === "upstream"
    ? "A IA não conseguiu responder agora. Tenta de novo em instantes."
    : "A IA está indisponível agora. Tuas anotações continuam salvas neste dispositivo.";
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

  const profile = {
    focus: cleanText(body.profile?.focus, 160),
    tone: cleanText(body.profile?.tone, 120),
    symbols: cleanList(body.profile?.symbols),
    rhythm: cleanText(body.profile?.rhythm, 120),
  };

  const persona = cleanPersona(body.persona);

  const entry = {
    question: cleanText(body.entry?.question, 500),
    mood: cleanText(body.entry?.mood, 80),
    text: cleanText(body.entry?.text, MAX_TEXT),
  };

  const recentThemes = cleanList(body.recentThemes, 8, 60);

  if (!entry.text) {
    return Response.json(
      { error: "Escreve uma anotação antes de pedir a reflexão." },
      { status: 400 }
    );
  }

  const systemPrompt = `
Você é a voz reflexiva do Arcana, um diário simbólico em português brasileiro.
Sua tarefa é transformar a anotação da pessoa em uma reflexão bonita, pessoal e cuidadosa.

Regras:
- Fale em português brasileiro, com tom acolhedor, poético sem exagero e fácil de entender.
- Personalize usando o perfil, a pergunta, o humor e as palavras da própria anotação.
- Se houver persona, use-a apenas como contexto sensível (gênero, idade, MBTI, crença, valores, personalidade e momento de vida): personalize sem estereotipar, sem reduzir a pessoa ao MBTI e sem contrariar ou julgar suas crenças.
- Trate símbolos como metáforas para reflexão, nunca como previsão garantida ou verdade sobrenatural.
- Não diagnostique saúde mental, não faça promessas e não dê ordens médicas, jurídicas ou financeiras.
- Não repita a anotação inteira. Reflita sobre ela.
- Se houver sinal de risco imediato ou autolesão, acolha sem julgamento e incentive buscar ajuda imediata de uma pessoa de confiança, serviço de emergência local ou CVV 188 no Brasil.
- Responda somente com JSON válido, sem markdown e sem texto fora do JSON.

Formato exato:
{
  "title": "título curto",
  "opening": "abertura breve e pessoal",
  "symbol": {
    "name": "um símbolo central",
    "meaning": "o que esse símbolo pode representar nesta anotação"
  },
  "reflection": "reflexão principal em 2 ou 3 parágrafos curtos",
  "question": "uma pergunta para continuar o diário",
  "smallAction": "uma ação pequena e concreta para hoje",
  "closing": "frase final curta",
  "tags": ["tema1", "tema2", "tema3"]
}
`.trim();

  const userPrompt = `${systemPrompt}

Dados do diário em JSON:
${JSON.stringify(
    {
      perfilDoDiario: profile,
      personaOpcional: persona,
      anotacao: entry,
      temasRecentesOpcionais: recentThemes,
    },
    null,
    2
  )}

Responda somente com o objeto JSON válido no formato exato acima, sem markdown e sem texto fora do JSON.`;

  const result = await generateOmniJson(userPrompt);
  if (!result.ok) {
    return Response.json(
      { error: unavailableMessage(result.reason) },
      { status: 502 }
    );
  }

  const reflection = normalizeReflection(parseModelJson(result.content));

  if (!reflection) {
    return Response.json(
      { error: "A IA respondeu num formato inesperado. Tenta gerar novamente." },
      { status: 502 }
    );
  }

  return Response.json({ reflection });
}
