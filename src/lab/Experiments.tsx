import { useRef, useState } from "react";
import { Canvas } from "./Canvas";
import { clamp, mix, smooth } from "./math";
import { useTour } from "./tour";
import { projects, names } from "./papers";
import spuBanner from "../assets/images/papers/spu-banner.webp";
import { RotateCcw } from "lucide-react";
export function Experiment({ n }: { n: number }) {
  return <div className="experiments">{[<SPU />, <Cache />, <Reasoning />, <Memory />][n]}</div>;
}
export function PixelSwap({ single = false }: { single?: boolean }) {
  const [id, setId] = useState(single ? -1 : 0);
  const [next, setNext] = useState<number | null>(null);
  const [pulse, setPulse] = useState(0);
  const [pinned, setPinned] = useState(false);
  const move = (i: number) => {
    if (i === id && next === null) return;
    setPulse((x) => x + 1);
    setNext(i);
  };
  useTour((i) => move(single ? [0, -1, 0][i] : i + 1));
  const current = id < 0 ? 0 : id;
  return (
    <div className="fx-card pixel-card">
      <div className="fx-heading">
        <strong>{single ? "Science Prediction Universe" : projects[current].name}</strong>
        <small>{single ? "UniPat AI" : projects[current].venue}</small>
      </div>
      <button
        className={"fx-field pixel-stage" + (id === -1 ? " show-banner" : "")}
        aria-label={single ? "Toggle project cover and paper figure" : "Switch paper figure"}
        onPointerEnter={(e) => {
          if (single && e.pointerType === "mouse" && !pinned) move(0);
        }}
        onPointerLeave={(e) => {
          if (single && e.pointerType === "mouse" && !pinned) move(-1);
        }}
        onClick={() => {
          if (single) {
            const lock = !pinned;
            setPinned(lock);
            move(lock ? 0 : -1);
          } else move(((next ?? id) + 1) % 4);
        }}
      >
        {id === -1 ? (
          <img
            className="spu-banner"
            src={spuBanner}
            alt="Science Prediction Universe · UniPat AI"
            width="1880"
            height="800"
          />
        ) : (
          <img src={projects[current].figure} alt={projects[current].name + " paper figure"} />
        )}

        {next !== null && (
          <Mosaic
            key={pulse}
            index={Math.max(next, 0)}
            midpoint={() => setId(next)}
            done={() => {
              setId(next);
              setNext(null);
            }}
          />
        )}
      </button>
      <div className="fx-controls">
        {single ? (
          <>
            <span>UniPat AI · arXiv</span>
            <button
              onClick={() => {
                const goal = (next ?? id) === -1 ? 0 : -1;
                setPinned(goal === 0);
                move(goal);
              }}
            >
              {(next ?? id) === -1 ? "Show figure" : "Show cover"}
            </button>
          </>
        ) : (
          names.map((k, i) => (
            <button key={k} aria-pressed={(next ?? id) === i} onClick={() => move(i)}>
              {k}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
export function Mosaic({
  index,
  midpoint,
  done,
}: {
  index: number;
  midpoint: () => void;
  done: () => void;
}) {
  const started = useRef(0),
    hit = useRef(false);
  return (
    <Canvas
      disableMove
      label="Pixel dissolve transition"
      duration={800}
      draw={({ ctx: g, w, h, time, reduced }) => {
        started.current ||= time;
        const p = reduced ? 1 : clamp((time - started.current) / 640);
        if (p >= 0.5 && !hit.current) {
          hit.current = true;
          midpoint();
        }
        if (p >= 1) {
          done();
          return;
        }
        const cell = Math.max(10, Math.round(w / 40));
        for (let x = 0; x < w; x += cell)
          for (let y = 0; y < h; y += cell) {
            const a = (Math.sin(x * 27.3 + y * 8.1) + 1) / 2;
            const d = (Math.hypot(x, y) / Math.hypot(w, h)) * 0.5 + a * 0.23;
            const q = p < 0.5 ? smooth((p * 2 - d) / 0.26) : 1 - smooth((p * 2 - 1 - d) / 0.26);
            if (q === 0) continue;
            const s = (cell + 1.5) * q;
            g.fillStyle = `hsl(${[217, 166, 23, 263][index] + 16 * a} 75% ${37 + a * 26}%)`;
            g.fillRect(x + (cell - s) / 2, y + (cell - s) / 2, s, s);
          }
      }}
    />
  );
}
function SPU() {
  return <PixelSwap single />;
}
const order = [1, 6, 3, 8, 4, 7, 2, 5];
export function Cache({ explode = false }: { explode?: boolean }) {
  const [amount, setAmount] = useState(explode ? 54 : 5);
  const value = useRef(amount),
    before = useRef(amount);
  const change = (n: number) => {
    before.current = value.current;
    setAmount(n);
  };
  useTour((i) => change(explode ? [0, 96, 40][i] : [2, 8, 4][i]));
  return (
    <div className="fx-card cache">
      <div className="fx-heading">
        <strong>{explode ? "KV Cache" : "ChunkKV"}</strong>
        <small>{explode ? "LAYER VIEW" : "GROUPED RETENTION DEMO"}</small>
      </div>
      <div className="fx-field">
        <Canvas
          duration={300}
          label="Multi-layer KV cache and retained token chunks"
          click={() => change(explode ? (amount >= 78 ? 0 : amount + 25) : (amount % 8) + 1)}
          draw={({ ctx: g, w, h, p, mx, event }) => {
            const n = (value.current = mix(before.current, amount, smooth(p)));
            if (p === 1) before.current = amount;
            const kept = explode ? 8 : n;
            const blocks = explode ? 4 : 3;
            const yaw = 0.77 + (event === "move" || event === "press" ? (mx - 0.5) * 0.88 : 0),
              cs = Math.cos(yaw),
              sn = Math.sin(yaw);
            const unit = Math.min(w / 13.7, h / 9.3),
              step = unit * (explode ? 0.32 + (1.03 * n) / 100 : 1.27),
              depth = unit * 0.24;
            const project = (x: number, y: number, z: number) => [
              w / 2 + ((x - 4) * cs - (y - 4) * sn) * unit,
              h * 0.5 +
                ((x - 4) * sn + (y - 4) * cs) * unit * 0.38 +
                (blocks * 0.5 - z - 0.5) * step -
                depth * 0.45,
            ];
            const face = (coords: number[][], color: string) => {
              g.fillStyle = color;
              g.beginPath();
              coords.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
              g.closePath();
              g.fill();
            };
            for (let z = 0; z < blocks; z++)
              for (let j = 0; j < 8; j++)
                for (let i = 0; i < 8; i++) {
                  const k = clamp(kept - order[i] + 1),
                    lift = explode ? 0 : (1 - k) * 0.2;
                  const a = project(i, j, z + lift),
                    b = project(i + 0.93, j, z + lift),
                    c = project(i + 0.93, j + 0.93, z + lift),
                    d = project(i, j + 0.93, z + lift),
                    down = ([x, y]: number[]) => [x, y + depth];
                  const hue = explode ? 198 + z * 12 : 158 + z * 15,
                    light = 37 + ((i * 37 + j * 13) % 12) + z * 3;
                  g.globalAlpha = 0.07 + k * 0.93;
                  face([d, c, down(c), down(d)], `hsl(${hue} 59% ${light - 14}%)`);
                  face([b, c, down(c), down(b)], `hsl(${hue} 64% ${light - 23}%)`);
                  face([a, b, c, d], `hsl(${hue} 67% ${light + 7}%)`);
                }
          }}
        />
      </div>
      <div className="fx-controls">
        <label>
          {explode ? "Layer spacing" : "Chunks kept"} <b>{explode ? amount + "%" : amount + " / 8"}</b>
        </label>
        <input
          aria-label={explode ? "Layer spacing" : "Chunks kept"}
          type="range"
          min={explode ? 0 : 1}
          max={explode ? 100 : 8}
          value={amount}
          onChange={(e) => change(+e.target.value)}
        />
      </div>
    </div>
  );
}
function Reasoning() {
  const [level, adjust] = useState(65);
  const n = useRef(level),
    old = useRef(level);
  useTour((i) => {
    old.current = n.current;
    adjust([12, 91, 45][i]);
  });
  const percent = (v: number) => Math.round(12 + v * 0.84);
  return (
    <div className="fx-card adaptive">
      <div className="fx-heading">
        <strong>DiffAdapt</strong>
        <small>ILLUSTRATIVE BUDGET · NOT MEASURED</small>
      </div>
      <div className="fx-field">
        <Canvas
          disableMove
          duration={420}
          label="Fixed budget stays constant while adaptive budget scales with question difficulty"
          draw={({ ctx: g, w, h, p }) => {
            const f = (n.current = mix(old.current, level, smooth(p)));
            const left = w * 0.08,
              right = w * 0.92,
              mid = left + ((right - left) * percent(f)) / 100;
            const y = h * 0.39;
            g.save();
            g.beginPath();
            g.rect(left, 0, right - left, y * 2);
            g.clip();
            for (let i = 0; i < 33; i++) {
              const t = i / 32;
              g.beginPath();
              for (let x = left; x < right; x += 1.4) {
                const a = (x - left) / (right - left);
                const spread = (f * 0.002 + 0.08) * h * Math.sin(Math.PI * a);
                const wave =
                  y +
                  spread * Math.sin((a * 1.9 + t * 0.77) * Math.PI + f * 0.031) * (0.7 + 0.3 * t) +
                  (t - 0.5) * h * 0.1;
                g.lineTo(x, wave);
              }
              g.strokeStyle = `hsla(${9 + t * 29},86%,${47 + t * 16}%,.78)`;
              g.lineWidth = 1.2;
              g.stroke();
            }
            g.restore();
            g.strokeStyle = "#c45228";
            g.setLineDash([2, 3]);
            g.beginPath();
            g.moveTo(mid, h * 0.07);
            g.lineTo(mid, h * 0.81);
            g.stroke();
            g.setLineDash([]);
            const bars = [
              ["Fixed budget", 50, "#aa9b8e"],
              ["Adaptive budget", percent(f), "#f06b32"],
            ] as const;
            bars.forEach(([title, end, color], j) => {
              const y0 = h * (0.7 + j * 0.19);
              g.textBaseline = "bottom";
              g.font = "500 13px Inter, sans-serif";
              g.fillStyle = "#49382b";
              g.fillText(title, left, y0 - 6);
              g.textAlign = "right";
              g.fillText(end + "%", right, y0 - 6);
              g.textAlign = "left";
              for (let i = 0; i < 50; i++) {
                const unit = (right - left) / 50;
                g.fillStyle = i < end / 2 ? color : "#eadfd2";
                g.fillRect(left + i * unit, y0, unit * 0.7, Math.min(19, h * 0.062));
              }
            });
          }}
        />
      </div>
      <div className="fx-controls">
        <label>
          Question difficulty <b>{level < 35 ? "Easy" : level < 67 ? "Medium" : "Hard"}</b>
        </label>
        <input
          type="range"
          aria-label="Question difficulty"
          min="0"
          max="100"
          value={level}
          onChange={(e) => {
            old.current = n.current;
            adjust(+e.target.value);
          }}
        />
      </div>
    </div>
  );
}
const points = Array.from({ length: 38 }, (_, i) => {
  const phi = i * 2.39996,
    r = Math.sqrt((i + 0.3) / 38) * 0.45;
  return [0.5 + r * Math.cos(phi), 0.5 + r * Math.sin(phi)];
});
function Memory() {
  const [chain, setChain] = useState([2, 10, 5]);
  const [beat, setBeat] = useState(0);
  useTour((i) => fire([8, 17, 24][i]));
  const fire = (i: number) => {
    setChain((a) => [...a.filter((x) => x !== i), i].slice(-7));
    setBeat((b) => b + 1);
  };
  return (
    <div className="fx-card mem">
      <div className="fx-heading">
        <strong>δ-mem</strong>
        <small>ILLUSTRATIVE UPDATE · NOT MEASURED</small>
      </div>
      <div className="fx-field">
        <Canvas
          duration={1560}
          disableMove
          label="Memory nodes and spreading pulse; click to select a node"
          click={(x, y) => {
            let pick = 0,
              d = Infinity;
            points.forEach(([a, b], i) => {
              const k = (x - a) ** 2 + (y - b) ** 2;
              if (k < d) {
                d = k;
                pick = i;
              }
            });
            fire(pick);
          }}
          draw={({ ctx: g, w, h, p }) => {
            const selected = chain[chain.length - 1];
            const [x0, y0] = points[selected];
            const pixel = (n: number) => [points[n][0] * w, points[n][1] * h];
            function edge(i: number, j: number, color: string, thick: number, t = 1) {
              const [x, y] = pixel(i),
                [u, v] = pixel(j);
              g.strokeStyle = color;
              g.lineWidth = thick;
              g.beginPath();
              g.moveTo(x, y);
              g.lineTo(mix(x, u, t), mix(y, v, t));
              g.stroke();
            }
            points.forEach(([x, y], i) => {
              for (let j = 0; j < i; j++)
                if (Math.hypot(points[j][0] - x, points[j][1] - y) < 0.226)
                  edge(i, j, "#9d9aff4a", 0.85);
            });
            chain.forEach((id, i) => {
              if (i) edge(chain[i - 1], id, "#7dfae5", 1.9, i === chain.length - 1 ? smooth(p * 3) : 1);
            });
            for (let k = 0; k < 3; k++) {
              const r = clamp(p * 1.3 - k * 0.15);
              g.strokeStyle = `rgba(137,196,255,${0.75 * (1 - r)})`;
              g.beginPath();
              g.arc(x0 * w, y0 * h, Math.max(w, h) * 0.69 * r, 0, 2 * Math.PI);
              g.stroke();
            }
            points.forEach(([x, y], i) => {
              const f = chain.indexOf(i),
                size = f < 0 ? 3.1 : i === selected ? 8 : 5.4;
              const k = Math.hypot((x - x0) * w, (y - y0) * h) / Math.max(w, h);
              const glow = Math.exp(-(((p - k) * 10) ** 2));
              const col = f < 0 ? "#a4a0eb" : i === selected ? "#fff" : "#6effdd";
              g.shadowBlur = 9 + glow * 18;
              g.shadowColor = col;
              g.fillStyle = col;
              g.beginPath();
              g.arc(x * w, y * h, size + glow * 3, 0, 2 * Math.PI);
              g.fill();
              g.shadowBlur = 0;
              if (i === selected) {
                g.strokeStyle = "#7dfae5";
                g.beginPath();
                g.arc(x * w, y * h, 13, 0, Math.PI * 2);
                g.stroke();
              }
            });
          }}
        />
      </div>
      <div className="fx-controls">
        <span aria-live="polite">
          Node {String(chain[chain.length - 1] + 1).padStart(2, "0")} · {chain.length - 1}{" "}
          {chain.length - 1 === 1 ? "link" : "links"}
        </span>
        <button onClick={() => fire((beat * 13 + 19) % points.length)}>Activate next</button>
        <button
          aria-label="Reset connections"
          onClick={() => {
            setChain([2]);
            setBeat(0);
          }}
        >
          <RotateCcw size={15} />
        </button>
      </div>
    </div>
  );
}
