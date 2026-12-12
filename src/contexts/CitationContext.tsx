import React, { createContext, useContext, useState, useEffect } from 'react';
import { parseSnapshot } from './citationUtils';

const KEY = 'scholar_snapshot_v2';
const SOURCES = [
  'https://dominic789654.github.io/scholar_tracker/data/latest.json',
  'https://raw.githubusercontent.com/Dominic789654/scholar_tracker/main/data/latest.json',
];
const empty = { date: null, citations: null, hIndex: null, paperCitations: new Map<string, number>() };
type Snapshot = NonNullable<ReturnType<typeof parseSnapshot>> | typeof empty;
const CitationContext = createContext<Snapshot>(empty);

function cached(): Snapshot {
  try {
    return parseSnapshot(JSON.parse(localStorage.getItem(KEY) ?? 'null')) ?? empty;
  } catch {
    return empty;
  }
}

export const CitationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState(cached);

  useEffect(() => {
    const current = cached();
    let active = true;
    let pending: AbortController | undefined;
    async function loadSnapshot() {
      for (const url of SOURCES) {
        const request = new AbortController();
        pending = request;
        const timeout = window.setTimeout(() => request.abort(), 7000);
        try {
          const response = await fetch(url, { signal: request.signal, cache: 'no-cache' });
          if (!response.ok) continue;
          const raw = await response.json();
          const next = parseSnapshot(raw);
          if (!next || (current.date && next.date < current.date)) continue;
          if (!active) return;
          setData(next);
          try { localStorage.setItem(KEY, JSON.stringify(raw)); } catch { /* Storage is optional. */ }
          return;
        } catch {
          if (!active) return;
          // Try the second source, then keep the last dated snapshot if offline.
        } finally {
          window.clearTimeout(timeout);
          pending = undefined;
        }
      }
    }
    void loadSnapshot();
    return () => {
      active = false;
      pending?.abort();
    };
  }, []);

  return <CitationContext.Provider value={data}>{children}</CitationContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCitations = () => useContext(CitationContext);
