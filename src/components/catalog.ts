import { indexBibliography } from "./bibliography";
import { fullPublications, type Publication } from "./publicationData";

declare const __PUBLICATIONS_BIB__: string;
const bib = indexBibliography(__PUBLICATIONS_BIB__, fullPublications);
export const entryFor = (paper: Publication) => bib.get(paper.id);
export const publicationYear = (paper: Publication) =>
  Number(paper.venue.match(/\b20\d\d\b/)?.[0]) || entryFor(paper)?.year;
