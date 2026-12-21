import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { publicationYear } from "./catalog";
import { fullPublications, trackOf, tracks, type Publication } from "./publicationData";
import { PaperMotionButton } from "./PaperMotion";
import { motionStories } from "./motionStories";
import { PaperThumb } from "./PaperThumb";
import { CopyBib } from "./PublicationCard";
import "./map.css";

const papers = fullPublications.filter((p) => !p.isPreview && publicationYear(p));
const years = Array.from(new Set(papers.map((p) => publicationYear(p)!))).sort();
const names: Record<number, string> = {
  51: "SPU",
  15: "Perovskite-LLM",
  19: "ChunkKV",
  46: "NestedKV",
  32: "DiffAdapt",
  43: "δ-mem",
  26: "LISA",
  23: "LongGenBench",
  8: "City-VLM",
  31: "Active Prompting",
  30: "LLM runtime",
  48: "EVOQUANT",
};

const tracksByYear = tracks.map((track) => {
  const entries = papers.filter((p) => trackOf(p) === track);
  const groups = years.map((year) => entries.filter((p) => publicationYear(p) === year).reverse());
  return { track, groups, ordered: groups.flat() };
});
// Denser years receive more space. Within a year, horizontal spacing is
// only a layout choice. Each connection stays inside one research topic.
const weights = years.map((_, j) => Math.max(3, ...tracksByYear.map((r) => r.groups[j].length + 1)));
const total = weights.reduce((a, b) => a + b, 0);
const columns = weights.map((n, j) => {
  const width = (n * 100) / total;
  const center = (weights.slice(0, j).reduce((a, b) => a + b, 0) * 100) / total + width / 2;
  return { width, center };
});
const rows = tracksByYear.map(({ track, groups, ordered }, row) => {
  const nodes = groups.flatMap((group, j) =>
    group.map((paper, i) => {
      const x = columns[j].center + ((i - (group.length - 1) / 2) * columns[j].width) / weights[j];
      const y = 22 + 4 * Math.sin((row + 1) * 1.77 + j * 2.15 + i * 0.65);
      return { paper, x, y, label: paper.shortName ?? names[paper.id] };
    }),
  );
  const path = nodes
    .map(({ x, y }, i) => {
      if (!i) return `M${x * 10},${y}`;
      const last = nodes[i - 1],
        mid = (last.x + x) * 5;
      return `C${mid},${last.y} ${mid},${y} ${x * 10},${y}`;
    })
    .join(" ");
  const occupied = groups.map((g, j) => (g.length ? j : -1)).filter((j) => j >= 0);
  return { track, ordered, groups, nodes, path, start: occupied[0], end: occupied[occupied.length - 1] };
});
function rowKey(event: KeyboardEvent<HTMLDivElement>) {
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(".map-node,.map-cluster"),
  ).filter((b) => b.offsetWidth);
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  if (index < 0) return;
  event.preventDefault();
  const n = buttons.length;
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? n - 1
        : (index + (event.key === "ArrowLeft" ? n - 1 : 1)) % n;
  buttons[next].focus();
  buttons[next].click();
}
export function ResearchMap({ motion }: { motion: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (
      !el ||
      !motion ||
      !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add("drawn");
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.classList.remove("drawn");
    };
  }, [motion]);
  const [chosen, select] = useState<Publication>(papers.find((p) => p.id === 51) ?? papers[0]);
  const [peek, setPeek] = useState<Publication | null>(null);
  const selected = peek ?? chosen;
  const topic = trackOf(selected);
  const { ordered } = rows.find((row) => row.track === topic)!;
  const index = ordered.indexOf(selected);
  const step = (delta: number) => select(ordered[(index + delta + ordered.length) % ordered.length]);
  return (
    <section id="map" aria-labelledby="map-title">
      <div className="heading">
        <h2 id="map-title">Research map</h2>
        <a href="#full-publications">
          All publications <ArrowRight size={16} />
        </a>
      </div>
      <p className="map-note">
        {papers.length} papers across {tracks.length} topics.{" "}
        <span className="wide-note">Select a dot to explore a paper.</span>
        <span className="compact-note">Tap a dot to browse papers from that year.</span>
      </p>
      <div
        ref={box}
        className="map-box"
        style={{ "--years": years.length, "--rows": rows.length } as CSSProperties}
      >
        <div className="map-axis" aria-hidden="true">
          {years.map((year, j) => (
            <span key={year} style={{ width: columns[j].width + "%" }}>
              {year}
            </span>
          ))}
        </div>
        {rows.map(({ track, ordered: items, groups, nodes, path, start, end }) => (
          <div
            className="map-row"
            key={track.slug}
            style={{ "--track": track.color } as CSSProperties}
            data-active={topic === track}
            onKeyDown={rowKey}
          >
            <button
              type="button"
              className="map-label"
              aria-pressed={track === topic}
              onClick={() => select(items[items.length - 1])}
            >
              <i />
              {track.label}
            </button>
            <div className="map-track" role="group" aria-label={track.title}>
              <svg viewBox="0 0 1000 52" preserveAspectRatio="none" aria-hidden="true">
                <path
                  pathLength={1}
                  d={path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={track === topic ? 2.6 : 1.7}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {nodes.map(({ paper, x, y, label }) => (
                <button
                  type="button"
                  key={paper.id}
                  className="map-node"
                  data-paper={paper.id}
                  aria-pressed={chosen === paper}
                  onPointerEnter={e => { if (e.pointerType === "mouse") setPeek(paper); }}
                  onPointerLeave={() => setPeek(null)}
                  onFocus={e => { if (e.currentTarget.matches(":focus-visible")) setPeek(paper); }}
                  onBlur={() => setPeek(null)}
                  aria-label={publicationYear(paper) + " · " + paper.title}
                  data-hint={publicationYear(paper) + " · " + paper.title}
                  data-edge={x > 79 ? "right" : x < 16 ? "left" : undefined}
                  style={{ left: x + "%", top: (y / 52) * 100 + "%" }}
                  onClick={() => select(paper)}
                >
                  <i />
                  {label && <span>{label}</span>}
                </button>
              ))}
              <div className="map-compact">
                <span
                  aria-hidden="true"
                  className="cluster-line"
                  style={{
                    left: ((start + 0.5) / years.length) * 100 + "%",
                    width: ((end - start) / years.length) * 100 + "%",
                  }}
                />
                {groups.map(
                  (group, j) =>
                    group.length > 0 && (
                      <button
                        type="button"
                        key={years[j]}
                        className="map-cluster"
                        aria-pressed={group.includes(selected)}
                        aria-label={`${years[j]} · ${track.label} · ${group.length} ${group.length === 1 ? "paper" : "papers"}`}
                        style={{ gridColumn: j + 1 }}
                        onClick={() =>
                          select(
                            group.includes(selected)
                              ? group[(group.indexOf(selected) + 1) % group.length]
                              : group[group.length - 1],
                          )
                        }
                      >
                        <i>{group.length > 1 && group.length}</i>
                      </button>
                    ),
                )}
              </div>
            </div>
          </div>
        ))}
        <div className="map-detail" data-motion-item="">
          {motionStories[selected.id] ? <PaperMotionButton paper={selected} targeted={!!peek} /> : <PaperThumb paper={selected} />}
          <div className="map-info" aria-live="polite">
            <small>
              {selected.venue}
              {!selected.venue.includes(String(publicationYear(selected))) &&
                " · " + publicationYear(selected)}
            </small>
            <h3>
              <a target="_blank" rel="noopener noreferrer" href={selected.links.paper}>
                {selected.title} <ArrowUpRight size={15} />
              </a>
            </h3>
            <div className="resources">
              <a
                href={"#topic-" + topic.slug}
                onClick={() => {
                  if (location.hash === "#topic-" + topic.slug)
                    window.dispatchEvent(new HashChangeEvent("hashchange"));
                }}
              >
                View {ordered.length} papers <ArrowRight size={14} />
              </a>
              <CopyBib key={selected.id} paper={selected} />
            </div>
          </div>
          <div className="map-step">
            <button className="icon" aria-label="Previous paper in this topic" onClick={() => step(-1)}>
              <ChevronLeft size={18} />
            </button>
            <span>
              {index + 1} / {ordered.length}
            </span>
            <button className="icon" aria-label="Next paper in this topic" onClick={() => step(1)}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
