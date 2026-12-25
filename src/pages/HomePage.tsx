import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { links, type CardId, type Copy } from "../content";
import { useChat } from "../useChat";
import "./home.css";

export default function HomePage({ t, noteCount, onToggleLang }: { t: Copy; noteCount: number; onToggleLang: () => void }) {
  const { ask, answer, loading, error } = useChat(t);
  const [input, setInput] = useState("");
  const used: CardId[] = answer?.sources ?? [];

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
          <div>
            <h1>{t.headline[0]} <em>{t.headline[1]}</em></h1>
            <p>{t.lede}</p>
          </div>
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
            {answer && <small>{answer.question}{used.length > 0 && ` · ${t.chat.used}: ${used.length}`}</small>}
            <p>{loading ? t.chat.thinking : error ?? answer?.text ?? t.chat.idle}</p>
            {answer?.note && <small>{answer.note}</small>}
          </div>
          <p className="fine">{t.chat.disclaimer}</p>
        </section>

        <section aria-labelledby="cards-title">
          <h2 id="cards-title">{t.cardsTitle}</h2>
          <ul className={used.length ? "cards picking" : "cards"}>
            {t.cards.map((card) => {
              const rank = used.indexOf(card.id);
              return (
                <li key={card.id} className={rank >= 0 ? "hit" : undefined}>
                  <div className="tag">
                    <span>{card.tag}</span>
                    {rank >= 0 && <b>{t.chat.source} {rank + 1}</b>}
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </li>
              );
            })}
          </ul>
        </section>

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
