/*
  Adapter for gosom/google-maps-scraper running in web-server mode
  (spec §8: integrate the existing engine via REST, don't rebuild it).

  Start the worker with:
    docker run --rm -v gmaps-cache:/opt -v "$PWD/gmapsdata:/gmapsdata" \
      -p 8080:8080 gosom/google-maps-scraper -data-folder /gmapsdata

  Endpoints (verified against the project README / OpenAPI docs):
    POST   /api/v1/jobs            create job
    GET    /api/v1/jobs/{id}       job status
    GET    /api/v1/jobs/{id}/download  results CSV
*/

export interface ScraperJobRequest {
  name: string;
  keywords: string[];
  lang: string;
  maxResults: number;
}

export interface ScraperJobStatus {
  id: string;
  status: "pending" | "working" | "ok" | "failed";
}

export interface ScraperResultRow {
  title: string;
  category?: string;
  address?: string;
  website?: string;
  phone?: string;
  email?: string;
  reviewCount?: number;
  reviewRating?: number;
  latitude?: number;
  longitude?: number;
}

export class ScraperNotConfiguredError extends Error {
  constructor() {
    super("SCRAPER_NOT_CONFIGURED");
  }
}

function baseUrl(): string {
  const url = process.env.SCRAPER_API_URL;
  if (!url) throw new ScraperNotConfiguredError();
  return url.replace(/\/+$/, "");
}

export async function createScraperJob(req: ScraperJobRequest): Promise<string> {
  const res = await fetch(`${baseUrl()}/api/v1/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: req.name,
      keywords: req.keywords,
      lang: req.lang,
      depth: 1,
      max_depth: 10,
      email: true,
      max_time: 600,
      fast_mode: true,
      zoom: 15,
      radius: 10000,
      proxies: [],
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Scraper job creation failed: HTTP ${res.status}`);
  const data = (await res.json()) as { id?: string; ID?: string };
  const id = data.id ?? data.ID;
  if (!id) throw new Error("Scraper did not return a job id");
  return id;
}

export async function getScraperJobStatus(jobId: string): Promise<ScraperJobStatus> {
  const res = await fetch(`${baseUrl()}/api/v1/jobs/${jobId}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Scraper status failed: HTTP ${res.status}`);
  const data = (await res.json()) as { id: string; status: string };
  const status = (["pending", "working", "ok", "failed"] as const).includes(
    data.status as never
  )
    ? (data.status as ScraperJobStatus["status"])
    : "working";
  return { id: data.id, status };
}

export async function downloadScraperResults(jobId: string): Promise<ScraperResultRow[]> {
  const res = await fetch(`${baseUrl()}/api/v1/jobs/${jobId}/download`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Scraper download failed: HTTP ${res.status}`);
  return parseCsv(await res.text());
}

/* Minimal RFC-4180 CSV parser (quoted fields, embedded commas/newlines). */
export function parseCsv(text: string): ScraperResultRow[] {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    if (row.some((f) => f !== "")) rows.push(row);
  }

  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => header.indexOf(name);

  const idx = {
    title: col("title"),
    category: col("category"),
    address: col("address"),
    website: col("website"),
    phone: col("phone"),
    emails: col("emails"),
    reviewCount: col("review_count"),
    reviewRating: col("review_rating"),
    latitude: col("latitude"),
    longitude: col("longitude"),
  };

  return rows.slice(1).flatMap((r) => {
    const title = idx.title >= 0 ? r[idx.title]?.trim() : "";
    if (!title) return [];
    const num = (i: number) => {
      if (i < 0) return undefined;
      const v = Number(r[i]);
      return Number.isFinite(v) ? v : undefined;
    };
    const str = (i: number) => (i >= 0 && r[i]?.trim() ? r[i].trim() : undefined);
    return [
      {
        title,
        category: str(idx.category),
        address: str(idx.address),
        website: str(idx.website),
        phone: str(idx.phone),
        email: str(idx.emails)?.split(/[,;]/)[0]?.trim(),
        reviewCount: num(idx.reviewCount),
        reviewRating: num(idx.reviewRating),
        latitude: num(idx.latitude),
        longitude: num(idx.longitude),
      },
    ];
  });
}
