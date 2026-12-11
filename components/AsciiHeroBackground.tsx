"use client";
import { useEffect, useRef } from "react";

/**
 * ASCII-art hero background.
 *
 * How it works:
 *  1. A low-res "source" image is painted on an offscreen canvas, one pixel per
 *     character cell: a softly lit head-and-shoulders figure (plus two dim ones
 *     at the sides) over slow drifting fog.
 *  2. Every cell's brightness picks a glyph from a dark→bright character ramp,
 *     and the whole grid is written into one <div> with `white-space: pre`.
 *  3. The text itself is transparent; the same source image is set as the
 *     div's background with `background-clip: text`, so each glyph is tinted
 *     by its own pixel (bright centre, dim edges).
 *  4. About 10 times a second a share of cells re-pick a neighbouring glyph and
 *     the fog drifts, which gives the shimmering, "alive" look.
 */

const RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const FONT_PX = 12;
const TICK_MS = 140;

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number) {
  return noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;
}

/** A head-and-shoulders silhouette, lit from below: dim head, bright chest. */
function drawFigure(c: CanvasRenderingContext2D, cx: number, top: number, h: number, alpha: number) {
  const g = c.createLinearGradient(0, top, 0, top + h);
  g.addColorStop(0, `rgba(255,255,255,${0.42 * alpha})`);
  g.addColorStop(0.45, `rgba(255,255,255,${0.5 * alpha})`);
  g.addColorStop(0.75, `rgba(255,255,255,${0.75 * alpha})`);
  g.addColorStop(1, `rgba(255,255,255,${1 * alpha})`);
  c.fillStyle = g;
  const headR = h * 0.13;
  const headY = top + headR * 1.1;
  // head
  c.beginPath();
  c.ellipse(cx, headY, headR * 0.82, headR, 0, 0, Math.PI * 2);
  c.fill();
  // neck
  c.fillRect(cx - headR * 0.38, headY + headR * 0.7, headR * 0.76, headR * 1.1);
  // shoulders and chest
  const sTop = headY + headR * 1.55, sW = h * 0.34;
  c.beginPath();
  c.moveTo(cx - headR * 0.5, sTop - headR * 0.15);
  c.bezierCurveTo(cx - sW * 0.55, sTop, cx - sW, sTop + h * 0.08, cx - sW, top + h);
  c.lineTo(cx + sW, top + h);
  c.bezierCurveTo(cx + sW, sTop + h * 0.08, cx + sW * 0.55, sTop, cx + headR * 0.5, sTop - headR * 0.15);
  c.closePath();
  c.fill();
}

