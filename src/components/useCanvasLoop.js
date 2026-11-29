// Runs a full-window canvas animation: sizes the canvas for the screen's pixel density, keeps it
// sized to the window, and calls the scene once per frame.
//
// setup(g, size) returns { resize(first), frame(t), dispose() } (all optional except frame), where
// g is the 2D context, size is { w, h } in CSS pixels, and t is a clock in seconds.
import { useEffect } from "react";

export function useCanvasLoop(ref, setup) {
  useEffect(() => {
    const canvas = ref.current, g = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = { w: 0, h: 0 };
    const scene = setup(g, size);
    let raf = 0, t = 0;

    const fit = (first) => {
      size.w = window.innerWidth; size.h = window.innerHeight;
      canvas.width = size.w * dpr; canvas.height = size.h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene.resize?.(first);
    };
    const onResize = () => fit(false);
    const tick = () => {
      t += 0.016;
      g.clearRect(0, 0, size.w, size.h);
      scene.frame(t);
      raf = requestAnimationFrame(tick);
    };

    fit(true);
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      scene.dispose?.();
    };
    // the scene is set up once; it reads live colours from the theme on every frame
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
