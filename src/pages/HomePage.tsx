import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { links, type Copy } from "../content";
import { useChat } from "../useChat";
import "./home.css";

export default function HomePage({ t, noteCount, onToggleLang }: { t: Copy; noteCount: number; onToggleLang: () => void }) {
  const { ask, answer, loading, error } = useChat(t);
  const [input, setInput] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
    setInput("");
  };

  return (
    <div className="home">
      <div className="wrap">
        <header className="top">
          <div>
            <strong>{t.name}</strong>
            <span>{t.role}</span>
          </div>
          <nav>
            <Link to="/notes">{t.nav.notes}{noteCount > 0 && <sup>{noteCount}</sup>}</Link>
            <a href={links.medium} target="_blank" rel="noopener noreferrer">{t.nav.articles}</a>
            <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="#timeline">{t.nav.timeline}</a>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer">{t.nav.contact}</a>
            <button type="button" className="lang" onClick={onToggleLang}>{t.nav.switchTo}</button>
          </nav>
        </header>

        <section className="hero">
          <h1>{t.headline}</h1>
          <Link to="/dunya" className="cat">
            <img src="/models/cat-sitting.png" alt="" width={300} height={300} />
            <span>{t.cat.title}<small>{t.cat.hint}</small></span>
          </Link>
        </section>

        <section className="ask">
          <div className="chips">
            {t.questions.map((item) => (
              <button type="button" key={item.q} aria-pressed={answer?.question === item.q} disabled={loading} onClick={() => ask(item.q)}>
                {item.q}
              </button>
            ))}
          </div>
          <form onSubmit={submit}>
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder={t.chat.placeholder} aria-label={t.chat.placeholder} />
            <button type="submit" disabled={loading || !input.trim()}>{t.chat.send}</button>
          </form>
          <div className="answer" aria-live="polite">
            {answer && <small>{answer.question}</small>}
            <p>{loading ? t.chat.thinking : error ?? answer?.text ?? t.chat.idle}</p>
          </div>
          <p className="fine">{t.chat.disclaimer}</p>
        </section>

        <section className="projects" aria-label={t.projectsTitle}>
          <div className="track">
            {/* The second copy only exists so the loop has no gap. */}
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-hidden={copy || undefined}>
                {[...t.projects, ...t.projects].map((project, i) => (
                  <li key={i} aria-hidden={i >= t.projects.length || undefined}>
                    <b>{project.name}</b>
                    <span>{project.about}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </section>

        <a className="astro" href={links.astrology} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">✦</span> {t.astrology} <span aria-hidden="true">→</span>
        </a>

        <section id="timeline" aria-labelledby="timeline-title">
          <h2 id="timeline-title">{t.timelineTitle}</h2>
          <ol className="timeline">
            {t.timeline.map((step) => (
              <li key={step.year}><b>{step.year}</b><span>{step.text}</span></li>
            ))}
          </ol>
        </section>

        <a className="closing" href={links.linkedin} target="_blank" rel="noopener noreferrer">{t.closing} →</a>
      </div>
    </div>
  );
}
