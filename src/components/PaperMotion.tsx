import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Maximize2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import type { Publication } from './publicationData';
import { figures } from './paperImages';
import { motionStories } from './motionStories';
import './paperMotion.css';

const PreviewsEnabled = createContext(true);
const Watch = createContext<(paper: Publication) => void>(() => {});
let stopCurrent: (() => void) | undefined;

const media = (kind: 'stills' | 'clips' | 'films', id: number) =>
  './motion/' + kind + '/' + id + (kind === 'stills' ? '.webp' : '.mp4');

export function MotionCover({ id, targeted = false, hero = false }: {
  id: number; targeted?: boolean; hero?: boolean;
}) {
  const enabled = useContext(PreviewsEnabled);
  const host = useRef<HTMLSpanElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const slot = host.current;
    const card = slot?.closest<HTMLElement>('[data-motion-item]');
    if (!slot || !card || !enabled) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    let video: HTMLVideoElement | undefined;
    const stop = () => {
      clearTimeout(timer);
      timer = undefined;
      if (video) {
        video.pause();
        video.remove();
        video.removeAttribute('src');
        video.load();
        video = undefined;
      }
      slot.classList.remove('preview-running');
      if (stopCurrent === stop) stopCurrent = undefined;
    };
    const start = () => {
      if (reduce.matches || document.hidden || document.querySelector('dialog[open]') || timer || video) return;
      stopCurrent?.();
      stopCurrent = stop;
      // No speculative downloads when the pointer crosses a list during scrolling.
      timer = window.setTimeout(() => {
        timer = undefined;
        if (reduce.matches || document.hidden || document.querySelector('dialog[open]')) return stop();
        const clip = document.createElement('video');
        video = clip;
        clip.muted = true;
        clip.defaultMuted = true;
        clip.playsInline = true;
        clip.loop = true;
        clip.setAttribute('aria-hidden', 'true');
        clip.addEventListener('playing', () => {
          if (clip === video) slot.classList.add('preview-running');
        });
        const onFailure = () => { if (clip === video) stop(); };
        clip.addEventListener('error', onFailure);
        clip.src = media('clips', id);
        slot.appendChild(clip);
        clip.play().catch(onFailure);
      }, 105);
    };
    const enter = (event: PointerEvent) => { if (event.pointerType === 'mouse') start(); };
    const focus = (e: FocusEvent) => {
      if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) start();
    };
    const blur = (e: FocusEvent) => {
      if (!(e.relatedTarget instanceof Node) || !card.contains(e.relatedTarget)) stop();
    };
    const offscreen = typeof IntersectionObserver === 'undefined' ? null :
      new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); });
    offscreen?.observe(card);
    card.addEventListener('pointerenter', enter);
    card.addEventListener('pointerleave', stop);
    card.addEventListener('pointercancel', stop);
    card.addEventListener('focusin', focus);
    card.addEventListener('focusout', blur);
    card.addEventListener('click', stop, true);
    reduce.addEventListener('change', stop);
    document.addEventListener('visibilitychange', stop);
    if (targeted) start();
    return () => {
      stop();
      offscreen?.disconnect();
      card.removeEventListener('pointerenter', enter);
      card.removeEventListener('pointerleave', stop);
      card.removeEventListener('pointercancel', stop);
      card.removeEventListener('focusin', focus);
      card.removeEventListener('focusout', blur);
      card.removeEventListener('click', stop, true);
      reduce.removeEventListener('change', stop);
      document.removeEventListener('visibilitychange', stop);
    };
  }, [enabled, id, targeted]);
  return (
    <span className={'motion-cover' + (hero ? ' motion-hero' : '')} aria-hidden="true">
      <span className="motion-slot" ref={host}>
        {failed ? <span className="motion-fallback">{motionStories[id][0]}</span> : <img src={media('stills', id)} alt="" width={640} height={384}
          decoding="async" loading={hero ? 'eager' : 'lazy'} onError={() => setFailed(true)} />}
      </span>
      <span className="motion-cue"><Play size={13} strokeWidth={2} fill="currentColor" /></span>
    </span>
  );
}

