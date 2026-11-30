// Drifting dust across the sky, drawn on one canvas.
import { useRef } from "react";
import { T } from "../theme/tokens.js";
import { useCanvasLoop } from "../hooks/useCanvasLoop.js";

export function Sky() {
  const ref = useRef(null);
  useCanvasLoop(ref, (g, size) => {
    let motes = [];
    return {
      resize(first) {
        if (!first) return;
        motes = Array.from({ length: size.w < 700 ? 40 : 90 }, () => ({
          x: Math.random() * size.w, y: Math.random() * size.h,
          r: 0.4 + Math.random() * 1.4, v: 0.05 + Math.random() * 0.25, p: Math.random() * 6.28,
        }));
      },
      frame(t) {
        for (const m of motes) {
          m.y -= m.v;
          m.x += Math.sin(t * 0.6 + m.p) * 0.15;
          if (m.y < -4) { m.y = size.h + 4; m.x = Math.random() * size.w; }
          g.fillStyle = `rgba(${T.DUST},${0.12 + 0.12 * Math.sin(t * 1.5 + m.p)})`;
          g.beginPath(); g.arc(m.x, m.y, m.r, 0, Math.PI * 2); g.fill();
        }
      },
    };
  });
  return <canvas ref={ref} className="dust" aria-hidden="true" />;
}
