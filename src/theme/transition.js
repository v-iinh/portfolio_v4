// The day/night switch animation. Day opens out of the toggle in a widening circle; night closes in,
// with the old day shrinking back into the toggle. Uses View Transitions where the browser has them
// (the motion itself is in styles.css, "View transitions") and a snapshot of the page elsewhere.
import { flushSync } from "react-dom";

const DURATION_MS = 950;

// The radius of a circle centred on (x, y) that covers the whole window.
function coverRadius(x, y) {
  return Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 2;
}

// `origin` is the toggle button; `apply` switches the theme in React state.
export function animateThemeChange(origin, next, apply) {
  const r = origin.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const direction = next === "light" ? "open" : "close";
  const commit = () => flushSync(apply);

  if (document.startViewTransition) {
    const html = document.documentElement;
    html.dataset.themeMotion = direction;
    html.style.setProperty("--vx", `${x}px`);
    html.style.setProperty("--vy", `${y}px`);
    html.style.setProperty("--vr", `${coverRadius(x, y)}px`);
    const done = () => { delete html.dataset.themeMotion; };
    document.startViewTransition(commit).finished.then(done, done);
    return;
  }

  const app = document.querySelector(".app");
  if (app) revealWithSnapshot(app, x, y, direction);
  commit();
}

// Fallback: lay a copy of the old page over the new one and cut it away with a growing hole ("open")
// or a shrinking circle ("close").
function revealWithSnapshot(app, x, y, direction) {
  const snapshot = app.cloneNode(true);
  snapshot.setAttribute("aria-hidden", "true");
  snapshot.inert = true;
  Object.assign(snapshot.style, {
    position: "fixed", inset: "0", margin: "0", zIndex: "9999", pointerEvents: "none",
    width: `${window.innerWidth}px`, height: `${window.innerHeight}px`,
  });
  const setMask = (value) => { snapshot.style.maskImage = value; snapshot.style.webkitMaskImage = value; };
  const setClip = (value) => { snapshot.style.clipPath = value; snapshot.style.webkitClipPath = value; };
  const maxRadius = coverRadius(x, y);

  if (direction === "open") {
    // a mask gradient can't be transitioned, so the hole is grown frame by frame
    const hole = (radius) => `radial-gradient(circle at ${x}px ${y}px, transparent ${radius}px, #000 ${radius + 1}px)`;
    setMask(hole(0));
    document.body.appendChild(snapshot);
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      setMask(hole(maxRadius * (1 - (1 - progress) ** 3)));
      if (progress < 1) requestAnimationFrame(step);
      else snapshot.remove();
    };
    requestAnimationFrame(step);
    return;
  }

  setClip(`circle(${maxRadius}px at ${x}px ${y}px)`);
  document.body.appendChild(snapshot);
  requestAnimationFrame(() => {
    snapshot.style.transition = `clip-path ${DURATION_MS}ms cubic-bezier(.22,1,.36,1)`;
    setClip(`circle(0px at ${x}px ${y}px)`);
    setTimeout(() => snapshot.remove(), DURATION_MS + 100);
  });
}
