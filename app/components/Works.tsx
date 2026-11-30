import { works } from "../_lib/site";

export default function Works() {
  return (
    <section id="work" className="works">
      <header className="section-head" data-reveal>
        <p className="chapter">
          <b lang="ja">第一話</b> Chapter 01
        </p>
        <h2>Work</h2>
      </header>
      <ol className="panels">
        {works.map((work) => (
          <li key={work.company} className="panel" data-panel data-slash>
            <span className="panel-kanji" lang="ja" aria-hidden>
              {work.kanji}
            </span>
            <p className="panel-years">{work.years}</p>
            <h3>{work.company}</h3>
            <p className="panel-role">{work.role}</p>
            <p className="panel-stat">
              <b>{work.stat}</b>
              <span>{work.statLabel}</span>
            </p>
            <ul className="chips">
              {work.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
