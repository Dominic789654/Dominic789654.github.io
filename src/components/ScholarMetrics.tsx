import { useCitations } from '../contexts/CitationContext';
import { SCHOLAR_ID } from '../contexts/citationUtils';

export function ScholarMetrics() {
  const { citations, hIndex, date, stale } = useCitations();
  return (
    <a href={`https://scholar.google.com/citations?user=${SCHOLAR_ID}`}
      target="_blank" rel="noopener noreferrer" aria-label={date ? undefined : 'View citations on Google Scholar'}
      className="inline-flex flex-wrap justify-center items-baseline gap-x-2 gap-y-1 font-mono text-xs text-[#974629] dark:text-[#E89B7A] no-underline hover:underline">
      {date ? (
        <>
          <span>{citations.toLocaleString('en-US')} citations · h-index {hIndex}</span>
          <span className="text-ink-2 dark:text-[#D5D0C6]">
            {stale ? 'Last available' : 'As of'} <time dateTime={date}>{date}</time>
          </span>
        </>
      ) : 'View citations on Google Scholar ↗'}
    </a>
  );
}
