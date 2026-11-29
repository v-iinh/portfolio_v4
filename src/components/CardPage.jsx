// The card that flies out of the spread, flips over and grows into its page. App drives the flight
// (see openPage / closePage); this draws the card's front and the page on its back.
import { forwardRef } from "react";
import { CARDS } from "../data/content.js";
import { CardFace } from "../art/cards.jsx";
import { PageBackdrop } from "../art/PageBackdrops.jsx";
import { SectionBody } from "./SectionBody.jsx";
import { Letters } from "./Letters.jsx";

export const CardPage = forwardRef(function CardPage(
  { page, section, leavingScene, onSceneGone, swap, onClose, onShowSection }, ref,
) {
  const open = page.phase === "open";
  const flyingCard = CARDS.find((c) => c.id === page.id);
  const current = CARDS.find((c) => c.id === section);
  const box = open ? page.geo.to : page.geo.from;
  const { width, height } = page.geo.to;

  return (
    <section ref={ref} className={`flight ${open ? "is-open" : ""}`}
      style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
      role="dialog" aria-modal="true" aria-labelledby="page-title" tabIndex={-1}>
      <div className="flight-front" aria-hidden="true"><CardFace card={flyingCard} uid="fly" /></div>
      <div className="flight-back">
        <div className="page" style={{ width, height }}>
          {/* switching pages crossfades the scenes: the old one fades out under the new one */}
          {leavingScene && leavingScene !== current.id && (
            <div className="page-art is-leaving" aria-hidden="true" key={`art-${leavingScene}`}
              onAnimationEnd={(e) => { if (e.target === e.currentTarget) onSceneGone(); }}>
              <PageBackdrop id={leavingScene} />
            </div>
          )}
          <div className="page-art" aria-hidden="true" key={`art-${current.id}`}><PageBackdrop id={current.id} /></div>
          <div className="page-frame" aria-hidden="true" />
          <button id="page-close" className="page-close" onClick={onClose} aria-label="Return the card to the deck"><span /><span /></button>
          <div className="page-scroll">
            <div className={`page-content is-${swap}`} key={current.id}>
              <p className="eyebrow">{current.numeral} · {current.arcana}</p>
              <h2 id="page-title" className="page-title"><span className="sr-only">{current.label}</span><Letters text={current.label} delay={250} /></h2>
              <SectionBody id={current.id} />
              <nav className="page-nav" aria-label="Other cards">
                {CARDS.filter((c) => c.id !== current.id).map((c) => (
                  <button key={c.id} onClick={() => onShowSection(c.id)}>{c.label}</button>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
