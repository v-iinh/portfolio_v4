// The pages printed on the back of each card: one quiet column of entries.
import { ABOUT, EDUCATION, WORK, PROJECTS, CONTACT } from "../data/content.js";

function Entry({ title, sub, meta, text, href }) {
  return (
    <li className="entry">
      <div className="entry-head">
        <h3 className="entry-title">{title}</h3>
        {meta && <span className="entry-meta">{meta}</span>}
      </div>
      {sub && <p className="entry-sub">{sub}</p>}
      <p className="entry-text">
        {href ? <a href={href} target="_blank" rel="noreferrer">{text}</a> : text}
      </p>
    </li>
  );
}

// Each page maps its content onto the same entry fields.
const PAGES = {
  education: { items: EDUCATION, entry: (e) => ({ key: e.institution, title: e.institution, sub: e.degree, meta: e.when, text: e.text }) },
  work: { items: WORK, entry: (w) => ({ key: w.org, title: w.role, sub: w.org, meta: w.when, text: w.text }) },
  about: { lead: ABOUT.description, items: ABOUT.items, entry: (a) => ({ key: a.category, title: a.category, text: a.text }) },
  projects: { items: PROJECTS, entry: (p) => ({ key: p.name, title: p.name, sub: p.stack, meta: p.when, text: p.text }) },
  contact: { items: CONTACT, entry: (c) => ({ key: c.type, title: c.type, text: c.display, href: c.value }) },
};

export function SectionBody({ id }) {
  const page = PAGES[id];
  if (!page) return null;
  return (
    <>
      {page.lead && <p className="page-lead">{page.lead}</p>}
      <ul className="entries">
        {page.items.map((item) => {
          const { key, ...entry } = page.entry(item);
          return <Entry key={key} {...entry} />;
        })}
      </ul>
    </>
  );
}
