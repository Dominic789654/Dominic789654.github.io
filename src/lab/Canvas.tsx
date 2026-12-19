import { useLayoutEffect, useRef } from "react";
export type Frame = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  p: number;
  mx: number;
  my: number;
  event: "rest" | "move" | "press" | "leave";
  time: number;
  reduced: boolean;
};
import { clamp } from "./math";
export function Canvas({
  draw,
  label,
  click,
  duration = 750,
  disableMove = false,
}: {
  draw: (f: Frame) => void;
  label: string;
  click?: (x: number, y: number) => void;
  duration?: number;
  disableMove?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(draw);
  drawing.current = draw;
  const start = useRef<() => void>();
  useLayoutEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    let raf = 0,
      active = true;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const f: Frame = { ctx, w: 0, h: 0, p: 1, mx: 0.55, my: 0.48, event: "rest", time: 0, reduced };
    let since = 0;
    const render = (now: number) => {
      raf = 0;
      if (!active || !f.h || !f.w) return;
      f.time = now;
      f.p = reduced ? 1 : clamp((now - since) / duration);
      ctx.clearRect(0, 0, f.w, f.h);
      ctx.save();
      drawing.current(f);
      ctx.restore();
      if (f.p < 1) raf = requestAnimationFrame(render);
    };
    const restart = () => {
      since = performance.now();
      if (!raf) raf = requestAnimationFrame(render);
    };
    start.current = restart;
    const resize = () => {
      const w = c.clientWidth,
        h = c.clientHeight;
      if (!w || !h || (w === f.w && h === f.h)) return;
      const scale = Math.min(devicePixelRatio || 1, 2);
      c.width = w * scale;
      c.height = h * scale;
      f.w = w;
      f.h = h;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      f.event = "rest";
      restart();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    resize();
    const input = (e: PointerEvent) => {
      if (!active || disableMove || (e.type === "pointermove" && reduced)) return;
      const r = c.getBoundingClientRect();
      f.mx = clamp((e.clientX - r.left) / r.width);
      f.my = clamp((e.clientY - r.top) / r.height);
      f.event = e.type === "pointerdown" ? "press" : e.type === "pointerleave" ? "leave" : "move";
      restart();
    };
    for (const k of ["pointermove", "pointerdown", "pointerleave"] as const)
      c.addEventListener(k, input);
    return () => {
      active = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      for (const k of ["pointermove", "pointerdown", "pointerleave"] as const)
        c.removeEventListener(k, input);
    };
  }, [duration, disableMove]);
  useLayoutEffect(() => {
    start.current?.();
  }, [draw]);
  return (
    <canvas
      ref={ref}
      role={click ? "button" : "img"}
      tabIndex={click ? 0 : undefined}
      aria-label={label}
      onKeyDown={(e) => {
        if (click && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          click(0.5, 0.5);
        }
      }}
      onClick={(e) => {
        if (!click) return;
        const r = e.currentTarget.getBoundingClientRect();
        click(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height));
      }}
    />
  );
}
