import { Link } from "react-router-dom";
import { usePageTitle } from "../meta.js";
import { ARTICLES, DEMO_NOTE } from "../learn/articles.js";

// One guide page. The same text is written into static HTML at build time
// by scripts/prerender.mjs, so search engines see it without running the app.
// Guides are in English only.
export default function Guide({ slug }) {
  const a = ARTICLES.find((x) => x.slug === slug);
  usePageTitle(a.title, a.description, true);
  const others = ARTICLES.filter((x) => x.slug !== slug);
  return (
    <div className="page" style={{ paddingTop: 48 }}>
      <article className="prose" lang="en">
        <p className="eyebrow">Guide</p>
        <h1 className="h1">{a.h1}</h1>
        <p className="lede">{a.lede}</p>
        {a.sections.map((s) => (
          <section key={s.h}>
            <h2 className="h2">{s.h}</h2>
            {(s.p || []).map((para, i) => <p key={i} style={{ marginTop: 12 }}>{para}</p>)}
            {(s.faq || []).map((f) => (
              <div key={f.q} style={{ marginTop: 16 }}>
                <h3 className="strong" style={{ fontSize: "inherit", margin: 0 }}>{f.q}</h3>
                <p style={{ marginTop: 4 }}>{f.a}</p>
              </div>
            ))}
          </section>
        ))}
        <p className="muted" style={{ marginTop: 48 }}>{DEMO_NOTE}</p>
        <p className="row" style={{ marginTop: 24 }}>
          <Link className="btn" to="/rules">Read the full rules</Link>
          <Link className="btn btn-secondary" to="/">See the demo listings</Link>
        </p>
        <section>
          <h2 className="h2">More guides</h2>
          <ul style={{ marginTop: 12 }}>
            {others.map((o) => <li key={o.slug}><Link to={`/${o.slug}`}>{o.h1}</Link></li>)}
          </ul>
        </section>
      </article>
    </div>
  );
}
