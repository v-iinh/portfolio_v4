// The soft light that replaces the mouse pointer: a small core that follows closely and a wide halo
// that trails behind. Not drawn on touch screens.
import { useEffect, useRef, useState } from "react";

// Elements the light-mode cursor treats as dark, crossfading to its glowing layer over them.
const DARK_SURFACES = ".deck-box, .deck-lid-hinge";

export function CursorLight() {
  const core = useRef(null), halo = useRef(null);
  const [visible, setVisible] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [fine] = useState(() => typeof window !== "undefined" && window.matchMedia("(pointer: fine) and (hover: hover)").matches);

  useEffect(() => {
    if (!fine) return undefined;
    let raf = 0, seen = false;
    let tx = -999, ty = -999, cx = tx, cy = ty, hx = tx, hy = ty; // target, core and halo positions

    const move = (e) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      tx = e.clientX; ty = e.clientY;
      if (!seen) { cx = hx = tx; cy = hy = ty; seen = true; }
      setVisible(true);
      setOverDark(!!e.target?.closest?.(DARK_SURFACES));
    };
    const leave = () => { setVisible(false); setOverDark(false); seen = false; };
    const pulse = () => {
      const el = core.current;
      if (!el) return;
      el.classList.remove("is-pulsing");
      void el.offsetWidth; // restart the animation
      el.classList.add("is-pulsing");
    };
    const tick = () => {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      hx += (tx - hx) * 0.08; hy += (ty - hy) * 0.08;
      if (core.current) core.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (halo.current) halo.current.style.transform = `translate3d(${hx}px, ${hy}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", pulse);
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    document.documentElement.classList.add("has-cursor-light");
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", pulse);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      document.documentElement.classList.remove("has-cursor-light");
    };
  }, [fine]);

  if (!fine) return null;
  return (
    <div className={`cursor ${visible ? "is-on" : ""} ${overDark ? "is-over-dark" : ""}`} aria-hidden="true">
      <span ref={halo} className="cursor-halo"><i /><i className="is-lit" /></span>
      <span ref={core} className="cursor-core"><i /><i className="is-lit" /></span>
    </div>
  );
}
