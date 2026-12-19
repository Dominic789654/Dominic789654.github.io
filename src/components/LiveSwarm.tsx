import { useLayoutEffect, useRef } from "react";
import { animateProfile } from "./animateProfile";

export function LiveSwarm({ stop }: { stop: () => void }) {
  const overlay = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (!overlay.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const escape = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !document.querySelector("dialog[open],nav.open") &&
        !(event.target instanceof HTMLInputElement)
      )
        stop();
    };
    const onReduce = () => {
      if (reduce.matches) stop();
    };
    reduce.addEventListener("change", onReduce);
    window.addEventListener("keydown", escape, true);
    const clean = animateProfile(overlay.current, stop);
    return () => {
      clean?.();
      reduce.removeEventListener("change", onReduce);
      window.removeEventListener("keydown", escape, true);
    };
  }, [stop]);
  return <canvas className="live-swarm" ref={overlay} aria-hidden="true" />;
}
