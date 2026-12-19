import chunk from "../assets/images/art/chunkkv.webp";
import diff from "../assets/images/art/diffadapt.webp";
import delta from "../assets/images/art/delta-mem.webp";
import hero from "../assets/images/papers/spu-hero.webp";
import integrity from "../assets/images/papers/semantic-integrity.png";
import mdn from "../assets/images/papers/mdn.png";
import serving from "../assets/images/papers/reasoning-serving.png";
import nested from "../assets/images/papers/nestedkv.png";
import condensed from "../assets/images/papers/condensevlm.png";
import longgen from "../assets/images/papers/longgenbench.png";

export const covers = [chunk, diff, delta];
export const artwork: Record<number, string> = { 51: hero, 19: chunk, 32: diff, 43: delta };
export const figures: Record<number, string> = {
  18: integrity,
  41: mdn,
  33: serving,
  46: nested,
  47: condensed,
  23: longgen,
};
