import { createContext, useContext, useEffect, useRef } from "react";
export const Tour = createContext(false);
// Only the mounted demo owns timers. Stop them immediately on manual input.
export function useTour(action: (step: number) => void) {
  const playing = useContext(Tour);
  const fn = useRef(action);
  fn.current = action;
  useEffect(() => {
    if (!playing) return;
    const timers = [1200, 2500, 3720].map((delay, i) => setTimeout(() => fn.current(i), delay));
    return () => timers.forEach(clearTimeout);
  }, [playing]);
}
