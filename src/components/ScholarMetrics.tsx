import { useCitations } from "../contexts/CitationContext";
import { SCHOLAR_ID } from "../contexts/citationUtils";
export function ScholarMetrics() {
  const { citations, hIndex, date } = useCitations();
  return (
    <a href={`https://scholar.google.com/citations?user=${SCHOLAR_ID}`}>
      {date ? (
        <>
          <strong>{citations.toLocaleString("en-US")}</strong> citations · h-index{" "}
          <strong>{hIndex}</strong>{" "}
          <span>
            as of <time dateTime={date}>{date}</time>
          </span>
        </>
      ) : (
        "View Google Scholar ↗"
      )}
    </a>
  );
}
