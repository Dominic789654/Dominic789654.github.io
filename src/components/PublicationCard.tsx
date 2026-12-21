import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useCitations } from "../contexts/CitationContext";
import { getCitationCountForPaper } from "../contexts/citationUtils";
import { entryFor, publicationYear } from "./catalog";
import type { Publication } from "./publicationData";
import { PaperMotionButton } from "./PaperMotion";
import { motionStories } from "./motionStories";
import { PaperThumb } from "./PaperThumb";

const resources = {
  paper: "Paper",
  code: "Code",
  project: "Project",
  dataset: "Dataset",
  blog: "Blog",
  x: "X",
};

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Some browsers disable the async clipboard for a local file.
    const previous = document.activeElement;
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none;font-size:16px";
    document.body.appendChild(field);
    try {
      field.focus({ preventScroll: true });
      field.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    }
  }
}

export function CopyBib({ paper }: { paper: Publication }) {
  const [status, setStatus] = useState<"ready" | "copied" | "manual">("ready");
  const field = useRef<HTMLTextAreaElement>(null);
  const bib = entryFor(paper)?.bib;
  useEffect(() => {
    if (status === "manual") field.current?.select();
    if (status !== "copied") return;
    const timer = setTimeout(() => setStatus("ready"), 2000);
    return () => clearTimeout(timer);
  }, [status]);
  if (!bib) return null;
  return (
    <>
      <button
        type="button"
        className="copy-bib"
        title="Copy BibTeX"
        onClick={async () => {
          if (status === "manual") {
            setStatus("ready");
            return;
          }
          setStatus((await copyText(bib)) ? "copied" : "manual");
        }}
      >
        {status === "copied" ? <Check aria-hidden size={14} /> : <Copy aria-hidden size={14} />}
        <span role="status">
          {status === "copied" ? "Copied" : status === "manual" ? "Close BibTeX" : "Copy BibTeX"}
        </span>
      </button>
      {status === "manual" && (
        <label className="manual-copy">
          Copy the selected BibTeX with ⌘C or Ctrl+C.
          <textarea
            ref={field}
            readOnly
            rows={6}
            value={bib}
            onFocus={(e) => e.currentTarget.select()}
          />
        </label>
      )}
    </>
  );
}

export function PublicationCard({ publication: item }: { publication: Publication }) {
  const { paperCitations, date } = useCitations();
  const count = getCitationCountForPaper(paperCitations, item.title);
  return (
    <article className="pub" data-motion-item="" id={`paper-${item.id}`}>
      {motionStories[item.id] ? <PaperMotionButton paper={item} /> : (
      <a className="thumb-link" href={item.links.paper} aria-label={`Read ${item.title}`} tabIndex={-1}>
        <PaperThumb paper={item} />
      </a>)}
      <div className="venue">
        {item.venue}
        {item.venue === "arXiv preprint" && publicationYear(item) ? " · " + publicationYear(item) : ""}
        {date && count !== undefined && count > 0 && (
          <small title={`Google Scholar · ${date}`}>
            {count} citation{count === 1 ? "" : "s"}
          </small>
        )}
      </div>
      <h3>
        <a href={item.links.paper}>{item.title}</a>
      </h3>
      <p>
        {item.authors
          .split(/(Xiang Liu)/)
          .map((s, i) => (s === "Xiang Liu" ? <strong key={i}>{s}</strong> : s))}
      </p>
      <div className="resources">
        {(Object.keys(resources) as (keyof typeof resources)[]).map(
          (k) =>
            item.links[k] && (
              <a key={k} href={item.links[k]}>
                {resources[k]}
              </a>
            ),
        )}
        <CopyBib paper={item} />
      </div>
    </article>
  );
}
