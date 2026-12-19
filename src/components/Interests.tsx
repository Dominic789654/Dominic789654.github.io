import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, LayoutGrid, X } from "lucide-react";
import brooklynSunset from "../assets/images/photos/brooklyn-sunset.webp";
import laJolla from "../assets/images/photos/la-jolla.webp";
import erhai from "../assets/images/photos/erhai.webp";
import pigeonPoint from "../assets/images/photos/pigeon-point.webp";
import summerRidges from "../assets/images/photos/summer-ridges.webp";
import bearMountain from "../assets/images/photos/bear-mountain.webp";
import "./life.css";

type Scene = { title: string; art: string; alt: string; caption?: string };
type View = "album" | "photo" | null;

const scenes: Scene[] = [
  {
    title: "Brooklyn Bridge",
    caption: "New York · Aug 2025",
    alt: "Sunset behind the Brooklyn Bridge cables and the Manhattan skyline",
    art: brooklynSunset,
  },
  {
    title: "La Jolla",
    caption: "California · Dec 2025",
    alt: "Orange twilight above the Pacific and waves breaking over the rocks at La Jolla",
    art: laJolla,
  },
  {
    title: "Erhai Lake",
    caption: "Dali · Apr 2026",
    alt: "Sunbeams through dark clouds over the lake and distant mountains in Dali",
    art: erhai,
  },
  {
    title: "Pigeon Point Lighthouse",
    caption: "California · Dec 2025",
    alt: "A white lighthouse and windswept trees over a rocky stretch of the California coast",
    art: pigeonPoint,
  },
  {
    title: "Summer Ridges",
    caption: "Jun 2023",
    alt: "Folded green ridges and pale blossoms in the evening light",
    art: summerRidges,
  },
  {
    title: "Bear Mountain",
    caption: "New York · Oct 2025",
    alt: "The Manhattan skyline in the haze beyond the autumn hills of Bear Mountain",
    art: bearMountain,
  },
];

const previewCount = 3;
const hasAlbum = scenes.length > previewCount;

export function Interests() {
  const [view, setView] = useState<View>(null);
  const [current, setCurrent] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<[number, number] | null>(null);
  const selectedThumb = useRef<HTMLButtonElement>(null);
  const returnTile = useRef<number | null>(null);
  const albumButton = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const active = scenes[current];

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el || !view) return;
    if (!el.open) el.showModal();
    el.scrollTop = 0;
    if (view === "album") {
      const previous = returnTile.current;
      const tile =
        previous === null ? null : el.querySelector<HTMLButtonElement>(`[data-tile="${previous}"]`);
      (tile ?? close.current)?.focus({ preventScroll: true });
      tile?.scrollIntoView({ block: "nearest", behavior: "instant" });
    } else {
      (albumButton.current ?? close.current)?.focus({ preventScroll: true });
    }
  }, [view]);

  useLayoutEffect(() => {
    if (view === "photo")
      selectedThumb.current?.scrollIntoView({
        inline: "nearest",
        block: "nearest",
        behavior: "instant",
      });
  }, [current, view]);

  function openAlbum(back = false) {
    returnTile.current = back ? current : null;
    setView("album");
  }

  function show(index: number) {
    setCurrent((index + scenes.length) % scenes.length);
    setView("photo");
  }

  function tile(scene: Scene, i: number) {
    return (
      <button
        type="button"
        key={scene.title}
        data-tile={i}
        aria-label={"View " + scene.title}
        aria-haspopup={view === "album" ? undefined : "dialog"}
        onClick={() => show(i)}
      >
        <span className="landscape-frame">
          <img
            src={scene.art}
            loading="lazy"
            decoding="async"
            width="1200"
            height="800"
            alt={scene.alt}
          />
        </span>
        <span className="landscape-title">{scene.title}</span>
        {scene.caption && <small>{scene.caption}</small>}
      </button>
    );
  }

  return (
    <section id="life" aria-labelledby="landscapes">
      <div className="heading" id="interests">
        <h2 id="landscapes">Landscapes</h2>
        {hasAlbum && (
          <button
            type="button"
            aria-haspopup="dialog"
            className="open-landscapes"
            onClick={() => openAlbum()}
          >
            View all {scenes.length} photos <ArrowRight aria-hidden="true" size={16} />
          </button>
        )}
      </div>
      <div className="postcards" data-single={scenes.length === 1}>
        {scenes.slice(0, previewCount).map(tile)}
      </div>
      <dialog
        className="landscape-dialog"
        data-view={view}
        ref={dialog}
        aria-labelledby="scene-title"
        onClose={() => {
          setView(null);
          swipe.current = null;
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (view !== "photo" || scenes.length < 2 || e.altKey || e.metaKey || e.ctrlKey) return;
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            show(current + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
      >
        {view && (
          <article>
            <div className="album-toolbar">
              {view === "album" ? (
                <div className="album-name">
                  <h3 id="scene-title">Landscapes</h3>
                  <small>{scenes.length} photos</small>
                </div>
              ) : (
                <>
                  {hasAlbum && (
                    <button
                      type="button"
                      ref={albumButton}
                      className="back-album"
                      onClick={() => openAlbum(true)}
                    >
                      <LayoutGrid size={16} aria-hidden="true" /> All photos
                    </button>
                  )}
                  {scenes.length > 1 && (
                    <small className="scene-count">
                      {current + 1} / {scenes.length}
                    </small>
                  )}
                </>
              )}
              <button
                className="icon"
                ref={close}
                aria-label="Close gallery"
                onClick={() => dialog.current?.close()}
              >
                <X size={20} />
              </button>
            </div>
            {view === "album" ? (
              <div className="album-grid">{scenes.map(tile)}</div>
            ) : (
              <>
                <div className="landscape-stage">
                  <img
                    className="scene"
                    key={active.art}
                    src={active.art}
                    alt={active.alt}
                    onTouchStart={(e) => {
                      swipe.current =
                        e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
                    }}
                    onTouchCancel={() => {
                      swipe.current = null;
                    }}
                    onTouchEnd={(e) => {
                      const point = swipe.current;
                      swipe.current = null;
                      if (!point || !e.changedTouches.length || scenes.length < 2) return;
                      const x = e.changedTouches[0].clientX - point[0],
                        y = e.changedTouches[0].clientY - point[1];
                      if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.8)
                        show(current + (x < 0 ? 1 : -1));
                    }}
                  />
                </div>
                <div className="scene-row">
                  <div aria-live="polite" aria-atomic="true">
                    <h3 id="scene-title">{active.title}</h3>
                    {active.caption && <small>{active.caption}</small>}
                  </div>
                  {scenes.length > 1 && (
                    <div className="scene-controls">
                      <button
                        className="icon"
                        aria-label="Previous image"
                        onClick={() => show(current - 1)}
                      >
                        <ChevronLeft size={19} />
                      </button>
                      <button className="icon" aria-label="Next image" onClick={() => show(current + 1)}>
                        <ChevronRight size={19} />
                      </button>
                    </div>
                  )}
                </div>
                {hasAlbum && (
                  <div className="scene-strip" role="group" aria-label="Choose a landscape">
                    {scenes.map((scene, i) => (
                      <button
                        type="button"
                        key={scene.title}
                        aria-label={scene.title}
                        ref={i === current ? selectedThumb : null}
                        aria-pressed={i === current}
                        onClick={() => show(i)}
                      >
                        <img src={scene.art} alt="" decoding="async" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </article>
        )}
      </dialog>
    </section>
  );
}
