import React, { useEffect, useState, useRef, Suspense } from "react";
import {
  Bot,
  Pause,
  Play,
  StepForward,
  Settings2,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";
import { useDemo } from "./useDemo";
import { scenarios, maxPlayers } from "./common.mjs";
import { levels } from "./common.mjs";
import "./demo.css";
import { LevelControl, PlayCard } from "./Stage";

function Setup({ config, close, create, available }) {
  const [c, set] = useState(config);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="card demoSetup"
      onCancel={close}
      aria-label="Demo ayarları"
    >
      <div className="row">
        <h2>Demo ayarları</h2>
        <button aria-label="Kapat" onClick={close}>
          <X size={19} />
        </button>
      </div>
      <label>
        Senaryo
        <select
          value={c.scenario}
          onChange={(e) => set({ ...c, scenario: e.target.value })}
        >
          {Object.entries(scenarios).map(([key, title]) => (
            <option key={key} value={key}>
              {title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Oyun modu
        <select
          value={+c.mode}
          onChange={(e) =>
            set({
              ...c,
              mode: !!+e.target.value,
              bots: Math.max(+e.target.value ? 3 : 1, c.bots),
            })
          }
        >
          <option value={0}>Bireysel</option>
          <option value={1}>Takım</option>
        </select>
      </label>
      <label>
        Bot sayısı
        <select
          value={c.bots}
          onChange={(e) => set({ ...c, bots: +e.target.value })}
        >
          {Array.from({ length: maxPlayers - 1 }, (_, i) => i + 1)
            .slice(c.mode ? 2 : 0)
            .map((n) => (
              <option key={n} value={n}>
                {n} bot
              </option>
            ))}
        </select>
      </label>
      <label>
        Hedef kat
        <select
          value={c.height}
          onChange={(e) => set({ ...c, height: +e.target.value })}
        >
          {Array.from({ length: 25 }, (_, i) => i + 8).map((n) => (
            <option key={n} value={n}>
              {n}. kat
            </option>
          ))}
        </select>
      </label>
      <label>
        Zorluk
        <select
          value={c.level}
          onChange={(e) => set({ ...c, level: +e.target.value })}
        >
          {levels.map((s, i) => (
            <option key={i} value={i}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        Bahisli Merdiven
        <input
          type="checkbox"
          checked={c.bet}
          onChange={(e) => set({ ...c, bet: e.target.checked })}
        />
      </label>
      <small>
        Canlı oyundaki {available} soru kullanılır. Yeni demo açınca mevcut
        denemen sona erer.
      </small>
      <button className="primary big" onClick={() => create(c)}>
        <RotateCcw size={20} />
        Yeni demo başlat
      </button>
    </dialog>
  );
}
export default function DemoPage({ Logo, Tower, Panel, initialLevel }) {
  const [setup, open] = useState(false);
  const [switching, setSwitching] = useState<boolean | null>(null);
  const { r, send, restart, clock, error, retry } = useDemo(
    initialLevel,
    setup,
  );
  if (!r)
    return (
      <main className="single">
        <Logo />
        {error ? (
          <button onClick={retry}>{error} · Yeniden dene</button>
        ) : (
          <h2>Demo hazırlanıyor…</h2>
        )}
      </main>
    );
  const done = r.phase === "done",
    c = r.config;
  return (
    <div className="demoPage">
      <header className="matchHead">
        <a aria-label="Ana sayfa" href={location.pathname}>
          <Logo />
        </a>
        <div className="demoTitle">
          <Bot /> Demo Masası <small>{r.available} soru</small>
        </div>
        {!done && <LevelControl r={r} send={send} />}
        <div className="line">
          <span className="pill">
            <Trophy size={17} />
            {c.height}. kat
          </span>
          <button aria-label="Demo ayarları" onClick={() => open(true)}>
            <Settings2 size={18} />
            <span>Demo ayarları</span>
          </button>
        </div>
      </header>
      <div className="demoBar">
        <strong>
          Sen + {c.bots} bot · {scenarios[c.scenario]}
        </strong>
        <div className="line">
          <button
            aria-label={r.demoPaused ? "Devam et" : "Duraklat"}
            disabled={done}
            onClick={() => {
              send("pause", { value: !r.demoPaused });
            }}
          >
            {r.demoPaused ? <Play size={18} /> : <Pause size={18} />}
            {r.demoPaused ? "Devam et" : "Duraklat"}
          </button>
          <button
            disabled={done}
            onClick={() => {
              send("step");
            }}
          >
            <StepForward size={18} />
            Tek adım
          </button>
          <select
            aria-label="Oyun hızı"
            value={r.demoSpeed}
            onChange={(e) => {
              send("speed", { value: +e.target.value });
            }}
          >
            {[1, 2, 4, 8].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
        </div>
        <label>
          <input
            type="checkbox"
            checked={switching ?? r.auto}
            onChange={(e) => {
              const value = e.target.checked;
              setSwitching(value);
              send("auto", { value }).finally(() => setSwitching(null));
            }}
          />
          Benim yerime de oyna
        </label>
      </div>
      {setup && (
        <Setup
          config={c}
          close={() => open(false)}
          available={r.available}
          create={(config) => {
            open(false);
            restart(config);
          }}
        />
      )}
      <main className="game demoGame">
        <Suspense fallback={<p>Kule hazırlanıyor…</p>}>
          <Tower r={{ ...r, demoPaused: r.demoPaused || setup }} />
        </Suspense>
        {error && (
          <button role="alert" onClick={retry}>
            {error} · Tekrar dene
          </button>
        )}
        <PlayCard r={r} send={send}>
          <Panel
            r={r}
            send={send}
            left={Math.max(0, Math.ceil((r.until - clock) / 1000))}
          />
        </PlayCard>
      </main>
    </div>
  );
}
