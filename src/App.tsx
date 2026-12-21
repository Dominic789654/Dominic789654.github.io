import { useState, useCallback } from "react";
import { PaperMotionProvider } from "./components/PaperMotion";
import { LiveSwarm } from "./components/LiveSwarm";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CitationProvider } from "./contexts/CitationContext";
import { Header } from "./components/Header";
import { About } from "./components/About";
import { News } from "./components/News";
import { Blog } from "./components/Blog";
import { ResearchMap } from "./components/ResearchMap";
import { Research } from "./components/Research";
import { FeaturedPapers } from "./components/FeaturedPapers";
import { Publications } from "./components/Publications";
import { Experience } from "./components/Experience";
import { Awards } from "./components/Awards";
import { Service } from "./components/Service";
import { Interests } from "./components/Interests";
import { Footer } from "./components/Footer";
import "./lab/lab.css";

function initialMotion() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const mode = new URLSearchParams(location.search).get("motion");
  if (mode === "off" || mode === "play") return mode === "play";
  try {
    return localStorage.getItem("xl-motion") !== "off";
  } catch {
    return true;
  }
}

export default function App() {
  const [playing, setPlaying] = useState(initialMotion);
  const setMotion = useCallback((enabled: boolean) => {
    setPlaying(enabled);
    try {
      localStorage.setItem("xl-motion", enabled ? "on" : "off");
    } catch {
      /* optional */
    }
  }, []);
  const stop = useCallback(() => setMotion(false), [setMotion]);
  return (
    <ThemeProvider>
      <CitationProvider>
        <Header enabled={playing} toggle={() => setMotion(!playing)} />
        <PaperMotionProvider enabled={playing}>
        <main className="wrap" id="main">
          <About interactive={playing} />
          <FeaturedPapers />
          <ResearchMap motion={playing} />
          <Blog />
          <News />
          <Publications />
          <Research />
          <Experience />
          <Awards />
          <Service />
          <Interests />
        </main>
        </PaperMotionProvider>
        <Footer />
        {playing && <LiveSwarm stop={stop} />}
      </CitationProvider>
    </ThemeProvider>
  );
}
