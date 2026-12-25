import {
  authenticatedClient,
  badRequest,
  errorResponse,
  json,
} from "../../../../src/server/api.js";
import {
  cleanPersona,
  normalizeJournalChallenge,
  normalizeJournalEntries,
  normalizeJournalProfile,
  normalizePersonaInsight,
  normalizeRecentQuestions,
} from "../../../../src/lib/journal.js";

const SECTION_COLUMNS = {
  persona: { column: "persona", clean: cleanPersona },
  personaInsight: { column: "persona_insight", clean: normalizePersonaInsight },
  profile: { column: "profile", clean: normalizeJournalProfile },
  entries: { column: "entries", clean: normalizeJournalEntries },
  recentQuestions: {
    column: "recent_questions",
    clean: normalizeRecentQuestions,
  },
  challenge: { column: "challenge", clean: normalizeJournalChallenge },
};

function serializeState(row) {
  return {
    persona: row?.persona ?? null,
    personaInsight: row?.persona_insight ?? null,
    profile: row?.profile ?? null,
    entries: Array.isArray(row?.entries) ? row.entries : [],
    recentQuestions: Array.isArray(row?.recent_questions)
      ? row.recent_questions
      : [],
    challenge: row?.challenge ?? null,
  };
}

export async function GET() {
  try {
    const { supabase, user } = await authenticatedClient();
    const { data, error } = await supabase
      .from("journal_states")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;
    return json(serializeState(data));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request) {
  try {
    const { supabase, user } = await authenticatedClient();

    let body;
    try {
      body = await request.json();
    } catch {
      throw badRequest("Request body must contain valid JSON");
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw badRequest("Invalid journal payload");
    }

    const dbPatch = {};
    for (const [key, value] of Object.entries(body)) {
      if (!Object.hasOwn(SECTION_COLUMNS, key)) {
        throw badRequest(`Unknown journal field: ${key}`);
      }
      const section = SECTION_COLUMNS[key];
      dbPatch[section.column] = section.clean(value);
    }

    if (Object.keys(dbPatch).length === 0) {
      throw badRequest("At least one journal field is required");
    }

    const { data, error } = await supabase
      .from("journal_states")
      .upsert({ user_id: user.id, ...dbPatch }, { onConflict: "user_id" })
      .select("*")
      .single();

    if (error) throw error;
    return json(serializeState(data));
  } catch (error) {
    return errorResponse(error);
  }
}
