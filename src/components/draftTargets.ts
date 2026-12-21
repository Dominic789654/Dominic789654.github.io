// Only leaf content is clipped. Controls, links in the navigation, and layout stay live.
const text =
  "#name,.bio>p,.spu-copy>h3,.spu-copy>p,main section>h2,.heading>h2,.writing h3,.writing p,.rows h3,.rows p,.rows dt,.rows dd,#news li>div,.pub h3,.pub p,.topic>h3,.honors li,#research>p,#life>p";
const picture = ".portrait,.spu-image,.projects>button";
const block =
  ".spu-byline,.affiliations>a,.social>a,.metrics,.writing small,.rows small,.resources:not(.map-info .resources, dialog .resources),.pub .venue,.heading>a,#experience li>span,footer.wrap";
export const targets = [text, picture, block].join(",");
export type Target = ReturnType<typeof measure>;

export function measure(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const x = rect.left,
    y = rect.top + window.scrollY;
  const typing = el.matches(text);
  const image = el.matches(picture);
  const h = rect.height;
  let w = rect.width;
  const rows: { top: number; right: number }[] = [];
  if (typing && w > 0) {
    // A paragraph may include links and bold text. Merge inline fragments by baseline.
    const range = document.createRange();
    range.selectNodeContents(el);
    const baseline = parseFloat(getComputedStyle(el).lineHeight) || h;
    for (const fragment of Array.from(range.getClientRects())) {
      if (!fragment.width || !fragment.height) continue;
      const n = Math.max(0, Math.floor((fragment.top + fragment.height / 2 - rect.top) / baseline));
      const right = Math.min(w, fragment.right - x + 1);
      if (!rows[n]) rows[n] = { top: n * baseline, right };
      else rows[n].right = Math.max(rows[n].right, right);
    }
    if (rows.length) w = Math.max(...rows.filter(Boolean).map((row) => row.right));
  }
  const lines = rows.filter(Boolean);
  if (!lines.length) lines.push({ top: 0, right: w });
  const size = lines.reduce((total, l) => total + l.right, 0);
  const duration = image ? 1000 : typing ? Math.min(1750, 430 + size * 0.68) : 420;
  return { el, x, y, w, h, typing, image, lines, size, duration };
}

// Reveal the actual glyphs in reading order. Progress is local to this item only.
export function reveal(item: Target, amount: number) {
  const { el, w, h, typing, lines, image, size } = item;
  if (typing) {
    let remainder = amount * size;
    let row = 0;
    while (row + 1 < lines.length && remainder > lines[row].right) {
      remainder -= lines[row].right;
      row++;
    }
    const top = lines[row].top,
      bottom = lines[row + 1]?.top ?? h;
    const x = Math.min(w, Math.round(remainder / 5) * 5);
    el.style.clipPath = `polygon(0 0,100% 0,100% ${top}px,${x}px ${top}px,${x}px ${bottom}px,0 ${bottom}px)`;
    return { x, y: (top + bottom) / 2, caret: bottom - top };
  }
  const f = amount * amount * (3 - 2 * amount);
  const vertical = image && !el.matches(".portrait");
  el.style.clipPath = vertical
    ? `inset(0 0 ${(1 - f) * 100}% 0 round 7px)`
    : `inset(0 ${(1 - f) * 100}% 0 0)`;
  return { x: vertical ? w : w * f, y: vertical ? h * f : h, caret: 0 };
}
