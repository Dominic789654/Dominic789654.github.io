import { measure, reveal, targets, type Target } from "./draftTargets";

const clamp = (a: number) => Math.max(0, Math.min(1, a));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const colors = ["#0c90ff", "#ff6134", "#0bb888", "#9857f4", "#ef427e", "#04abda", "#f4b006", "#6557eb"];
const arrow = new Path2D("M0 0 L6.5 19 L10 10.5 L19 7.5 Z");

type Work = {
  node: HTMLElement;
  start: number;
  duration: number;
  fromX: number;
  fromY: number;
  progress: number;
};
interface Agent {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  color: string;
  work?: Work;
}

// Each pointer owns at most one visible DOM fragment. The scheduler runs on
// viewport or layout changes, independently of how long the page has been open.
export function animateProfile(canvas: HTMLCanvasElement, stop: () => void) {
  const surface = canvas.getContext("2d");
  if (!surface) {
    stop();
    return;
  }
  const ctx = surface;
  const mast = document.querySelector("header")!;
  const main = document.querySelector("main")!;
  const finished = new WeakSet<HTMLElement>();
  let entries = new Map<HTMLElement, Target>();
  const agents: Agent[] = [];
  let direction = 1;
  let fastSince = 0,
    lastFast = -Infinity,
    scanningUntil = -Infinity;
  let width = 0,
    height = 0,
    edge = 0,
    header = 0,
    compact = false,
    dirty = true;
  let lastY = scrollY,
    lastTime = performance.now(),
    lastMove = -Infinity,
    lastScroll = -Infinity,
    velocity = 0;
  let mouseX = 0,
    mouseY = 0,
    raf = 0,
    destroyed = false,
    idleSince = lastTime;
  let blue = "#169bf3",
    paper = "#fff";

  function show(node: HTMLElement) {
    node.style.removeProperty("clip-path");
    node.removeAttribute("data-composing");
    finished.add(node);
  }
  function queue(el: HTMLElement) {
    if (el.dataset.composing === "waiting") return;
    el.dataset.composing = "waiting";
    el.style.clipPath = "inset(100%)";
  }
  function measurePage() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    compact = width <= 720;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    header = mast.getBoundingClientRect().height;
    edge = main.getBoundingClientRect().left;
    const dark = document.documentElement.classList.contains("dark");
    paper = dark ? "#10151e" : "#fff";
    blue = dark ? "#56c9fc" : "#1596e5";
    const current = new Map<HTMLElement, Target>();
    for (const el of document.querySelectorAll<HTMLElement>(targets)) {
      const t = measure(el);
      if (t.w > 0 && t.h > 0) current.set(el, t);
    }
    for (const [el] of entries) if (!current.has(el) && el.hasAttribute("data-composing")) show(el);
    entries = current;
    // Pre-clip offscreen fragments so a fast scroll cannot flash finished text first.
    const searching = document.activeElement?.closest("#publications");
    for (const [el] of entries) {
      if (searching && el.closest("#publications")) show(el);
      if (!finished.has(el) && !el.hasAttribute("data-composing")) queue(el);
    }
    const count = compact ? 11 : 20;
    for (const agent of agents.splice(count)) if (agent.work) show(agent.work.node);
    while (agents.length < count) {
      const a = agents.length * 2.4;
      agents.push({
        x: width * 0.5 + Math.sin(a) * 32,
        y: height * 0.42 + Math.cos(a) * 32,
        vx: 0,
        vy: 0,
        angle: a,
        color: colors[agents.length % colors.length],
      });
    }
    for (const agent of agents) if (agent.work && !entries.has(agent.work.node)) agent.work = undefined;
    dirty = false;
  }
  function line(x: number, y: number, x2: number, y2: number, color: string, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function guides(focus: Target, sy: number, alpha: number) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const strip = compact ? 9 : 16;
    ctx.fillStyle = "#252c36";
    ctx.fillRect(0, header, width, strip);
    ctx.fillRect(0, header, strip, height);
    ctx.font = "9px Menlo,monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.beginPath();
    ctx.strokeStyle = "#99a6b7";
    ctx.lineWidth = 0.8;
    for (let n = 20; n < width; n += 10) {
      ctx.moveTo(n, header + strip);
      ctx.lineTo(n, header + strip - (n % 50 ? 2 : 5));
      if (n % 100 === 0 && !compact) {
        ctx.fillStyle = "#c6d1dd";
        ctx.fillText(String(n), n, header + 6);
      }
    }
    for (let n = Math.ceil((sy + header + strip) / 10) * 10; n < sy + height; n += 10) {
      const y = n - sy;
      ctx.moveTo(strip, y);
      ctx.lineTo(strip - (n % 50 ? 2 : 5), y);
      if (n % 100 === 0 && !compact) {
        ctx.save();
        ctx.translate(6, y);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = "#c6d1dd";
        ctx.fillText(String(n), 0, 0);
        ctx.restore();
      }
    }
    ctx.stroke();
    const y = focus.y - sy;
    ctx.globalAlpha = alpha * 0.53;
    ctx.setLineDash([2, 3]);
    for (const x of new Set([edge, width - edge, focus.x + focus.w])) line(x, header, x, height, blue);
    line(strip, y + focus.h, width, y + focus.h, blue);
    ctx.setLineDash([]);
    line(focus.x, header, focus.x, height, "#ff7048");
    line(strip, y, width, y, "#ff7048");
    ctx.restore();
  }
  function selection(t: Target, sy: number, opening: number, alpha: number, handles: boolean) {
    const x = t.x - 1,
      y = t.y - sy - 1,
      w = (t.w + 2) * opening,
      h = (t.h + 2) * opening;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1;
    ctx.strokeStyle = blue;
    ctx.strokeRect(x, y, w, h);
    if (handles && w > 26) {
      for (const left of [x, x + w])
        for (const top of [y, y + h]) {
          ctx.fillStyle = paper;
          ctx.fillRect(left - 3, top - 3, 6, 6);
          ctx.strokeRect(left - 3, top - 3, 6, 6);
        }
      if (w > 95 && h > 21 && y > header + 32) {
        const size = `${Math.round(w)} × ${Math.round(h)}`;
        ctx.font = "10px Menlo,monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const sw = ctx.measureText(size).width + 12;
        ctx.fillStyle = blue;
        ctx.beginPath();
        ctx.roundRect(x + w / 2 - sw / 2, y - 18, sw, 15, 3);
        ctx.fill();
        ctx.fillStyle = paper;
        ctx.fillText(size, x + w / 2, y - 10);
      }
    }
    ctx.restore();
  }
  function pointer(a: Agent, opacity: number, scale: number) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.scale(scale, scale);
    ctx.fillStyle = a.color;
    ctx.lineWidth = 1.55;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "white";
    ctx.shadowBlur = 3.5;
    ctx.shadowOffsetY = 1;
    ctx.shadowColor = "#081c424d";
    ctx.stroke(arrow);
    ctx.shadowColor = "transparent";
    ctx.fill(arrow);
    ctx.stroke(arrow);
    ctx.restore();
  }
  // A jump to an anchor should still compose the destination. Only sustained
  // scrolling needs the fast path. Show the next fraction of a screen early
  // so even compositor-driven scrolling cannot outrun the text reveal.
  function isScanning(now: number, dy: number, dt: number) {
    const distance = Math.abs(dy);
    const screensPerSecond = (distance * 1000) / (Math.max(1, height) * Math.max(dt, 8));
    if (distance > height * 0.55) {
      lastFast = scanningUntil = -Infinity;
    } else if (screensPerSecond > 1.5) {
      if (now - lastFast > 75 || Math.sign(dy) !== direction) fastSince = now;
      lastFast = now;
      if (now - fastSince >= 96) scanningUntil = now + 105;
    }
    return now < scanningUntil;
  }
  function schedule(now: number, sy: number, scanning: boolean) {
    if (scanning) {
      const first = sy + header - (direction < 0 ? height * 0.24 : 0);
      const last = sy + height + (direction > 0 ? height * 0.24 : 0);
      for (const [el, t] of entries) {
        if (!finished.has(el) && t.y < last && t.y + t.h > first) show(el);
      }
      for (const a of agents) {
        if (a.work && !finished.has(a.work.node)) queue(a.work.node);
        a.work = undefined;
      }
      return;
    }
    const pending: Target[] = [];
    const occupied = new Set<HTMLElement>();
    for (const a of agents) {
      const work = a.work;
      if (!work) continue;
      const t = entries.get(work.node);
      if (!t || finished.has(work.node) || t.y + t.h < sy + header || t.y > sy + height) {
        if (t && !finished.has(t.el)) {
          if (work.progress >= 0.65) show(t.el);
          else queue(t.el);
        }
        a.work = undefined;
      } else occupied.add(t.el);
    }
    for (const [el, t] of entries) {
      if (finished.has(el) || occupied.has(el)) continue;
      const y = t.y - sy;
      if (y + t.h <= header || y >= height) continue;
      // Fragments just grazing the viewport wait until there is room to draw them.
      if (
        y > height - Math.min(24, t.h / 2) &&
        sy + height < document.documentElement.scrollHeight - 3
      ) {
        queue(el);
        continue;
      }
      pending.push(t);
    }
    pending.sort((a, b) => a.y - b.y || a.x - b.x);
    let rank = 0;
    for (const t of pending) {
      const a = agents.find((p) => !p.work);
      if (!a) {
        show(t.el);
        continue;
      }
      const rush = clamp(Math.abs(velocity) / 2700);
      const delay = Math.min(490, rank++ * 54) * (1 - rush * 0.75);
      t.el.setAttribute("data-composing", "drawing");
      t.el.style.clipPath = "inset(100%)";
      a.work = {
        node: t.el,
        start: now + delay,
        duration: t.duration * (compact ? 0.84 : 1) * (1 - 0.38 * rush),
        fromX: a.x,
        fromY: a.y,
        progress: 0,
      };
    }
  }
  function compose(a: Agent, t: Target, now: number, sy: number, dt: number, primary: boolean) {
    const job = a.work!;
    const elapsed = now - job.start;
    const travel = smooth(elapsed / 295);
    const box = smooth((elapsed - 205) / 210);
    const y = t.y - sy;
    // Keep up with fast reading. The same job can be accelerated while in flight.
    const speed = 1 + clamp(Math.abs(velocity) / 1900) * 1.9;
    if (elapsed > 530) job.progress = clamp(job.progress + (dt * speed) / job.duration);
    const p = job.progress;
    const tip = reveal(t, p);
    if (box > 0 && p < 0.99) {
      if (t.image && p === 0) {
        ctx.save();
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = blue;
        ctx.fillRect(t.x, y, t.w * box, t.h * box);
        line(t.x, y, t.x + t.w * box, y + t.h * box, blue);
        line(t.x, y + t.h * box, t.x + t.w * box, y, blue);
        ctx.restore();
      }
      selection(
        t,
        sy,
        box,
        (1 - smooth((p - 0.78) / 0.22)) * (primary || t.image ? 0.91 : 0.54),
        primary || t.image,
      );
    }
    const toContent = smooth((elapsed - 412) / 118);
    const tx = t.x + mix(box * t.w, tip.x, toContent);
    const ty = y + mix(box * t.h, tip.y, toContent);
    const curve = Math.sin(travel * Math.PI);
    a.x = mix(job.fromX, tx, travel) + curve * (a.color === colors[0] ? -41 : 35);
    a.y = mix(job.fromY, ty, travel) - curve * 52;
    a.angle = (1 - travel) * (Math.atan2(ty - job.fromY, tx - job.fromX) + Math.PI * 0.75) + 0.05;
    if (tip.caret && p > 0 && p < 1) {
      const hh = Math.min(tip.caret * 0.38, 22);
      line(tx, ty - hh, tx, ty + hh, a.color, 1.7);
      line(tx - 3, ty - hh, tx + 3, ty - hh, a.color);
      line(tx - 3, ty + hh, tx + 3, ty + hh, a.color);
    }
    if (p >= 1) {
      show(t.el);
      a.work = undefined;
      a.vx = 50;
      a.vy = 30;
    }
  }
  // Damped pursuit plus short-range separation keeps idle pointers in a loose flock.
  function follow(a: Agent, i: number, now: number, dt: number, activity: number) {
    const followMouse = now - lastMove < 1500 && now >= scanningUntil;
    const phase = i * 2.39996 + now * 0.0014;
    const radius = (compact ? 35 : 51) + (i % 4) * 7;
    let x = followMouse ? mouseX : width - edge * 0.53;
    let y = followMouse ? mouseY : height * 0.57 - Math.tanh(velocity / 900) * height * 0.23;
    x += Math.sin(phase) * radius * (followMouse ? 1 : 0.54);
    y += Math.cos(phase) * radius * (followMouse ? 0.95 : 1.6);
    if (!followMouse && !activity) x = width - Math.max(edge * 0.5, 14);
    x = Math.max(8, Math.min(x, width - 13));
    y = Math.max(header + 15, Math.min(y, height - 13));
    let fx = 0,
      fy = 0;
    for (const other of agents) {
      if (other === a) continue;
      const dx = a.x - other.x,
        dy = a.y - other.y,
        d = Math.max(1, Math.hypot(dx, dy));
      if (d < 25) {
        fx += (dx / d) * (25 - d) * 0.78;
        fy += (dy / d) * (25 - d) * 0.78;
      }
    }
    const step = Math.min(dt, 30) * 0.001,
      stiffness = 112 + (i % 5) * 10;
    a.vx += ((x - a.x + fx) * stiffness - 19 * a.vx) * step;
    a.vy += ((y - a.y + fy) * stiffness - 19 * a.vy) * step;
    a.x += a.vx * step;
    a.y += a.vy * step;
    const desired = Math.atan2(a.vy, a.vx) + 2.36;
    a.angle +=
      Math.atan2(Math.sin(desired - a.angle), Math.cos(desired - a.angle)) * Math.min(1, step * 13);
  }
  function frame(now: number) {
    raf = 0;
    if (destroyed || document.hidden) return;
    try {
      const dt = Math.max(0, Math.min(52, now - lastTime));
      lastTime = now;
      if (dirty) measurePage();
      ctx.clearRect(0, 0, width, height);
      if (document.querySelector("dialog[open],nav.open")) return;
      const sy = window.scrollY;
      const delta = sy - lastY;
      const scanning = isScanning(now, delta, dt);
      if (delta) {
        direction = Math.sign(delta);
        lastScroll = now;
        lastY = sy;
      }
      velocity = mix(velocity, (delta * 1000) / Math.max(dt, 8), 0.25);
      schedule(now, sy, scanning);
      const workers = agents.filter((a) => a.work);
      const drawing = workers.length > 0;
      if (drawing) idleSince = now;
      const age = now - Math.max(lastMove, lastScroll, idleSince);
      const activity = 1 - smooth((age - 650) / 920);
      const focus =
        workers.find((a) => {
          const el = entries.get(a.work!.node)!;
          return el.y - sy >= header + 10 && el.y - sy < height - 30;
        }) ?? workers[0];
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, header, width, height - header);
      ctx.clip();
      if (focus) {
        const job = focus.work!;
        const alpha = Math.max(
          ...workers.map(
            (a) => smooth((now - a.work!.start) / 220) * (1 - smooth((a.work!.progress - 0.72) / 0.28)),
          ),
        );
        if (alpha > 0) guides(entries.get(job.node)!, sy, alpha * 0.92);
      }
      // Revisiting a finished section measures one nearby edge without removing the text.
      if (!focus && !scanning && now - lastScroll < 540) {
        const aim = sy + (direction < 0 ? height * 0.32 : height * 0.66);
        let nearest: Target | undefined;
        for (const t of entries.values()) {
          if (!finished.has(t.el) || t.y < sy + header + 24 || t.y + t.h > sy + height || t.w < 80)
            continue;
          if (!nearest || Math.abs(t.y - aim) < Math.abs(nearest.y - aim)) nearest = t;
        }
        if (nearest) selection(nearest, sy, 1, 0.48 * (1 - smooth((now - lastScroll) / 540)), true);
      }
      const icons = [];
      for (const [index, a] of agents.entries()) {
        const job = a.work;
        if (job) {
          compose(a, entries.get(job.node)!, now, sy, dt, focus === a);
          icons.push({ a, opacity: smooth((now - job.start + 110) / 180), scale: compact ? 0.79 : 1 });
        } else {
          follow(a, index, now, dt, activity);
          const around = !scanning && now - lastMove < 1500;
          const amount = activity * (around ? 0.78 : drawing ? 0.42 : 0.64);
          const visible = scanning ? index < 4 : around || index < (compact ? 4 : 7);
          if (visible && amount > 0.01) icons.push({ a, opacity: amount, scale: compact ? 0.64 : 0.78 });
        }
      }
      for (const item of icons) pointer(item.a, item.opacity, item.scale);
      ctx.restore();
      if (drawing || activity > 0) wake();
    } catch (error) {
      console.error("Cursor rendering stopped", error);
      stop();
    }
  }
  function wake() {
    if (!raf && !destroyed && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function layout() {
    dirty = true;
    wake();
  }
  function move(e: PointerEvent) {
    if (e.pointerType === "touch" || e.buttons || e.clientY < header) return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    lastMove = performance.now();
    wake();
  }
  function leave() {
    lastMove = -Infinity;
    wake();
  }
  function interact(e: Event) {
    if (!(e.target instanceof Element)) return;
    const node = e.target.closest<HTMLElement>("[data-composing]");
    if (node) show(node);
    if (e.target.closest("#publications .pub-controls")) {
      for (const [el] of entries) if (el.closest("#publications")) show(el);
    }
  }
  const observer = new ResizeObserver(layout);
  observer.observe(main);
  observer.observe(mast);
  const changes = new MutationObserver((records) => {
    // Map selection only changes its local preview. ResizeObserver handles
    // changes to the page height, including longer titles and copy fallback.
    if (records.some((r) => !(r.target instanceof Element && r.target.closest(".map-box")))) layout();
  });
  changes.observe(main, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["open", "aria-pressed", "aria-expanded"],
  });
  changes.observe(mast, { subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
  changes.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", layout);
  window.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", layout);
  document.addEventListener("focusin", interact);
  document.addEventListener("pointerdown", interact, true);
  document.fonts.ready.then(layout);
  frame(performance.now());
  return () => {
    destroyed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    changes.disconnect();
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", layout);
    window.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
    document.removeEventListener("visibilitychange", layout);
    document.removeEventListener("focusin", interact);
    document.removeEventListener("pointerdown", interact, true);
    for (const [node] of entries) if (node.hasAttribute("data-composing")) show(node);
  };
}
