export function normalizeCitationTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
}

export function getCitationCountForPaper(
  paperCitations: Map<string, number>,
  title: string,
): number | undefined {
  const normalized = normalizeCitationTitle(title);
  if (paperCitations.has(normalized)) {
    return paperCitations.get(normalized);
  }

  for (const [key, value] of paperCitations) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return value;
    }
  }

  return undefined;
}

export const SCHOLAR_ID = 'VtK5lwUAAAAJ';
const DAY = 86_400_000;

// Tracker dates are Shanghai calendar days. A cache hit never advances the date.
export function sampleAge(date: string, now = Date.now()): number {
  const start = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(start) || new Date(start).toISOString().slice(0, 10) !== date) return NaN;
  return Math.floor((now + 8 * 3_600_000 - start) / DAY);
}

function validCount(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
}

export function parseSnapshot(value: unknown) {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  const { author_id, date, total_citations, h_index, papers } = row;
  if (author_id !== SCHOLAR_ID || typeof date !== 'string' || !(sampleAge(date) >= 0) ||
      !validCount(total_citations) || !validCount(h_index) || !h_index || h_index ** 2 > total_citations ||
      !Array.isArray(papers) || papers.length < h_index) return null;

  const paperCitations = new Map<string, number>();
  for (const paper of papers) {
    if (typeof paper?.title !== 'string' || !paper.title.trim() || !validCount(paper.citations)) return null;
    const key = normalizeCitationTitle(paper.title);
    if (key) paperCitations.set(key, Math.max(paperCitations.get(key) ?? 0, paper.citations));
  }
  return { date, citations: total_citations, hIndex: h_index, paperCitations };
}
