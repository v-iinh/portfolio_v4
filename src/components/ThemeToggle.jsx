// The sun and moon on the bottom edge of the frame. Going to night, the sun's rays fold away and a
// shadow slides across it to carve the crescent; the motion is in styles.css ("Theme toggle").
import { starPoints } from "../art/shapes.js";

const RAYS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return { x1: 20 + Math.cos(a) * 11, y1: 20 + Math.sin(a) * 11, x2: 20 + Math.cos(a) * 15, y2: 20 + Math.sin(a) * 15 };
});

export function ThemeToggle({ theme, onToggle }) {
  const dark = theme === "dark";
  return (
    <button className={`theme-toggle ${dark ? "is-moon" : "is-sun"}`} onClick={onToggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"}>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <mask id="theme-toggle-crescent">
            <rect width="40" height="40" fill="#fff" />
            <circle className="theme-toggle-shade" cx="27" cy="14" r="9.5" fill="#000" />
          </mask>
        </defs>
        <g className="theme-toggle-rays">
          {RAYS.map((ray, i) => <line key={i} {...ray} />)}
        </g>
        <circle className="theme-toggle-orb" cx="20" cy="20" r="7.5" mask="url(#theme-toggle-crescent)" />
        <g className="theme-toggle-stars">
          <polygon points={starPoints(31, 27, 2.6, 0.7, 4)} />
          <polygon points={starPoints(9, 11, 1.8, 0.5, 4)} />
        </g>
      </svg>
    </button>
  );
}