export function AsciiHeroBackground({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current, out = textRef.current;
    if (!wrap || !out) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isLight = () => document.documentElement.classList.contains("light");


    let cols = 0, rows = 0, charW = FONT_PX * 0.6;
    let base = new Float32Array(0);      // scene brightness per cell
    let glyph = new Uint8Array(0);       // current ramp index per cell
    let t = 0, timer = 0, lastLight = isLight();
    const src = document.createElement("canvas");
    const sctx = src.getContext("2d", { willReadFrequently: true })!;

    const measure = () => {
      const c = document.createElement("canvas").getContext("2d")!;
      c.font = `${FONT_PX}px ui-monospace, "SFMono-Regular", Menlo, monospace`;
      charW = c.measureText("M").width || FONT_PX * 0.6;
    };

    const buildBase = () => {
      const r = wrap.getBoundingClientRect();
      cols = Math.max(20, Math.ceil(r.width / charW));
      rows = Math.max(10, Math.ceil(r.height / FONT_PX));
      src.width = cols; src.height = rows;
      sctx.clearRect(0, 0, cols, rows);
      sctx.fillStyle = "#000"; sctx.fillRect(0, 0, cols, rows);

      // Scene, drawn in CSS-pixel space so shapes keep their proportions.
      sctx.save();
      sctx.scale(1 / charW, 1 / FONT_PX);
      const W = cols * charW, H = rows * FONT_PX;
      // Low glow along the bottom, like light coming up from behind the preview.
      const glow = sctx.createRadialGradient(W / 2, H * 1.02, 0, W / 2, H * 1.02, W * 0.55);
      glow.addColorStop(0, "rgba(255,255,255,0.55)");
      glow.addColorStop(1, "rgba(255,255,255,0)");
      sctx.fillStyle = glow; sctx.fillRect(0, 0, W, H);
      // Two dim figures at the sides, one bright figure in the middle.
      drawFigure(sctx, W / 2 - W * 0.34, H * 0.42, H * 0.8, 0.5);
      drawFigure(sctx, W / 2 + W * 0.34, H * 0.42, H * 0.8, 0.5);
      drawFigure(sctx, W / 2, H * 0.14, H * 1.05, 1);
      sctx.restore();
      const img = sctx.getImageData(0, 0, cols, rows).data;
      base = new Float32Array(cols * rows);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = y * cols + x, p = i * 4;
        const lum = (img[p] * 0.3 + img[p + 1] * 0.59 + img[p + 2] * 0.11) / 255;
        // Vertical fade (empty near the top) and soft side vignette.
        const fy = Math.min(1, Math.max(0, (y / rows - 0.04) / 0.3));
        // Surface texture so glyphs vary inside each shape, like a photo would.
        const tex = 0.55 + 0.45 * fbm(x * 0.22 + 7.3, y * 0.38 + 1.9);
        base[i] = lum * fy * tex;
      }
      glyph = new Uint8Array(cols * rows);
    };

    const paintTint = () => {
      // Colour map: bright in the middle, dimming outward; monochrome in both themes.
      const light = isLight();
      const g = document.createElement("canvas");
      g.width = 64; g.height = 32;
      const gc = g.getContext("2d")!;
      const rad = gc.createRadialGradient(32, 26, 2, 32, 22, 40);
      if (light) {
        rad.addColorStop(0, "rgba(24,24,27,0.11)");
        rad.addColorStop(1, "rgba(24,24,27,0.06)");
      } else {
        rad.addColorStop(0, "rgba(255,255,255,0.17)");
        rad.addColorStop(1, "rgba(255,255,255,0.08)");
      }
      gc.fillStyle = rad; gc.fillRect(0, 0, 64, 32);
      out.style.backgroundImage = `url(${g.toDataURL()})`;
    };

    const frame = () => {
      t += 1;
      const n = RAMP.length - 1;
      const drift = t * 0.018;
      let s = "";
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          // Faint drifting fog fills the sides so the background is never flat.
          const f = fbm(x * 0.06 + drift, y * 0.12 - drift * 0.5);
          const fy = Math.min(1, Math.max(0, (y / rows - 0.25) / 0.6));
          const side = Math.min(1, Math.abs(x / cols - 0.5) * 2.4);
          const fog = Math.max(0, f - 0.3) * fy * (0.35 + side * 0.65);
          const b = Math.min(1, base[i] + fog * 0.35);
          if (b < 0.09) { glyph[i] = 0; s += " "; continue; }
          let k = Math.round(b * n);
          // Shimmer: ~14% of cells nudge to a neighbouring glyph each tick.
          if (Math.random() < 0.07) k += Math.random() < 0.5 ? -1 : 1;
          else if (glyph[i]) k = Math.round(glyph[i] * 0.6 + k * 0.4);
          k = Math.max(1, Math.min(n, k));
          glyph[i] = k;
          s += RAMP[k];
        }
        s += "\n";
      }
      out.textContent = s;
      if (isLight() !== lastLight) { lastLight = isLight(); paintTint(); }
    };

    const start = () => {
      measure(); buildBase(); paintTint(); frame();
      window.clearInterval(timer);
      if (!reduce) timer = window.setInterval(() => { if (!document.hidden) frame(); }, TICK_MS);
    };

    start();
    const ro = new ResizeObserver(() => { buildBase(); frame(); });
    ro.observe(wrap);
    return () => { window.clearInterval(timer); ro.disconnect(); };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${className}`}
    >
      <div
        ref={textRef}
        className="whitespace-pre text-transparent [-webkit-background-clip:text] [background-clip:text] [background-size:100%_100%]"
        style={{
          font: `${FONT_PX}px/${FONT_PX}px ui-monospace, "SFMono-Regular", Menlo, monospace`,
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 22%, #000 80%, transparent 100%)",
          maskImage: "linear-gradient(to bottom, transparent 0%, #000 22%, #000 80%, transparent 100%)",
        }}
      />
    </div>
  );
}
