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

function extractContentText(content) {
  if (typeof content === "string") return content;

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (typeof part?.text === "string") return part.text;
        if (typeof part?.content === "string") return part.content;
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }

  if (typeof content?.text === "string") return content.text;
  if (typeof content?.content === "string") return content.content;
  return "";
}

function parseModelJson(content) {
  if (
    content &&
    typeof content === "object" &&
    !Array.isArray(content) &&
    typeof content.text !== "string" &&
    typeof content.content !== "string"
  ) {
    return content;
  }

  const textContent = extractContentText(content);
  if (!textContent) return null;

  try {
    return JSON.parse(textContent);
  } catch {
    const start = textContent.indexOf("{");
    const end = textContent.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) return null;

    try {
      return JSON.parse(textContent.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}

function extractResponseContent(data) {
  const messageContent = data?.choices?.[0]?.message?.content;
  if (typeof messageContent === "string" || Array.isArray(messageContent) || (messageContent && typeof messageContent === "object")) {
    return messageContent;
  }

  const geminiParts = data?.candidates?.[0]?.content?.parts;
  if (Array.isArray(geminiParts)) {
    return geminiParts
      .filter((part) => part && part.thought !== true && typeof part.text === "string")
      .map((part) => part.text)
      .join("\n");
  }

  if (Array.isArray(data?.content)) return data.content;
  return null;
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

export async function POST(request) {
  if (process.env.AI_DIARY_ENABLED !== "true") {
    return Response.json(
      { error: "A reflexão com IA está desativada." },
      { status: 503 }
    );
  }

  const baseUrl = process.env.OMNIROUTE_BASE_URL;
  const apiKey = process.env.OMNIROUTE_API_KEY;
  const model = process.env.OMNIROUTE_MODEL || "static-best-free";

  if (!baseUrl || !apiKey) {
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
      anotacao: entry,
      temasRecentesOpcionais: recentThemes,
    },
    null,
    2
  )}

Responda somente com o objeto JSON válido no formato exato acima, sem markdown e sem texto fora do JSON.`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 10000,
        reasoning_effort: "none",
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: userPrompt }],
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      return Response.json(
        { error: "A IA não conseguiu responder agora. Tenta de novo em instantes." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = extractResponseContent(data);
    const reflection = normalizeReflection(parseModelJson(content));

    if (!reflection) {
      return Response.json(
        { error: "A IA respondeu num formato inesperado. Tenta gerar novamente." },
        { status: 502 }
      );
    }

    return Response.json({ reflection });
  } catch {
    return Response.json(
      { error: "A IA está indisponível agora. Tuas anotações continuam salvas neste dispositivo." },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
}