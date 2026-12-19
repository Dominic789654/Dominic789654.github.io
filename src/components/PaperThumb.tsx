import { artwork, figures } from "./paperImages";
import { trackOf, type Publication } from "./publicationData";

// Small, non-quantitative illustrations for papers without a bundled figure.
function Motif({ paper }: { paper: Publication }) {
  const { color, slug } = trackOf(paper);
  const elements = Array.from({ length: 15 }, (_, i) => i);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 96"
      fill="none"
      stroke={color}
      strokeWidth="1.3"
      style={{ background: color + "16" }}
    >
      <g transform={`translate(80 48) rotate(${(paper.id % 7) * 6 - 18})`}>
        {elements.map((i) => {
          const a = i - 7;
          switch (slug) {
            case "science":
              return (
                <rect
                  key={i}
                  width="48"
                  height="48"
                  rx="3"
                  x="-24"
                  y="-24"
                  transform={`rotate(${i * 17}) translate(${i * 1.55} 0)`}
                />
              );
            case "inference":
              return <path key={i} d={`M-47 ${a * 3}l47 -18 47 18 -47 18Z`} opacity={0.35 + i * 0.04} />;
            case "memory":
              return <ellipse key={i} rx="44" ry="18" transform={`rotate(${a * 11})`} />;
            case "reasoning":
              return <path key={i} d={`M-78 ${a * 3}Q-41 ${-71 + i * 4} 0 0 T78 ${a * 5}`} />;
            case "training":
              return (
                <rect
                  key={i}
                  x={-42 + 3 * i}
                  y="-25"
                  width="42"
                  height="50"
                  rx="3"
                  transform={`rotate(${a * 5})`}
                />
              );
            case "evaluation":
              return <circle key={i} cx={a * 3} cy={Math.sin(i * 0.45) * 12} r={21 + a * 1.1} />;
            case "applications":
              return <path key={i} d={`M${a * 5} 33 l-14 -30 14 -36 14 36Z`} opacity={0.4 + i * 0.04} />;
          }
        })}
      </g>
    </svg>
  );
}

export function PaperThumb({ paper }: { paper: Publication }) {
  const source = artwork[paper.id] || figures[paper.id];
  const kind = paper.id === 51 ? "hero" : figures[paper.id] ? "diagram" : "illustration";
  return (
    <span className={"paper-thumb " + kind} aria-hidden="true">
      {source ? <img src={source} decoding="async" loading="lazy" alt="" /> : <Motif paper={paper} />}
    </span>
  );
}
