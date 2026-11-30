// The page: the deck box, the spread of cards, and the card that flips into a page.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PROFILE, CARDS } from "./data/content.js";
import { T, THEMES, setTheme, initialTheme, saveTheme } from "./theme/tokens.js";
import { animateThemeChange } from "./theme/transition.js";
import { starPoints } from "./art/shapes.js";
import { EngravingDefs } from "./art/EngravingDefs.jsx";
import { CardFace, CardBack } from "./art/cards.jsx";
import { TarotBox } from "./art/TarotBox.jsx";
import { Heavens } from "./components/Heavens.jsx";
import { Sky } from "./components/Sky.jsx";
import { CursorLight } from "./components/CursorLight.jsx";
import { Letters } from "./components/Letters.jsx";
import { ThemeToggle } from "./components/ThemeToggle.jsx";
import { CardPage } from "./components/CardPage.jsx";

// ---------- the spread, in card widths ----------
// Each card: [x offset, how far it rises out of the box, rotation in degrees].
const FAN = [[-2.4, 2.38, -12], [-1.2, 2.8, -6], [0, 2.98, 0], [1.2, 2.8, 6], [2.4, 2.38, 12]];
const ROWS = [[-1.12, 4.66, -3], [0, 4.74, 0], [1.12, 4.66, 3], [-0.58, 2.6, -2], [0.58, 2.6, 2]];
// The order cards land in the fan: the outside pair first, the middle card last.
const FAN_ORDER = [2, 1, 0, 1, 2];
// The card backs that peek out of the open box: [x, y, rotation].
const PEEK = [[-0.04, -0.3, -2.5], [0.04, -0.24, 2], [0, -0.18, -0.5]];
// The little stars around a hovered card, as % of its width and height.
const SPARKS = [[-8, 6], [104, 2], [-6, 92], [102, 96], [48, -7]];

// ---------- timing, in ms (the CSS durations they line up with are noted) ----------
const FLIGHT_MS = 1200;      // card flies to page and back
const FLIGHT_EASE = "cubic-bezier(.65,0,.35,1)"; // matches --ease
const DECK_SETTLE_MS = 2450; // the deck opens and the last card lands
const DECK_BUSY_MS = 2400;   // the box ignores clicks while it opens or closes
const SWAP_MS = 360;         // the old page's text fades out before the next page's comes in
const HOVER_RELEASE_MS = 280;
const HOVER_SCALE = 1.06;    // matches the scale in .deck.is-settled .card.is-lifted .card-body

const HINTS = { closed: "Tap the deck", open: "Choose a card" };

// The page a card grows into: nearly the full window, capped in width.
function pageRect() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const margin = vw < 760 || vh < 520 ? 8 : 28;
  const width = Math.min(1180, vw - margin * 2), height = vh - margin * 2;
  return { left: (vw - width) / 2, top: (vh - height) / 2, width, height };
}

