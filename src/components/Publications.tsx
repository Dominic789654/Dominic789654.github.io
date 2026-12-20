import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { PublicationCard } from "./PublicationCard";
import { summarizePublications } from "./publicationStats";
import {
  fullPublications,
  selectedPublications,
  preprints,
  trackOf,
  tracks,
  TOPIC_OF,
  venueOf,
} from "./publicationData";
import { publicationYear } from "./catalog";
import "./library.css";

const lists = { Selected: selectedPublications, Preprints: preprints, All: fullPublications };
type Mode = keyof typeof lists;
const stats = summarizePublications(fullPublications);
const trackFromHash = () => tracks.find((t) => location.hash === "#topic-" + t.slug)?.slug ?? "";
const paperFromHash = () => fullPublications.find((paper) => location.hash === `#paper-${paper.id}`);
const paperQuery = () => {
  const paper = paperFromHash();
  return paper?.shortName ?? paper?.title ?? "";
};
const defaultMode = () =>
  location.hash === "#preprints"
    ? "Preprints"
    : location.hash === "#full-publications" || trackFromHash() || paperFromHash()
      ? "All"
      : "Selected";
export function Publications() {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState(paperQuery);
  const [venue, setVenue] = useState("");
  const [track, setTrack] = useState<string>(trackFromHash);
  function reset() {
    setVenue("");
    setQuery("");
    setTrack("");
    setExpanded(false);
  }
  useEffect(() => {
    const change = () => {
      const slug = trackFromHash();
      const target = paperQuery();
      if (!target && !slug && !["#full-publications", "#preprints"].includes(location.hash)) return;
      reset();
      setMode(defaultMode());
      setTrack(slug);
      setQuery(target);
      document.getElementById("publications")?.scrollIntoView({ behavior: "instant" });
    };
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const source = lists[mode];
  const venues = Array.from(new Set(source.map(venueOf))).sort((a, b) => a.localeCompare(b));
  const q = query.trim().toLowerCase();
  const results = source.filter((p) => {
    const t = trackOf(p);
    if (venue && venueOf(p) !== venue) return false;
    if (track && (t.slug !== track || p.isPreview)) return false;
    return [
      p.title,
      p.shortName,
      p.authors,
      p.venue,
      venueOf(p),
      TOPIC_OF[p.id],
      t.label,
      t.title,
      publicationYear(p),
    ]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
  const filtered = Boolean(q || track || venue);
  const canCollapse = mode === "Selected" && !filtered && results.length > 5;
  const visible = canCollapse && !expanded ? results.slice(0, 5) : results;

  return (
    <section id="publications">
      <div className="heading">
        <h2>Publications</h2>
        <a href="./publications.bib" download="publications.bib">
          <Download size={16} /> BibTeX
        </a>
      </div>
      <div className="pub-controls">
        <div role="group" aria-label="Publication list">
          {(Object.keys(lists) as Mode[]).map((label) => (
            <button
              key={label}
              aria-pressed={mode === label}
              onClick={() => {
                setMode(label);
                setExpanded(false);
                if (!lists[label].some((p) => venueOf(p) === venue)) setVenue("");
                if (!lists[label].some((p) => trackOf(p).slug === track)) setTrack("");
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="pub-search">
          <select
            aria-label="Filter by venue"
            value={venue}
            onChange={(e) => setVenue(e.currentTarget.value)}
          >
            <option value="">All venues</option>
            {venues.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <input
            type="search"
            placeholder="Search papers"
            title="Search by title, author, topic, venue or year"
            aria-label="Search publications"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      {filtered && (
        <div className="filter-info">
          <span role="status">
            {results.length} {results.length === 1 ? "result" : "results"}
            {track && " · " + tracks.find((t) => t.slug === track)?.title}
          </span>
          <button onClick={reset}>
            <X size={14} /> Clear filters
          </button>
        </div>
      )}
      {mode === "All" && !filtered && (
        <details>
          <summary>Publication statistics</summary>
          {stats.map((g) => (
            <p key={g.category}>
              <strong>
                {g.category} ({g.count})
              </strong>{" "}
              {g.venues.map((v) => v[0] + " " + v[1]).join(" · ")}
            </p>
          ))}
          <p>
            Main conference counts exclude Findings, workshops and blog tracks. The Macaron preview is
            excluded from totals.
          </p>
        </details>
      )}
      {mode === "Selected" || filtered
        ? visible.map((p) => <PublicationCard publication={p} key={p.id} />)
        : tracks.map((t) => {
            const group = visible.filter((p) => trackOf(p) === t);
            return group.length ? (
              <div className="topic" key={t.slug}>
                <h3>{t.title}</h3>
                {group.map((p) => (
                  <PublicationCard publication={p} key={p.id} />
                ))}
              </div>
            ) : null;
          })}
      {!visible.length && <p>No matches in this list. Try another search or choose All.</p>}
      {canCollapse && (
        <button className="more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Show fewer ↑" : `Show ${results.length - 5} more ↓`}
        </button>
      )}
    </section>
  );
}
