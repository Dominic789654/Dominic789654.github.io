import spuBanner from "../assets/images/papers/spu-banner.webp";
import spuVisual from "../assets/images/papers/spu-hero.webp";
import unipat from "../assets/images/profile/unipat.svg";
import "./spotlight.css";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Maximize2, X } from "lucide-react";
import { projects } from "../lab/papers";
import { Experiment, Mosaic } from "../lab/Experiments";
import { covers } from "./paperImages";
export function FeaturedPapers() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const selected = projects[index];
  const [poster, setPoster] = useState(false);
  const [experiment, setExperiment] = useState(false);
  const [open, setOpen] = useState(false);
  const [transition, setTransition] = useState<boolean | null>(null);
  const selectView = (cover: boolean) => {
    setPoster(false);
    if (index !== 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTransition(null);
      setExperiment(cover);
    } else {
      setTransition(cover === experiment ? null : cover);
    }
  };
  const showProject = (i: number) => {
    setIndex(i);
    setPoster(false);
    setTransition(null);
    setExperiment(true);
    setOpen(true);
    dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
  };
  return (
    <section id="featured">
      <div className="heading">
        <h2>Selected research</h2>
        <a href="#publications">
          Publications <ArrowRight size={16} />
        </a>
      </div>
      <article id="spu" aria-labelledby="spu-title">
        <div className="spu-copy">
          <div className="spu-byline">
            <a href="https://www.unipat.ai/" target="_blank" rel="noopener noreferrer">
              <img src={unipat} width="22" height="22" alt="" />
              UniPat AI
            </a>
            <span>Co-first author · Preprint</span>
          </div>
          <h3 id="spu-title">{projects[0].name}</h3>
          <p>
            We ask AI agents to rank experimental outcomes, then compare their predictions with lab
            measurements across 116 tasks.
          </p>
          <div className="spu-actions">
            {projects[0].links.map(([label, url]) => (
              <a href={url} key={label} target="_blank" rel="noopener noreferrer">
                {label}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="spu-image"
          onClick={() => showProject(0)}
          aria-haspopup="dialog"
          aria-label="View SPU cover and paper figure"
        >
          <img
            src={spuVisual}
            width="998"
            height="906"
            alt="Science Prediction Universe"
            decoding="async"
          />
          <span className="view-label">
            <Maximize2 size={13} aria-hidden="true" /> View cover & figure
          </span>
        </button>
      </article>
      <div className="projects">
        {projects.slice(1).map((paper, i) => (
          <button
            type="button"
            key={paper.name}
            aria-haspopup="dialog"
            onClick={() => showProject(i + 1)}
          >
            <img className="cover" src={covers[i]} alt="" width="1200" height="720" decoding="async" />
            <span className="project-caption">
              <strong>{paper.name}</strong>
              <ArrowUpRight aria-hidden="true" size={16} />
            </span>
            <small>{paper.venue}</small>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        onClose={() => {
          setTransition(null);
          setOpen(false);
        }}
        aria-labelledby="project-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <article>
          <div className="heading">
            <small>{selected.venue}</small>
            <button className="icon" aria-label="Close project" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <h2 id="project-title">{selected.name}</h2>
          <p>{selected.summary}</p>
          <div className="mix-selector" role="group" aria-label="Project views">
            {index !== 0 && (
              <button aria-pressed={poster} onClick={() => setPoster(true)}>
                Project cover
              </button>
            )}
            <button
              aria-pressed={!poster && (transition ?? experiment)}
              onClick={() => selectView(true)}
            >
              {index === 0 ? "Project cover" : "Interactive demo"}
            </button>
            <button
              aria-pressed={!poster && !(transition ?? experiment)}
              onClick={() => selectView(false)}
            >
              Paper figure
            </button>
          </div>
          {index === 0 ? (
            <button
              className="figure-view"
              type="button"
              onClick={() => selectView(!(transition ?? experiment))}
              aria-label={experiment ? "Show SPU paper figure" : "Show SPU project cover"}
            >
              {experiment ? (
                <img
                  className="spu-banner"
                  src={spuBanner}
                  width="1880"
                  height="800"
                  alt="Science Prediction Universe · UniPat AI"
                />
              ) : (
                <img
                  alt="Science Prediction Universe paper figure"
                  src={selected.figure}
                  width="1800"
                  height="1227"
                />
              )}
              {transition !== null && (
                <Mosaic
                  key={String(transition)}
                  index={0}
                  midpoint={() => setExperiment(transition)}
                  done={() => {
                    setExperiment(transition);
                    setTransition(null);
                  }}
                />
              )}
            </button>
          ) : poster ? (
            <img
              className="art-poster"
              src={covers[index - 1]}
              alt={selected.name + " cover illustration"}
            />
          ) : experiment ? (
            open && <Experiment n={index} />
          ) : (
            <img alt={`${selected.name} paper figure`} src={selected.figure} />
          )}
          <div className="resources">
            {selected.links.map(([label, url]) => (
              <a href={url} key={label} target="_blank" rel="noopener noreferrer">
                {label}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </article>
      </dialog>
    </section>
  );
}
