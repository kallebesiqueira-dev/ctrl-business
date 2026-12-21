import { describe, it, expect } from "vitest";
import { parseCsv } from "@/server/scraper/adapter";

describe("scraper CSV parser (RFC 4180)", () => {
  it("parses rows and maps known columns", () => {
    const csv = [
      "title,category,address,website,phone,emails,review_count,review_rating,latitude,longitude",
      'Studio Rossi,Commercialista,"Via Roma 1, Milano",https://rossi.it,+39021234567,info@rossi.it,42,4.5,45.4642,9.19',
    ].join("\n");

    const rows = parseCsv(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      title: "Studio Rossi",
      category: "Commercialista",
      address: "Via Roma 1, Milano", // embedded comma preserved
      reviewCount: 42,
      reviewRating: 4.5,
      latitude: 45.4642,
      longitude: 9.19,
    });
  });

  it("handles escaped quotes and multiline fields", () => {
    const csv =
      'title,address\n"Bar ""Da Mario""","Piazza Grande 2\nLugano"\n';
    const rows = parseCsv(csv);
    expect(rows[0].title).toBe('Bar "Da Mario"');
    expect(rows[0].address).toBe("Piazza Grande 2\nLugano");
  });

  it("takes the first email from a list and skips titleless rows", () => {
    const csv =
      "title,emails\nAzienda,\"a@x.it; b@x.it\"\n,orphan@x.it\n";
    const rows = parseCsv(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0].email).toBe("a@x.it");
  });

  it("returns empty for empty or header-only input", () => {
    expect(parseCsv("")).toEqual([]);
    expect(parseCsv("title,phone\n")).toEqual([]);
  });
});
