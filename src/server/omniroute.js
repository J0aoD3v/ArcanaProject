const OMNIROUTE_TIMEOUT_MS = 45_000;
const OMNIROUTE_MAX_TOKENS = 10_000;

export function isAiDiaryEnabled() {
  return process.env.AI_DIARY_ENABLED === "true";
}

export function getOmniRouteConfig() {
  const baseUrl = process.env.OMNIROUTE_BASE_URL;
  const apiKey = process.env.OMNIROUTE_API_KEY;
  const model = process.env.OMNIROUTE_MODEL || "static-best-free";
  if (!baseUrl || !apiKey) return null;
  return { baseUrl: baseUrl.replace(/\/$/, ""), apiKey, model };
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

export function parseModelJson(content) {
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

export function extractResponseContent(data) {
  const messageContent = data?.choices?.[0]?.message?.content;
  if (
    typeof messageContent === "string" ||
    Array.isArray(messageContent) ||
    (messageContent && typeof messageContent === "object")
  ) {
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

export async function generateOmniJson(prompt) {
  const config = getOmniRouteConfig();
  if (!config) return { ok: false, reason: "config" };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), OMNIROUTE_TIMEOUT_MS);

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.7,
        max_tokens: OMNIROUTE_MAX_TOKENS,
        reasoning_effort: "none",
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) return { ok: false, reason: "upstream" };

    const data = await response.json().catch(() => null);
    if (!data) return { ok: false, reason: "format" };

    return { ok: true, content: extractResponseContent(data) };
  } catch (error) {
    return {
      ok: false,
      reason: error?.name === "AbortError" ? "timeout" : "network",
    };
  } finally {
    clearTimeout(timeout);
  }
}
