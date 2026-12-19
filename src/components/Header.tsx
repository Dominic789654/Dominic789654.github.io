import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Moon, MousePointer2, Play, Sun, X } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import cv from "../assets/cv/XiangLiu_resume_2026_1031.pdf";

const nav = [
  ["about", "Home"],
  ["featured", "Research"],
  ["map", "Map"],
  ["blog", "Blog"],
  ["news", "News"],
  ["publications", "Publications"],
  ["experience", "Experience"],
  ["landscapes", "Landscapes"],
];

export function Header({ enabled, toggle: switchMotion }: { enabled: boolean; toggle: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("about");
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = nav.map(([id]) => document.getElementById(id));
    const update = () => {
      const visible = sections.filter((node) => node && node.getBoundingClientRect().top <= 145);
      const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(atEnd ? "landscapes" : (visible[visible.length - 1]?.id ?? "about"));
    };
    const jump = () => {
      const id = location.hash.slice(1);
      const target = document.getElementById(
        /^(?:topic-.+|full-publications|preprints)$/.test(id) ? "publications" : id,
      );
      if (target) target.scrollIntoView({ behavior: "instant" });
    };
    const frame = requestAnimationFrame(() => {
      jump();
      update();
    });
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <header
      className="mast"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="wrap bar">
        <a className="brand" href="#about" title="Xiang Liu" onClick={() => setOpen(false)}>
          <img src="./xl.svg" alt="" width="26" height="26" />
          Xiang Liu
        </a>
        <button
          ref={toggle}
          className="menu icon"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="links"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="links" aria-label="Main navigation" className={open ? "open" : ""}>
          {nav.map(([id, label]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="cv" href={cv} target="_blank" rel="noopener noreferrer">
          CV <ArrowUpRight size={16} />
        </a>
        <button
          className="icon motion-toggle"
          onClick={() => {
            setOpen(false);
            switchMotion();
          }}
          aria-label="Live cursors"
          aria-pressed={enabled}
          title={enabled ? "Turn off live cursors (Esc)" : "Build this view with live cursors"}
        >
          {enabled ? <MousePointer2 size={17} fill="currentColor" /> : <Play size={17} />}
        </button>
        <button
          className="icon theme"
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          onClick={toggleTheme}
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={19} />}
        </button>
      </div>
    </header>
  );
}
