import { useLayoutEffect, useRef, useState } from "react";
import { Canvas } from "./Canvas";
import { smooth, mix } from "./math";
export function Signature({ enabled }: { enabled: boolean }) {
  const button = useRef<HTMLButtonElement>(null);
  const [tick, start] = useState(0);
  const coords = useRef<[number, number][]>([]);
  useLayoutEffect(() => {
    if (!enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const heading = button.current?.parentElement;
    if (!heading) return;
    let timer = 0;
    const check = () => {
      clearTimeout(timer);
      if (!heading.hasAttribute("data-composing"))
        timer = window.setTimeout(() => {
          if (window.scrollY < 75) start((k) => k + 1);
        }, 300);
    };
    const observer = new MutationObserver(check);
    observer.observe(heading, { attributes: true, attributeFilter: ["data-composing"] });
    check();
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [enabled]);
  return (
    <button
      ref={button}
      aria-label="Xiang Liu — click to replay particle signature"
      className="fx-signature"
      title="Replay particle signature"
      onClick={() => enabled && start(tick + 1)}
    >
      Xiang Liu
      {enabled && tick > 0 && (
        <Canvas
          key={tick}
          disableMove
          duration={2200}
          label="Particle signature"
          draw={({ w, h, ctx: g, p, reduced }) => {
            if (reduced || p >= 1) return;
            if (!coords.current.length) {
              const c = document.createElement("canvas");
              c.width = w;
              c.height = h;
              const s = c.getContext("2d")!;
              const css = getComputedStyle(button.current!);
              s.font = `${css.fontWeight} ${css.fontSize} Inter, sans-serif`;
              s.letterSpacing = css.letterSpacing;
              s.textBaseline = "middle";
              s.fillText("Xiang Liu", 0, h / 2);
              const data = s.getImageData(0, 0, w, h).data;
              for (let i = 0; i < w; i += 2)
                for (let j = 0; j < h; j += 2)
                  if (data[(j * w + i) * 4 + 3] > 98) coords.current.push([i, j]);
            }
            const progress = smooth(p * 1.88);
            const opacity = smooth(p * 9) * (1 - smooth((p - 0.74) / 0.26));
            g.globalAlpha = opacity;
            g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--surface");
            g.fillRect(0, 0, w, h);
            for (const [i, [x, y]] of coords.current.entries()) {
              const u = mix((((i * 81) % 97) / 97) * w, x, progress),
                v = mix((((i * 47) % 101) / 101) * h, y, progress);
              g.fillStyle = ["#287af7", "#0aa783", "#974bfd", "#ec6a38"][i % 4];
              g.beginPath();
              g.moveTo(u, v);
              g.lineTo(u + 1, v + mix(4, 1.62, progress));
              g.lineTo(u + mix(4, 1.7, progress), v);
              g.fill();
            }
          }}
        />
      )}
    </button>
  );
}
