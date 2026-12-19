import { useState, type CSSProperties } from "react";
import { clamp } from "./math";
import { useTour } from "./tour";
import avatar from "../assets/images/profile/avatar.jpeg";

export function Foil({ compact = false }: { compact?: boolean }) {
  const [lit, light] = useState(false);
  const [loc, position] = useState([0.33, 0.35]);
  useTour((i) =>
    position(
      [
        [0.84, 0.7],
        [0.18, 0.58],
        [0.55, 0.15],
      ][i],
    ),
  );
  const card = (
    <button
      className={"glass" + (compact ? " compact-photo" : "")}
      aria-label="Portrait of Xiang Liu — tap to shift light reflection"
      style={
        {
          "--shine-x": `${loc[0] * 100}%`,
          "--shine-y": `${loc[1] * 100}%`,
          "--tilt-x": `${(loc[0] - 0.5) * 23}deg`,
          "--tilt-y": `${(0.5 - loc[1]) * 18}deg`,
        } as CSSProperties
      }
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        position([clamp((e.clientX - r.x) / r.width), clamp((e.clientY - r.y) / r.height)]);
      }}
      onPointerLeave={() => position([0.35, 0.28])}
      onClick={() => {
        position(lit ? [0.17, 0.33] : [0.83, 0.69]);
        light(!lit);
      }}
    >
      <img src={avatar} alt="Xiang Liu" />
      {!compact && (
        <>
          <span className="foil-top">
            UNIPAT AI <span> / </span> HKUST(GZ)
          </span>
          <span className="foil-text">
            Xiang Liu <em>刘翔</em>
            <small>AI for Scientific Discovery</small>
          </span>
          <span className="foil-tag">XL</span>
        </>
      )}
    </button>
  );
  return compact ? (
    <div className="portrait photo-wrap">{card}</div>
  ) : (
    <div className="fx-card hologram">{card}</div>
  );
}