// Keyframes for the flight: lift off the spread, turn edge-on halfway, land face down as the page.
function flightFrames(from, to, forward) {
  const lift = { ...from, top: from.top - from.height * 0.12 };
  const mid = {
    left: (from.left + to.left) / 2, top: (from.top + to.top) / 2,
    width: (from.width + to.width) / 2, height: (from.height + to.height) / 2,
  };
  const frame = (b, rot, ry, s = 1) => ({
    left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px`,
    transform: `perspective(2200px) rotate(${rot}deg) rotateY(${ry}deg) scale(${s})`,
  });
  const frames = [
    frame(from, from.rot, 0),
    { ...frame(lift, from.rot * 0.6, 0, 1.04), offset: 0.18 },
    { ...frame(mid, 0, 90), offset: 0.55 },
    frame(to, 0, 180),
  ];
  return forward ? frames : frames.reverse().map((f) => (f.offset != null ? { ...f, offset: 1 - f.offset } : f));
}

// ---------- theme ----------
function useTheme() {
  const [theme, setThemeState] = useState(initialTheme);
  setTheme(theme); // the drawings read their colours from the current theme as they render

  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEMES[theme].META);
  }, [theme]);

  const toggle = (e) => {
    const next = theme === "dark" ? "light" : "dark";
    saveTheme(next);
    animateThemeChange(e.currentTarget, next, () => setThemeState(next));
  };
  return [theme, toggle];
}

export default function App() {
  const [theme, toggleTheme] = useTheme();

  const [open, setOpen] = useState(false);       // the deck is out of the box
  const [settled, setSettled] = useState(false); // ...and every card has landed
  const [size, setSize] = useState({ c: 96, rows: false }); // card width in px; fan or two rows
  const [lift, setLift] = useState(0);           // how far up the closed deck sits so it is centred on screen
  const [ready, setReady] = useState(false);     // transitions switch on only after the first measured frame
  const [hover, setHover] = useState(null);
  const [page, setPage] = useState(null);        // { id, phase: "in" | "open" | "out", geo: { from, to } }
  const [section, setSection] = useState(null);  // the section showing inside the open page
  const [swap, setSwap] = useState("in");        // its text fading "in" or "out"
  const [leavingScene, setLeavingScene] = useState(null); // the backdrop fading out under the next one
  const [status, setStatus] = useState("");      // announced to screen readers

  // The tab title follows the open card ("Work · Vinh Tran"); index.html holds the home title.
  useEffect(() => {
    const card = page && CARDS.find((c) => c.id === section);
    document.title = card ? `${card.label} · ${PROFILE.name}` : `${PROFILE.name} · Software Engineer`;
  }, [page, section]);

  const frameRef = useRef(null), headRef = useRef(null), mainRef = useRef(null);
  const stageRef = useRef(null), boxRef = useRef(null), flightRef = useRef(null);
  const cardRefs = useRef({});
  const timers = useRef({});
  const busyUntil = useRef(0);

  const layout = size.rows ? ROWS : FAN;
  const hoverIndex = CARDS.findIndex((c) => c.id === hover);

  const later = (name, fn, ms) => { clearTimeout(timers.current[name]); timers.current[name] = setTimeout(fn, ms); };
  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  // Size the cards to the space left under the heading, in both directions, and pick whichever
  // arrangement (one fanned row, or two rows) lets them be larger.
  useLayoutEffect(() => {
    const fit = () => {
      const m = mainRef.current;
      if (!m) return;
      const w = m.clientWidth - 8, h = m.clientHeight - 44;
      const fan = Math.min(w / 6.3, h / 4.95), rows = Math.min(w / 3.5, h / 6.7);
      const useRows = rows > fan * 1.12;
      const c = Math.max(36, Math.min(132, Math.floor(useRows ? rows : fan)));
      setSize((s) => (s.c === c && s.rows === useRows ? s : { c, rows: useRows }));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(mainRef.current);
    return () => ro.disconnect();
  }, []);

  // Measure how far to raise the closed deck so it is centred on screen (but never under the heading).
  useLayoutEffect(() => {
    const measure = () => {
      const st = stageRef.current, bx = boxRef.current, hd = headRef.current;
      if (!st || !bx) return;
      const boxCenter = st.getBoundingClientRect().bottom - bx.offsetHeight / 2;
      const floor = hd ? hd.getBoundingClientRect().bottom + bx.offsetHeight / 2 + 16 : 0;
      setLift(Math.min(0, Math.max(window.innerHeight / 2, floor) - boxCenter));
    };
    measure();
    window.addEventListener("resize", measure);
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => { window.removeEventListener("resize", measure); cancelAnimationFrame(raf); };
  }, [size]);

  // While a page is open, everything behind it is out of reach for keyboards and screen readers.
  useEffect(() => {
    if (frameRef.current) frameRef.current.inert = !!page;
  }, [page]);

  // Keep the open page filling the screen when the window is resized or the phone is turned.
  useEffect(() => {
    const onResize = () => setPage((p) => (p?.phase === "open" ? { ...p, geo: { ...p.geo, to: pageRect() } } : p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Once every card has landed, the spread responds to the pointer.
  useEffect(() => {
    if (!open) { setSettled(false); setHover(null); return undefined; }
    const t = setTimeout(() => {
      setSettled(true);
      setStatus(`The deck is open. ${CARDS.length} cards: ${CARDS.map((c) => c.label).join(", ")}.`);
    }, DECK_SETTLE_MS);
    return () => clearTimeout(t);
  }, [open]);

  // Escape closes the open page; Tab stays inside it.
  useEffect(() => {
    if (page?.phase !== "open") return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") { closePage(); return; }
      if (e.key !== "Tab" || !flightRef.current) return;
      const focusable = [...flightRef.current.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')]
        .filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Where card `id` is now, and the page it grows into. `asDrawn` measures the card as it looks
  // under the hover lift, so the flight starts exactly where the card is drawn.
  function geometry(id, { asDrawn = false } = {}) {
    const el = cardRefs.current[id];
    const body = asDrawn && el.querySelector(".card-body");
    const r = (body || el).getBoundingClientRect();
    const k = body && el.classList.contains("is-lifted") ? HOVER_SCALE : 1;
    const w = el.offsetWidth * k, h = el.offsetHeight * k;
    const rot = layout[CARDS.findIndex((c) => c.id === id)][2];
    return {
      from: { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h, rot },
      to: pageRect(),
    };
  }

  function openPage(id) {
    if (page || !settled) return;
    const geo = geometry(id, { asDrawn: true }); // measured before the hover lift is released
    setHover(null);
    setSection(id); setSwap("in");
    setPage({ id, phase: "in", geo });
  }
  function closePage() {
    if (page?.phase !== "open") return;
    const id = section || page.id;
    setPage({ id, phase: "out", geo: geometry(id) });
  }
  function showSection(id) {
    if (!page || id === section) return;
    setSwap("out");
    later("swap", () => {
      setLeavingScene(section);
      later("scene", () => setLeavingScene(null), 3000); // safety net; normally removed when its fade ends
      setSection(id); setPage((p) => (p ? { ...p, id } : p)); setSwap("in");
      document.querySelector(".page-scroll")?.scrollTo({ top: 0 });
    }, SWAP_MS);
  }
  function toggleBox() {
    const now = Date.now();
    if (page || now < busyUntil.current) return;
    busyUntil.current = now + DECK_BUSY_MS;
    if (open) setStatus("The deck is closed.");
    setOpen((o) => !o);
  }
  function focusCard(id) {
    if (frameRef.current) frameRef.current.inert = false; // the deck is reachable again before focus returns to it
    requestAnimationFrame(() => cardRefs.current[id]?.focus({ preventScroll: true }));
  }

  // The hovered card tilts toward the pointer; the button itself never moves, so the hover can't flicker.
  function tilt(e) {
    if (!settled) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    el.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  }
  function untilt(e) {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  }
  function enter(id) {
    if (!settled || page) return;
    clearTimeout(timers.current.hover);
    setHover(id);
  }
  function leave() { later("hover", () => setHover(null), HOVER_RELEASE_MS); }

  // The flip-and-grow runs before paint, and the animation is dropped once the settled page is drawn.
  useLayoutEffect(() => {
    const el = flightRef.current;
    if (!el || !page || page.phase === "open") return undefined;
    const opening = page.phase === "in";
    if (opening) el.focus({ preventScroll: true }); // focus moves into the page as soon as it starts opening
    const anim = el.animate(flightFrames(page.geo.from, page.geo.to, opening), { duration: FLIGHT_MS, easing: FLIGHT_EASE, fill: "forwards" });
    anim.onfinish = () => {
      if (opening) { setPage((p) => (p ? { ...p, phase: "open" } : p)); return; }
      const id = page.id;
      setPage(null); setSection(null); focusCard(id);
    };
    return () => { anim.onfinish = null; anim.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page?.phase]);

  useEffect(() => {
    if (page?.phase === "open") document.getElementById("page-close")?.focus({ preventScroll: true });
  }, [page?.phase]);

  const away = page ? (page.phase === "open" ? section : page.id) : null; // the card that left the spread
  const active = CARDS.find((c) => c.id === hover);
  const hint = !open ? HINTS.closed : settled ? HINTS.open : "";
  const deckClass = ["deck", size.rows && "is-rows", open && "is-open", settled && "is-settled", settled && hover && "has-hover"]
    .filter(Boolean).join(" ");

  return (
    <div className="app" data-theme={theme}>
      <EngravingDefs />
      <Heavens />
      <Sky />
      <CursorLight />
      <div ref={frameRef} className="frame">
        {/* the heading: the name, or the hovered card's page */}
        <header ref={headRef} className="masthead">
          <div className={`masthead-layer ${active ? "" : "is-on"}`} aria-hidden={!!active}>
            <p className="eyebrow">{PROFILE.eyebrow}</p>
            <h1 className="display-title"><span className="sr-only">{PROFILE.name}</span><Letters text={PROFILE.name} delay={200} /></h1>
          </div>
          {CARDS.map((c) => (
            <div key={c.id} className={`masthead-layer ${hover === c.id ? "is-on" : ""}`} aria-hidden={hover !== c.id}>
              <p className="eyebrow">{c.numeral} · {c.arcana}</p>
              <p className="display-title" role="presentation">{c.label}</p>
            </div>
          ))}
        </header>

        <main ref={mainRef} className="deck-area">
          <p className="sr-only" role="status" aria-live="polite">{status}</p>
          <div ref={stageRef} id="deck" className={deckClass} style={{ "--c": `${size.c}px` }} role="group" aria-label="Deck of tarot cards">
            <div className={`deck-lift ${ready ? "" : "is-still"}`}
              style={{ transform: `translateY(${open ? 0 : lift}px)`, transitionDelay: open ? "0ms" : "1250ms" }}>
              <span className="deck-shadow" aria-hidden="true" />
              <span className="deck-lid-hinge" aria-hidden="true">
                <span className="deck-lid" style={{ transitionDelay: open ? "200ms" : "1350ms" }}><span /><i /></span>
              </span>

              {PEEK.map(([x, y, r], i) => (
                <span key={i} className="peek" aria-hidden="true"
                  style={{
                    transform: open ? `translate(calc(var(--c) * ${x}), calc(var(--c) * ${y})) rotate(${r}deg)` : "none",
                    transitionDelay: `${open ? 300 + i * 60 : 1100 + i * 40}ms`,
                  }}>
                  <CardBack />
                </span>
              ))}

              {CARDS.map((c, i) => {
                const [x, rise, rot] = layout[i];
                const order = size.rows ? i : FAN_ORDER[i];
                const lifted = hover === c.id;
                const lean = settled && hoverIndex >= 0 && i !== hoverIndex ? Math.sign(i - hoverIndex) : 0; // neighbours lean aside
                const isAway = away === c.id ? "is-away" : "";
                return (
                  <span key={c.id} className="card-rise"
                    style={{
                      transform: open ? `translateY(calc(var(--c) * ${-rise}))` : "none",
                      transitionDelay: `${open ? 560 + i * 90 : 620 + (4 - i) * 60}ms`,
                    }}>
                    <span className={`card-spread ${lifted ? "is-hot" : ""}`}
                      style={{
                        transform: open ? `translateX(calc(var(--c) * ${x + lean * 0.07})) rotate(${rot + lean * 2.5}deg)` : "none",
                        transitionDelay: `${settled ? 0 : open ? 1180 + order * 110 : (4 - i) * 50}ms`,
                      }}>
                      <span className="card-sparks" aria-hidden="true">
                        {SPARKS.map(([sx, sy], k) => (
                          <svg key={k} viewBox="0 0 20 20" style={{ left: `${sx}%`, top: `${sy}%`, transitionDelay: lifted ? `${k * 70}ms` : "0ms" }}>
                            <polygon points={starPoints(10, 10, 9, 2, 4)} fill={T.INK} />
                          </svg>
                        ))}
                      </span>
                      <button
                        ref={(el) => { cardRefs.current[c.id] = el; }}
                        className={`card ${isAway} ${lifted ? "is-lifted" : ""}`}
                        tabIndex={open ? 0 : -1}
                        aria-hidden={!open}
                        aria-label={`${c.label}, ${c.arcana}. Open the ${c.label} page`}
                        onClick={() => openPage(c.id)}
                        onMouseEnter={() => enter(c.id)} onMouseLeave={(e) => { untilt(e); leave(); }}
                        onMouseMove={tilt}
                        onFocus={() => enter(c.id)} onBlur={leave}
                      >
                        <span className="card-body">
                          <span className={`card-art ${open ? "is-drawing" : ""}`} style={{ "--card-delay": `${1300 + order * 110}ms` }}>
                            <CardFace card={c} uid="fan" />
                          </span>
                          <span className="card-mute" aria-hidden="true" />
                          <span className="card-sheen" style={{ animationDelay: `${2300 + order * 120}ms` }} />
                          <span className="card-hover-sheen" aria-hidden="true" />
                          <span className="card-glare" aria-hidden="true" />
                        </span>
                      </button>
                      <span className={`card-label ${isAway}`} aria-hidden="true"
                        style={{ transitionDelay: settled && !hover ? `${order * 90}ms` : "0ms" }}>{c.label}</span>
                    </span>
                  </span>
                );
              })}

              <button ref={boxRef} className="deck-box" onClick={toggleBox} aria-label={open ? "Put the cards back in the box" : "Open the deck of cards"} aria-expanded={open} aria-controls="deck">
                <span className="deck-box-body"><TarotBox /></span>
              </button>
              <p className="deck-hint" aria-hidden="true">
                {Object.values(HINTS).map((t) => <span key={t} className={hint === t ? "is-on" : ""}>{t}</span>)}
              </p>
            </div>
          </div>
        </main>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </div>

      {page && <div className={`overlay is-${page.phase}`} onClick={closePage} aria-hidden="true" />}
      {page && (
        <CardPage ref={flightRef} page={page} section={section} swap={swap}
          leavingScene={leavingScene} onSceneGone={() => setLeavingScene(null)}
          onClose={closePage} onShowSection={showSection} />
      )}
    </div>
  );
}
