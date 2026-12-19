import type { Publication } from "./publicationData";

const normalized = (title: string) =>
  title
    .toLowerCase()
    .replace(/δ/g, "delta")
    .replace(/[^a-z0-9]/g, "");

export function indexBibliography(raw: string, papers: Publication[]) {
  // Entries in publications.bib close on their own line. Keep the original
  // BibTeX intact, including nested braces, author lists and TeX escapes.
  const records = Array.from(raw.matchAll(/^@\w+\{[^,\n]+,[\s\S]*?^\}\s*$/gm), (match) => {
    const bib = match[0].trim();
    return {
      bib,
      title: normalized(bib.match(/^\s*title\s*=\s*\{(.+)\},?\s*$/im)?.[1] ?? ""),
      arxiv: bib.match(/^\s*eprint\s*=\s*\{([\d.]+)\}/im)?.[1],
      year: Number(bib.match(/^\s*year\s*=\s*\{(\d{4})\}/im)?.[1]),
    };
  });
  const index = new Map<number, (typeof records)[number]>();
  for (const paper of papers) {
    if (paper.isPreview) continue;
    const arxiv = paper.links.paper.match(/arxiv\.org\/(?:abs|pdf)\/([0-9]{4}\.[0-9]+)/)?.[1];
    const title = normalized(paper.title);
    const matches = records.filter((r) => (arxiv && r.arxiv ? arxiv === r.arxiv : r.title === title));
    if (matches.length === 1) index.set(paper.id, matches[0]);
  }
  return index;
}
