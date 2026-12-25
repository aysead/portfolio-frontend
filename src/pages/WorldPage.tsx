import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { Copy, Lang } from "../content";
import { useChat } from "../useChat";
import { startWorld, SECRET_COUNT } from "../world/game";
import { secretNames, stations, type StationId } from "../world/stations";
import "./world.css";

const ui = {
  tr: { back: "← Siteye dön", loading: "Dünya yükleniyor…", error: "3B dünya açılamadı. Tarayıcınız WebGL desteklemiyor olabilir.", keys: "Yürü: ok tuşları / WASD ya da ekrana basın · Koş: Shift · Zıpla: boşluk · Miyav: E", moved: "Devrilen", cats: "Buradaki kedi", shared: "Bu dünyadaki diğer ziyaretçiler sizi kedi olarak görür.", secrets: "Sürpriz", meow: "Miyav", jump: "Zıpla", sound: "Ses", on: "açık", off: "kapalı", all: "Hepsini buldunuz. Tacınız hayırlı olsun!" },
  en: { back: "← Back to the site", loading: "Loading the world…", error: "The 3D world couldn't start. Your browser may not support WebGL.", keys: "Walk: arrows / WASD or press the ground · Run: Shift · Jump: space · Meow: E", moved: "Knocked over", cats: "Cats here", shared: "Other visitors in this world see you as a cat.", secrets: "Surprises", meow: "Meow", jump: "Jump", sound: "Sound", on: "on", off: "off", all: "You found them all. Enjoy your crown!" },
};

export default function WorldPage({ t, lang }: { t: Copy; lang: Lang }) {
  const holder = useRef<HTMLDivElement>(null);
  const game = useRef<ReturnType<typeof startWorld> | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [stationId, setStationId] = useState<StationId | null>("home");
  const [score, setScore] = useState(0);
  const [secrets, setSecrets] = useState(0);
  const [guests, setGuests] = useState(0);
  const [toast, setToast] = useState("");
  const [muted, setMuted] = useState(false);
  const [input, setInput] = useState("");
  const chat = useChat(t);
  const words = ui[lang];
  const station = stations.find((s) => s.id === stationId);

  useEffect(() => {
    let timer = 0;
    try {
      game.current = startWorld(holder.current!, lang, {
        onReady: () => setStatus("ready"),
        onError: () => setStatus("error"),
        onStation: setStationId,
        onScore: setScore,
        onGuests: setGuests,
        onSecret: (key, count) => {
          setSecrets(count);
          setToast(count === SECRET_COUNT ? words.all : secretNames[lang][key]);
          window.clearTimeout(timer);
          timer = window.setTimeout(() => setToast(""), 4000);
        },
      });
    } catch (err) {
      console.error(err);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL is only known to be missing here
      setStatus("error");
    }
    return () => {
      window.clearTimeout(timer);
      game.current?.dispose();
      game.current = null;
    };
  }, [lang, words]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    chat.ask(input);
    setInput("");
  };

  return (
    <div className="world">
      <div ref={holder} className="stage" />
      <div className="hud">
        <Link to="/">{words.back}</Link>
        <p>{words.keys}</p>
        <p><b>{words.moved}: {score}</b> · <b>{words.secrets}: {secrets}/{SECRET_COUNT}</b> · <b>{words.cats}: {guests + 1}</b></p>
        <p>{words.shared}</p>
      </div>
      <div className="actions">
        <button type="button" onClick={() => setMuted(game.current?.toggleSound() ?? false)}>{words.sound}: {muted ? words.off : words.on}</button>
        <button type="button" onClick={() => game.current?.meow()}>{words.meow}</button>
        <button type="button" onClick={() => game.current?.jump()}>{words.jump}</button>
      </div>
      {status !== "ready" && <div className="veil" role="status">{status === "error" ? words.error : words.loading}</div>}
      {toast && <div className="toast" role="status">{toast}</div>}
      {station && status === "ready" && (
        <section className="panel" aria-live="polite">
          <h2>{station.title[lang]}</h2>
          {station.body[lang].map((line) => <p key={line}>{line}</p>)}
          {station.links && (
            <p>{station.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}</p>
          )}
          {station.id === "assistant" && (
            <>
              <div className="chips">
                {t.questions.slice(0, 3).map((item) => (
                  <button type="button" key={item.q} disabled={chat.loading} onClick={() => chat.ask(item.q)}>{item.q}</button>
                ))}
              </div>
              <form onSubmit={submit}>
                <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder={t.chat.placeholder} aria-label={t.chat.placeholder} />
                <button type="submit" disabled={chat.loading || !input.trim()}>{t.chat.send}</button>
              </form>
              {(chat.loading || chat.error || chat.answer) && <p className="reply">{chat.loading ? t.chat.thinking : chat.error ?? chat.answer?.text}</p>}
              {chat.answer?.note && <p className="fine">{chat.answer.note}</p>}
              <p className="fine">{t.chat.disclaimer}</p>
            </>
          )}
        </section>
      )}
    </div>
  );
}