export function PaperMovie({ id }: { id: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(true);
  const [silent, setSilent] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const [title, question, explanation] = motionStories[id];
  useEffect(() => {
    const player = video.current!;
    const hide = () => { if (document.hidden) player.pause(); };
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      player.pause();
    };
  }, []);
  function toggle() {
    const el = video.current!;
    if (el.paused) void el.play().catch(() => setPaused(true));
    else el.pause();
  }
  return (
    <div className="paper-movie" ref={stage}>
      {error ? <p>Preview unavailable. {question} {explanation}</p> : <>
        <video ref={video} src={media('films', id)} poster={media('stills', id)}
          muted={silent} autoPlay playsInline aria-label={title + '. ' + question + ' ' + explanation}
          onClick={toggle} onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
          onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
          onError={() => setError(true)} />
        <div className="film-controls">
          <button type="button" onClick={toggle} aria-label={paused ? 'Play animation' : 'Pause animation'}>
            {paused ? <Play size={17}/> : <Pause size={17}/>}
          </button>
          <input aria-label="Animation position" type="range" min="0" step="0.01" max={duration || 1}
            value={time} onChange={e => { video.current!.currentTime = +e.currentTarget.value; setTime(+e.currentTarget.value); }} />
          <span>{Math.floor(time)} / {Math.round(duration)}s</span>
          <button type="button" aria-label={silent ? 'Enable music' : 'Mute music'} onClick={() => setSilent(!silent)}>
            {silent ? <VolumeX size={17}/> : <Volume2 size={17}/>}
          </button>
          <button type="button" aria-label="Toggle full screen" onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else if (stage.current?.requestFullscreen) void stage.current.requestFullscreen();
            else (video.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.();
          }}><Maximize2 size={16}/></button>
        </div>
      </>}
    </div>
  );
}

export function PaperMotionButton({ paper, targeted = false }: { paper: Publication; targeted?: boolean }) {
  const watch = useContext(Watch);
  return (
    <button className="thumb-link motion-trigger" type="button" aria-haspopup="dialog"
      aria-label={'Watch animation for ' + paper.title} onClick={() => watch(paper)}>
      <MotionCover key={paper.id} id={paper.id} targeted={targeted} />
    </button>
  );
}

export function PaperMotionProvider({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [paper, setPaper] = useState<Publication | null>(null);
  const [showFigure, setShowFigure] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (paper && el && !el.open) {
      el.showModal();
      el.scrollTop = 0;
    }
  }, [paper]);
  return (
    <PreviewsEnabled.Provider value={enabled}>
      <Watch.Provider value={p => {
        stopCurrent?.();
        setShowFigure(false);
        setPaper(p);
      }}>{children}</Watch.Provider>
      <dialog ref={ref} className="film-dialog" aria-labelledby="film-title"
        onClose={() => setPaper(null)}
        onClick={e => { if (e.target === e.currentTarget) ref.current?.close(); }}>
        {paper && <article>
          <div className="heading">
            <small>{paper.venue}</small>
            <button className="icon" aria-label="Close animation" onClick={() => ref.current?.close()}><X/></button>
          </div>
          <h2 id="film-title">{paper.title}</h2>
          <p>{motionStories[paper.id][2]}</p>
          {figures[paper.id] && <div className="mix-selector" role="group" aria-label="Paper views">
            <button aria-pressed={!showFigure} onClick={() => setShowFigure(false)}>Animation</button>
            <button aria-pressed={showFigure} onClick={() => setShowFigure(true)}>Paper figure</button>
          </div>}
          {showFigure ? <img src={figures[paper.id]} alt={paper.title + ' figure'} /> : <PaperMovie id={paper.id}/>}
          <div className="resources">
            <a href={paper.links.paper} target="_blank" rel="noopener noreferrer">Read paper <ArrowUpRight size={15} /></a>
            <a href={media('films',paper.id)} download={motionStories[paper.id][0]+'.mp4'}>Download animation</a>
          </div>
        </article>}
      </dialog>
    </PreviewsEnabled.Provider>
  );
}
