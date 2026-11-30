// The interactive constellation field behind everything, in the spirit of particles.js: faint stars
// drift, link up with fine silver lines when they come near each other, reach toward the pointer with
// gold lines, ease away from it, and scatter when you click. Works with touch too.
import { useRef } from "react";
import { T } from "../theme/tokens.js";
import { useCanvasLoop } from "../hooks/useCanvasLoop.js";

const PUSH = 96;   // how close the pointer has to be to nudge a star away
const BURST = 220; // how far a click scatters the stars

export function ConstellationField() {
  const ref = useRef(null);
  useCanvasLoop(ref, (g, size) => {
    let stars = [];
    const pointer = { x: 0, y: 0, active: false };
    const linkDistance = () => (size.w < 700 ? 92 : 124);
    const reachDistance = () => (size.w < 700 ? 120 : 170);

    const seed = () => {
      const n = Math.round(Math.max(28, Math.min(96, (size.w * size.h) / 15000)));
      stars = Array.from({ length: n }, () => {
        const a = Math.random() * Math.PI * 2, speed = 0.05 + Math.random() * 0.12;
        return {
          x: Math.random() * size.w, y: Math.random() * size.h,
          bx: Math.cos(a) * speed, by: Math.sin(a) * speed, vx: 0, vy: 0,
          r: 0.6 + Math.random() * 1.3, p: Math.random() * 6.28, big: Math.random() < 0.14,
        };
      });
    };
    const push = (s, x, y, range, strength) => {
      const dx = s.x - x, dy = s.y - y, d = Math.hypot(dx, dy);
      if (d < range && d > 0.1) { const f = (1 - d / range) * strength; s.vx += (dx / d) * f; s.vy += (dy / d) * f; }
    };
    const line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const sparkle = (x, y, r, alpha) => {
      g.strokeStyle = `rgba(${T.DUST},${alpha})`; g.lineWidth = 0.7;
      g.beginPath(); g.moveTo(x - r * 2.6, y); g.lineTo(x + r * 2.6, y); g.moveTo(x, y - r * 2.6); g.lineTo(x, y + r * 2.6); g.stroke();
    };

    const move = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; };
    const out = () => { pointer.active = false; };
    const up = (e) => { if (e.pointerType === "touch") out(); };
    const burst = (e) => { for (const s of stars) push(s, e.clientX, e.clientY, BURST, 2.4); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", burst);
    window.addEventListener("pointerup", up);
    document.addEventListener("pointerleave", out);
    window.addEventListener("blur", out);

    return {
      resize(first) {
        if (first || !stars.length) seed();
        else stars.forEach((s) => { s.x = Math.min(s.x, size.w); s.y = Math.min(s.y, size.h); });
      },
      frame(t) {
        const { w, h } = size, L = linkDistance(), R = reachDistance();
        for (const s of stars) {
          if (pointer.active) push(s, pointer.x, pointer.y, PUSH, 0.06);
          s.vx *= 0.94; s.vy *= 0.94;
          s.x += s.bx + s.vx; s.y += s.by + s.vy;
          if (s.x < -10) s.x = w + 10; else if (s.x > w + 10) s.x = -10;
          if (s.y < -10) s.y = h + 10; else if (s.y > h + 10) s.y = -10;
        }
        // lines between neighbouring stars
        g.lineWidth = 0.6;
        for (let i = 0; i < stars.length; i++) {
          const a = stars[i];
          for (let j = i + 1; j < stars.length; j++) {
            const b = stars[j], dx = a.x - b.x, dy = a.y - b.y;
            if (Math.abs(dx) > L || Math.abs(dy) > L) continue;
            const d = Math.hypot(dx, dy);
            if (d < L) { g.strokeStyle = `rgba(${T.LINK},${(1 - d / L) * 0.2})`; line(a.x, a.y, b.x, b.y); }
          }
        }
        // gold lines reaching from the pointer to the stars around it
        if (pointer.active) {
          g.lineWidth = 0.7;
          for (const s of stars) {
            const d = Math.hypot(s.x - pointer.x, s.y - pointer.y);
            if (d < R) { g.strokeStyle = `rgba(${T.REACH},${(1 - d / R) * 0.42})`; line(pointer.x, pointer.y, s.x, s.y); }
          }
        }
        for (const s of stars) {
          const twinkle = 0.55 + 0.45 * Math.sin(t * 1.4 + s.p);
          g.fillStyle = `rgba(${T.STAR},${0.55 * twinkle})`;
          g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill();
          if (s.big) sparkle(s.x, s.y, s.r, 0.32 * twinkle);
        }
      },
      dispose() {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerdown", burst);
        window.removeEventListener("pointerup", up);
        document.removeEventListener("pointerleave", out);
        window.removeEventListener("blur", out);
      },
    };
  });
  return <canvas ref={ref} className="constellations" aria-hidden="true" />;
}
