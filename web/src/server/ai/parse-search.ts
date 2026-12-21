import { z } from "zod";
import { getAiProvider, extractJson } from "./provider";

/*
  Interprets a natural-language prospecting request (spec §7), e.g.
  "studi commercialisti a Milano con meno di 20 dipendenti"
  into structured search params for the scraper.

  With no AI key configured we fall back to a deterministic rule-based
  parser so the search flow remains fully functional.
*/

export const searchParamsSchema = z.object({
  keywords: z.string().min(1),
  city: z.string().optional(),
  region: z.string().optional(),
  country: z.string().optional(),
  maxResults: z.number().int().min(1).max(500).default(50),
});

export type ProspectingParams = z.infer<typeof searchParamsSchema>;

const SYSTEM_PROMPT = `Sei il Research Agent di CTRL Business. Converti la richiesta dell'utente in parametri di ricerca per Google Maps.
Rispondi SOLO con un oggetto JSON: {"keywords": string (categoria/attività, nella lingua della richiesta), "city": string|null, "region": string|null, "country": string|null}.
Non inventare luoghi non menzionati.`;

export async function parseProspectingQuery(
  query: string
): Promise<{ params: ProspectingParams; interpretedBy: "ai" | "rules" }> {
  const provider = getAiProvider();

  if (provider) {
    const raw = await provider.complete({
      system: SYSTEM_PROMPT,
      prompt: query,
      maxTokens: 300,
    });
    const parsed = extractJson<Record<string, unknown>>(raw);
    const params = searchParamsSchema.parse({
      keywords: typeof parsed.keywords === "string" && parsed.keywords ? parsed.keywords : query,
      city: typeof parsed.city === "string" ? parsed.city : undefined,
      region: typeof parsed.region === "string" ? parsed.region : undefined,
      country: typeof parsed.country === "string" ? parsed.country : undefined,
      maxResults: 50,
    });
    return { params, interpretedBy: "ai" };
  }

  return { params: parseWithRules(query), interpretedBy: "rules" };
}

/* "ristoranti a Milano" / "restaurants in Zurich" → keywords + city */
function parseWithRules(query: string): ProspectingParams {
  const trimmed = query.trim();
  const match = trimmed.match(/^(.*?)\s+(?:a|in|ad|nella|nel)\s+([A-ZÀ-Ü][\w'À-ü-]*(?:\s+[A-ZÀ-Ü][\w'À-ü-]*)*)\s*$/u);
  if (match) {
    return searchParamsSchema.parse({
      keywords: match[1].trim() || trimmed,
      city: match[2].trim(),
      maxResults: 50,
    });
  }
  return searchParamsSchema.parse({ keywords: trimmed, maxResults: 50 });
}
