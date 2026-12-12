import React, { createContext, useContext, useState, useEffect } from 'react';
import { parseSnapshot, sampleAge } from './citationUtils';

const KEY = 'scholar_snapshot_v2';
const SOURCES = [
  'https://dominic789654.github.io/scholar_tracker/data/latest.json',
  'https://raw.githubusercontent.com/Dominic789654/scholar_tracker/main/data/latest.json',
];
const empty = { date: null, citations: null, hIndex: null, paperCitations: new Map<string, number>() };
type Snapshot = NonNullable<ReturnType<typeof parseSnapshot>> | typeof empty;
const CitationContext = createContext<Snapshot & { stale: boolean }>({ ...empty, stale: false });

function cached(): Snapshot {
  try {
    return parseSnapshot(JSON.parse(localStorage.getItem(KEY) ?? 'null')) ?? empty;
  } catch {
    return empty;
  }
}

export const CitationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState(cached);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    let current = cached();
    let active = true;
    let request: AbortController | undefined;
    async function refresh() {
      setNow(Date.now());
      if (request || document.hidden) return;
      for (const url of SOURCES) {
        const controller = new AbortController();
        request = controller;
        const timeout = window.setTimeout(() => controller.abort(), 7000);
        try {
          const response = await fetch(url, { signal: controller.signal, cache: 'no-cache' });
          if (!response.ok) continue;
          const raw = await response.json();
          const next = parseSnapshot(raw);
          if (!next || (current.date && next.date < current.date)) continue;
          if (!active) return;
          current = next;
          setData(next);
          try { localStorage.setItem(KEY, JSON.stringify(raw)); } catch { /* Storage is optional. */ }
          if (sampleAge(next.date) === 0) break;
        } catch {
          if (!active) return;
          // Try the second source, then keep the last dated snapshot if offline.
        } finally {
          window.clearTimeout(timeout);
          request = undefined;
        }
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 60 * 60 * 1000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      request?.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const stale = data.date !== null && sampleAge(data.date, now) >= 3;
  return <CitationContext.Provider value={{ ...data, stale }}>{children}</CitationContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCitations = () => useContext(CitationContext);
