import React, { useEffect, useState, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import QRCode from "qrcode";
import {
  Bot,
  Trophy,
  ChevronsUp,
  Monitor,
  Smartphone,
  ArrowRight,
  Users,
  BookOpen,
  Copy,
  Check,
  Pause,
  Play,
  Home,
  Settings2,
  RotateCcw,
  ExternalLink,
  Timer,
  Vote,
  Lock,
  ArrowUp,
  ArrowDown,
  MapPin,
} from "lucide-react";
import {
  levels,
  maxPlayers,
  icons,
  colors,
  categories,
  teams,
  stops,
  defaults,
  ranges,
} from "./common.mjs";
import "@fontsource-variable/nunito";
import "./style.css";
import "./play.css";
import { LevelControl, Wheel, PlayCard, TimeRing, CategoryIcon } from "./Stage";
const Tower = lazy(() => import("./Tower"));
const DemoPage = lazy(() => import("./DemoPage"));
const query = new URLSearchParams(location.search);
const role = query.get("role") || "player";
const code = query.get("code")?.toUpperCase() || "";
const base = location.origin + location.pathname;
const url = (c: string, mode = "player") =>
  base + "?code=" + encodeURIComponent(c) + "&role=" + mode;
const key = (c = code, k = role) => "kule:v1:" + k + ":" + c;
const levelKey = "kule:level";
const initial = () => Number(localStorage.getItem(levelKey) || 1);
const api = (import.meta.env.VITE_API_ORIGIN || "") + "/api/kule";
const token = role === "watch" ? "" : localStorage.getItem(key());
const format = (x: number) =>
  Number((x / 2520).toFixed(3)).toLocaleString("tr");
function DemoLink({ separate = false }) {
  return (
    <a
      className="btn demoLink"
      href={base + "?demo=1"}
      target={separate ? "_blank" : undefined}
      rel="noopener"
    >
      <Bot size={21} /> Demo Masası {separate && <ExternalLink size={16} />}
    </a>
  );
}
function Logo() {
  return (
    <div className="logo">
      <ChevronsUp strokeWidth={4} />
      KULE
    </div>
  );
}
function Badge({ x }: { x: any }) {
  return (
    <span className="badge" style={{ background: colors[x.color] }}>
      {icons[x.avatar]} {x.name}
    </span>
  );
}
function Rules({ bet = false }) {
  return (
    <details>
      <summary>
        <BookOpen size={19} /> Nasıl oynanır?
      </summary>
      <p>
        Herkes kategoriye oy verir ve aynı soruyu telefonundan yanıtlar. Doğru
        yanıt bir kat yükseltir. Hız puan getirmez.
      </p>
      <p>
        Asansör katında başladığın turda bilirsen iki kat çıkabilirsin. Başka
        aday varsa sayıya en yakın tahmin kazanır. Diğerleri bir kat çıkar.
      </p>
      {bet && (
        <p>
          Bahisli Merdiven bir kez oynanır. Kategoriye oy vermeden önce seç. Bilirsen +2,
          bilemezsen −1 kat. O tur asansör yok.
        </p>
      )}
      <p>
        Çatıya tek başına varırsan kazanırsın. Aynı anda varanlar üç tahmin
        sorusunda yarışır. Eşitlikte paylaşabilir veya devam edebilirsiniz.
      </p>
    </details>
  );
}
function Landing({ send, busy }) {
  const [input, set] = useState("");
  return (
    <main className="landing">
      <div className="cover" />
      <div className="menu">
        <Logo />
        <div className="tagline">
          <MapPin size={19} /> Ankara <i /> <Users size={19} />
          2–{maxPlayers} oyuncu
        </div>
        <section className="card">
          <h1>Çatıya ilk kim çıkacak?</h1>
          <button
            className="primary big"
            disabled={busy}
            onClick={() => send("create", { level: initial() })}
          >
            <Monitor /> Masa kur <ArrowRight />
          </button>
          <DemoLink />
          <div className="divider">veya kodla katıl</div>
          <form
            className="line"
            onSubmit={(e) => {
              e.preventDefault();
              location.href = url(input);
            }}
          >
            <input
              aria-label="Masa kodu"
              className="code"
              value={input}
              maxLength={6}
              placeholder="Masa kodu"
              onChange={(e) =>
                set(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g, ""))
              }
            />
            <button disabled={input.length !== 6}>
              <Smartphone />
              Katıl
            </button>
          </form>
          <Rules />
        </section>
      </div>
    </main>
  );
}
function Join({ send, busy }) {
  const [avatar, pick] = useState(0),
    [color, tint] = useState(0),
    [name, set] = useState("");
  return (
    <main className="single">
      <Logo />
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          send("join", { avatar, color, name });
        }}
      >
        <h2>Masaya katıl · {code}</h2>
        <input
          maxLength={14}
          required
          placeholder="Adın"
          aria-label="Adın"
          value={name}
          onChange={(e) => set(e.target.value)}
        />
        <h3>Piyonunu seç</h3>
        <div className="avatars">
          {icons.map((a, i) => (
            <button
              type="button"
              key={i}
              className={avatar === i ? "selected" : ""}
              onClick={() => {
                pick(i);
                tint(i);
              }}
            >
              {a}
            </button>
          ))}
        </div>
        <h3>Rengini seç</h3>
        <div className="avatars colors">
          {colors.map((c, i) => (
            <button
              type="button"
              key={i}
              aria-label={"Renk " + (i + 1)}
              style={{ background: c }}
              onClick={() => tint(i)}
            >
              {color === i && <Check />}
            </button>
          ))}
        </div>
        <button className="primary big" disabled={busy || !name.trim()}>
          Katıl <ArrowRight />
        </button>
      </form>
      <a className="light" href={base}>
        Ana sayfa
      </a>
    </main>
  );
}
function Difficulty({ value, set }) {
  return (
    <div className="choices">
      {levels.map((s, i) => (
        <button
          className={value === i ? "primary" : ""}
          key={i}
          onClick={() => set(i)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
function Options({ r, send }) {
  const s = r.s;
  const update = (v) => send("settings", { settings: { ...s, ...v } });
  const [a, b, c] = stops(s.height);
  return (
    <>
      <div className="choices">
        {["Bireysel", "Takım"].map((t, i) => (
          <button
            className={+s.mode === i ? "primary" : ""}
            key={t}
            onClick={() => update({ mode: !!i })}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="row">
        <b>Hedef kat</b>
        <div className="line">
          <button
            disabled={s.height <= 8}
            onClick={() => update({ height: s.height - 1 })}
          >
            −
          </button>
          <strong>{s.height}</strong>
          <button
            disabled={s.height >= 32}
            onClick={() => update({ height: s.height + 1 })}
          >
            +
          </button>
        </div>
      </div>
      <div className="sub">
        Asansörler · A {a} → {a + 2}　 B {b} → {b + 2}　 C {c} → {c + 2}
      </div>
      <h3>Soru zorluğu</h3>
      <Difficulty
        value={s.level}
        set={(level) => {
          localStorage.setItem(levelKey, level);
          update({ level });
        }}
      />
      <details>
        <summary>
          <Settings2 /> Diğer ayarlar
        </summary>
        {[
          ["vote", "Oylama"],
          ["question", "Ortak soru"],
          ["number", "Tahmin"],
        ].map(([k, label]) => (
          <label key={k} className="row">
            {label}
            <select
              value={s[k]}
              onChange={(e) => update({ [k]: +e.target.value })}
            >
              {Array.from(
                { length: ranges[k][1] - ranges[k][0] + 1 },
                (_, i) => ranges[k][0] + i,
              ).map((n) => (
                <option key={n} value={n}>
                  {n} sn
                </option>
              ))}
            </select>
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            checked={s.bet}
            onChange={() => update({ bet: !s.bet })}
          />{" "}
          Bahisli Merdiven
        </label>
        <h3>En az 5 kategori</h3>
        {categories.map((name, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={s.cats.includes(i)}
              disabled={s.cats.length === 5 && s.cats.includes(i)}
              onChange={() =>
                update({
                  cats: s.cats.includes(i)
                    ? s.cats.filter((x) => x !== i)
                    : [...s.cats, i],
                })
              }
            />
            {name}
          </label>
        ))}
      </details>
    </>
  );
}
function Invite({ host }) {
  const [qr, set] = useState(""),
    [copied, copy] = useState(false);
  const invite = url(code);
  useEffect(() => {
    QRCode.toDataURL(invite, {
      width: 300,
      margin: 4,
      errorCorrectionLevel: "M",
      color: { dark: "#201459", light: "#ffffff" },
    }).then(set);
  }, []);
  return (
    <div className="invite">
      <h2>Telefondan katıl</h2>
      {host && <>
        <p className="sub">Bu ekran masayı yönetir. Oynamak için QR kodu okut veya ayrı sekmede katıl.</p>
        <a className="btn" href={invite} target="_blank" rel="noopener"><ExternalLink size={18} /> Oyuncu olarak katıl</a>
      </>}
      {qr && <img className="qr" src={qr} alt="Davet QR kodu" />}
      <div className="roomCode">{code}</div>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(invite);
            copy(true);
            setTimeout(() => copy(false), 2000);
          } catch {
            prompt("Davet bağlantısı", invite);
          }
        }}
      >
        {copied ? <Check /> : <Copy />}
        {copied ? "Kopyalandı" : "Daveti kopyala"}
      </button>
      {["localhost", "127.0.0.1"].includes(location.hostname) && (
        <p className="sub">Telefon için bilgisayarın yerel ağ adresinden aç.</p>
      )}
    </div>
  );
}
function Lobby({ r, send }) {
  const me = r.members.find((m) => m.id === r.id),
    host = r.id === 0;
  return (
    <main className={"lobby " + (me ? "phone" : "")}>
      {!me && (
        <section className="card">
          <Invite host={host} />
        </section>
      )}
      <section className="card">
        <h2>
          <Users /> Oyuncular · {r.members.length}/{maxPlayers}
        </h2>
        {!r.members.length && <p>İlk oyuncu bekleniyor…</p>}
        {r.members.map((m) => (
          <div className="row" key={m.id}>
            <Badge x={m} />
            {r.s.mode && teams[m.team]}
            <small>
              {!m.online ? "Çevrimdışı" : m.ready ? "✓ Hazır" : "Bekliyor"}
            </small>
          </div>
        ))}
        {me && r.s.mode && (
          <label>
            Takımın{" "}
            <select
              value={me.team}
              onChange={(e) => send("team", { value: +e.target.value })}
            >
              {teams.map((t, i) => (
                <option value={i} key={t}>
                  {icons[i]} {t}
                </option>
              ))}
            </select>
          </label>
        )}
        {me && (
          <button
            className="primary big"
            onClick={() => send("ready", { value: !me.ready })}
          >
            {me.ready ? "Hazır değilim" : "Hazırım"}
          </button>
        )}
        {!host && (
          <p className="sub">
            {r.s.height}. kat · {levels[r.s.level]} ·{" "}
            {r.s.mode ? "Takım" : "Bireysel"}
          </p>
        )}
        <Rules bet={r.s.bet} />
      </section>
      {host && (
        <section className="card">
          <h2>Masa ayarları</h2>
          <Options r={r} send={send} />
          <button
            className="primary big"
            disabled={r.members.length < 2 || r.members.some((m) => !m.ready)}
            onClick={() => send("start")}
          >
            <Play /> Oyunu başlat
          </button>
        </section>
      )}
    </main>
  );
}
function Paused({ r, send }) {
  const [def, set] = useState(initial),
    [level, change] = useState(r.next ?? r.s.level);
  return (
    <>
      <h1>Oyun duraklatıldı</h1>
      {r.id === 0 && (
        <>
          <h3>Yeni oyunlar için varsayılan</h3>
          <Difficulty value={def} set={set} />
          {
            <>
              <h3>Bu maç için</h3>
              <Difficulty value={level} set={change} />
              <p>Bir sonraki sorudan itibaren geçerli olur.</p>
            </>
          }
          <button
            className="primary big"
            onClick={() => {
              localStorage.setItem(levelKey, String(def));
              send("resume", { level });
            }}
          >
            <Play />
            Kaydet ve devam et
          </button>
        </>
      )}
    </>
  );
}
function Question({ r, x, send, q }) {
  const [input, set] = useState("");
  const captain = x?.captain === r.id;
  const choose = (value) => send(r.s.mode ? "suggest" : "answer", { value });
  const locked = r.mine != null;
  const selected = locked ? r.mine : r.suggestions[r.id];
  const eligible = x && (r.phase !== "final" || r.finalists.includes(x.id));
  const notes = (v) =>
    r.members
      .filter((m) => r.suggestions[m.id] === v)
      .map((m) => m.name)
      .join(", ");
  return (
    <>
      <h1>{q.text}</h1>
      {q.options ? (
        <div className="options">
          {q.options.map((v, i) => (
            <button
              key={i}
              className={
                q.answer === i
                  ? "correct"
                  : selected === i
                    ? r.phase === "reveal"
                      ? "miss"
                      : "primary"
                    : ""
              }
              disabled={!eligible || locked || r.phase === "reveal"}
              onClick={() => choose(i)}
            >
              <b>{q.answer === i ? <Check /> : "ABCD"[i]}</b>
              <span>
                {v}
                {notes(i) && <small>{notes(i)}</small>}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <p>
            {q.unit} · {q.min} – {q.max}
          </p>
          {eligible && !locked && (
            <form
              className="line"
              onSubmit={(e) => {
                e.preventDefault();
                choose(Number(input));
              }}
            >
              <input
                type="number"
                inputMode="numeric"
                min={q.min}
                max={q.max}
                step="1"
                required
                placeholder="Tahminin"
                value={input}
                onChange={(e) => set(e.target.value)}
              />
              <button className="primary">
                {r.s.mode ? "Öner" : "Gönder"}
              </button>
            </form>
          )}
          {r.members
            .filter((m) => r.suggestions[m.id] != null)
            .map((m) => (
              <div key={m.id}>
                {m.name} · {r.suggestions[m.id]}
              </div>
            ))}
        </>
      )}
      {r.phase === "reveal" ? (
        <h3>
          {x
            ? x.right
              ? "Doğru cevap!"
              : "Doğru cevap · " + q.options[q.answer]
            : "Doğru cevap · " + q.options[q.answer]}
        </h3>
      ) : locked ? (
        <h3>
          <Lock size={18} /> Kilitlendi · {q.options ? "ABCD"[r.mine] : r.mine}
        </h3>
      ) : eligible && r.s.mode ? (
        <>
          {captain ? (
            <button
              className="primary big"
              disabled={selected == null}
              onClick={() => send("answer", { value: selected })}
            >
              Cevabı gönder
            </button>
          ) : (
            <p>Takımına öner. Kaptan son yanıtı gönderecek.</p>
          )}
        </>
      ) : (
        !eligible && (
          <p className="sub">
            {x ? "Diğer oyuncular yarışıyor" : "Yanıtını telefondan gönder"}
          </p>
        )
      )}
    </>
  );
}
function ranking(r) {
  return [...r.racers].sort(
    (a, b) =>
      Number(r.winners.includes(b.id)) - Number(r.winners.includes(a.id)) ||
      b.floor - a.floor ||
      b.points - a.points,
  );
}
function RaceList({ r }) {
  return (
    <div className={"raceList " + (r.racers.length > 6 ? "many" : "")}>
      {ranking(r).map((x) => (
        <div className="row" key={x.id}>
          <Badge x={x} />
          <small>
            {r.phase === "done"
              ? x.correct + " doğru · " + x.used.length + " asansör"
              : r.phase === "move"
                ? x.floor > x.prev
                  ? "+" + (x.floor - x.prev)
                  : x.floor - x.prev
                : ""}
          </small>
          <b>
            {x.floor}. kat {r.fno > 0 && "· " + format(x.points) + " p"}
          </b>
        </div>
      ))}
    </div>
  );
}
function Panel({ r, send, left }) {
  const x = r.racers.find((x) => x.members.includes(r.id));
  const p = r.phase;
  const name = (id) => r.racers.find((x) => x.id === id)?.name;
  const active = r.finalists.includes(x?.id);
  if (r.empty)
    return <h2>Soru havuzu tükendi. Yeni doğrulanmış soru bekleniyor.</h2>;
  if (r.paused != null) return <Paused r={r} send={send} />;
  if (p === "count")
    return (
      <div className="center">
        <h2>Yarış başlıyor</h2>
        <div className="count" key={left}>
          {Math.max(left, 1)}
        </div>
      </div>
    );
  if (p === "done")
    return (
      <>
        <h1>🏆 {r.winners.map(name).join(" & ")}</h1>
        <h2>
          {r.winners.length > 1 ? "Ortak şampiyonlar" : "Kulenin şampiyonu"}
        </h2>
        <RaceList r={r} />
        {r.events.map((t, i) => (
          <small key={i}>{t}</small>
        ))}
        {(r.id === 0 || r.demo) && (
          <button className="primary big" onClick={() => send("rematch")}>
            <RotateCcw />
            Rövanş
          </button>
        )}
      </>
    );
  return (
    <>
      <div className="row info">
        <strong>
          {r.fno
            ? r.fno > 3
              ? "Ek soru " + (r.fno - 3)
              : "Final " + r.fno + "/3"
            : "Raunt " + r.round}
        </strong>
        <small className="currentLevel">
          {levels[r.s.level]}
          {r.next != null && <> · Sıradaki {levels[r.next]}</>}
        </small>
        <TimeRing r={r} left={left} />
      </div>
      {x && (
        <div className="row myFloor">
          <Badge x={x} />
          {x.floor}. kat{" "}
          {r.s.mode && <small>Kaptan · {r.members[x.captain - 1].name}</small>}
        </div>
      )}
      {p === "vote" && (
        <>
          <h2>
            {x?.captain === r.id ? r.vote != null ? "Oy verdin" : "Kategorini seç · Oy değişmez" : "Kategori oylaması"}
          </h2>
          {x?.lift >= 0 && !x.bet && (
            <p>Doğru yanıt verirsen {"ABC"[x.lift]} asansörüne adaysın.</p>
          )}
          <div className="categories">
            {r.s.cats.map((i) => (
              <button
                className={r.vote === i ? "primary" : ""}
                key={i}
                disabled={r.vote != null || x?.captain !== r.id || r.locks.includes(i)}
                onClick={() => send("vote", { value: i })}
              >
                {r.locks.includes(i) ? (
                  <Lock size={17} />
                ) : (
                  <CategoryIcon i={i} />
                )}
                {categories[i]}
              </button>
            ))}
          </div>
          <p>
            <Vote size={18} /> {r.count}/{r.racers.length} oy verildi
          </p>
          {r.s.bet && x && !x.spent && (r.vote == null || x.bet) && (
            <button
              disabled={x.bet || x.captain !== r.id}
              onClick={() => send("bet")}
            >
              {x.bet ? "Bahis oynandı" : "Oydan önce bahis · +2 / −1"}
            </button>
          )}
        </>
      )}
      {p === "wheel" && <Wheel r={r} />}
      {["question", "reveal", "final"].includes(p) && (
        <>
          {!r.fno && (
            <h3 className="categoryTitle">
              <CategoryIcon i={r.cat} />
              {categories[r.cat]}
            </h3>
          )}
          {r.fno > 0 && <p>{r.finalists.map(name).join(" · ")}</p>}
          <Question r={r} x={x} q={r.q} send={send} />
          <div className="sub">
            {r.racers.filter((x) => x.answered).length}/
            {r.fno ? r.finalists.length : r.racers.length} yanıt geldi
          </div>
        </>
      )}
      {["lift", "liftResult", "move"].includes(p) &&
        r.groups.map((g) => {
          const candidate = g.ids.includes(x?.id) && g.win == null;
          const floor = stops(r.s.height)[g.lift];
          return (
            <div key={g.lift} className="lift">
              <h3>
                {"ABC"[g.lift]} asansörü · {floor} → {floor + 2}
              </h3>
              <small>
                {g.all.map(name).join(" · ")}{" "}
                {g.win != null
                  ? " → " + (name(g.win) || "Koltuk boş")
                  : g.attempt > 1
                    ? " · Tekrar " + (g.attempt - 1)
                    : ""}
              </small>
              {p === "lift" && g.win == null && x && !candidate && (
                <small>Tahminler bekleniyor…</small>
              )}
              {p === "lift" && g.win == null && (!x || candidate) && (
                <Question r={r} x={candidate ? x : null} q={g.q} send={send} />
              )}
              {p === "liftResult" && g.result && (
                <>
                  <b>Doğru sayı · {g.q.answer}</b>
                  {g.result.map((a) => (
                    <small key={a.id}>
                      {name(a.id)} · {a.value ?? "—"}{" "}
                      {a.diff != null && " (fark " + a.diff + ")"}
                    </small>
                  ))}
                </>
              )}
            </div>
          );
        })}
      {p === "move" && (
        <>
          <h2>Raunt sonucu</h2>
          <RaceList r={r} />
        </>
      )}
      {p === "score" && (
        <>
          <h2>Doğru sayı · {r.q.answer}</h2>
          {r.racers
            .filter((x) => r.finalists.includes(x.id))
            .map((x) => (
              <div className="row" key={x.id}>
                <Badge x={x} />
                {r.scores[x.id] ?? "—"}
                {r.best.includes(x.id) && " ✓"}
                <b>{format(x.points)} p</b>
              </div>
            ))}
        </>
      )}
      {p === "share" && (
        <>
          <h2>Birinciliği paylaşmayı kabul ediyor musun?</h2>
          <p>{r.finalists.map(name).join(" · ")}</p>
          {active && !r.shared ? (
            <>
              <button
                className="primary big"
                onClick={() => send("share", { value: true })}
              >
                Evet, paylaşalım
              </button>
              <button
                className="big"
                onClick={() => send("share", { value: false })}
              >
                Hayır, devam edelim
              </button>
            </>
          ) : (
            <p>{r.shared ? "Oyunuz kaydedildi." : "Oylar bekleniyor."}</p>
          )}
        </>
      )}
    </>
  );
}
function App() {
  const [r, update] = useState<any>(null),
    [busy, setBusy] = useState(false),
    [error, warn] = useState(""),
    [offline, setOffline] = useState(false),
    [clock, now] = useState(Date.now);
  const current = useRef<any>(null);
  const need = code && (token || role !== "player");
  const lock = useRef(false),
    alertTimer = useRef<any>(0);
  async function send(action, data = {}) {
    const silent = action === "get";
    if (!silent) {
      if (lock.current) return;
      lock.current = true;
      setBusy(true);
    }
    try {
      const resp = await fetch(api, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: JSON.stringify({
          code,
          action,
          seq: r?.seq,
          game: r?.game,
          ...data,
        }),
        signal: AbortSignal.timeout(7000),
      });
      const result = await resp.json();
      setOffline(false);
      if (!resp.ok) {
        if (resp.status === 403 && token) {
          localStorage.removeItem(key());
          location.replace(url(code));
          return;
        }
        throw Error(result.error);
      }
      if (result.token) {
        const k = action === "create" ? "host" : "player";
        localStorage.setItem(key(result.room.code, k), result.token);
        location.replace(url(result.room.code, k));
        return;
      }
      if (
        !current.current ||
        result.version > current.current.version ||
        (result.version === current.current.version &&
          result.room.now >= current.current.room.now)
      ) {
        current.current = result;
        result.room.offset = result.room.now - Date.now();
        update(result.room);
        now(Date.now());
      }
    } catch (e) {
      const failed =
        e instanceof TypeError ||
        e instanceof SyntaxError ||
        e.name === "TimeoutError";
      if (silent && failed) setOffline(true);
      else {
        warn(
          failed ? "Sunucuya ulaşılamadı. Bağlantını kontrol et." : e.message,
        );
        clearTimeout(alertTimer.current);
        alertTimer.current = setTimeout(() => warn(""), 4500);
      }
    } finally {
      if (!silent) {
        lock.current = false;
        setBusy(false);
      }
    }
  }
  useEffect(() => {
    if (!need) return;
    let end = false,
      t;
    async function poll() {
      await send("get");
      const s = current.current?.room;
      if (!end)
        t = setTimeout(
          poll,
          !s || ["lobby", "done"].includes(s.phase) || s.paused != null
            ? 1500
            : Math.max(
                220,
                Math.min(750, s.until - Date.now() - s.offset + 50),
              ),
        );
    }
    poll();
    const c = setInterval(() => now(Date.now()), 150);
    return () => {
      end = true;
      clearInterval(c);
      clearTimeout(t);
    };
  }, []);
  const left = r
    ? Math.max(0, Math.ceil((r.until - (r.paused ?? clock + r.offset)) / 1000))
    : 0;
  return (
    <>
      {(error || offline) && (
        <div role="alert">
          {error || "Bağlantı kesildi · Yeniden bağlanılıyor…"}
        </div>
      )}
      {!code ? (
        <Landing send={send} busy={busy} />
      ) : !need ? (
        <Join send={send} busy={busy} />
      ) : !r ? (
        <main className="single">
          <Logo />
          <p>Masa aranıyor…</p>
          <a href={base}>Ana sayfaya dön</a>
        </main>
      ) : (
        <>
          <header className={r.phase !== "lobby" ? "matchHead" : ""}>
            <a href={base} aria-label="Ana sayfa">
              <Logo />
            </a>
            <div className="line">
              {r.id === 0 && r.until && r.paused == null ? (
                <LevelControl r={r} send={send} />
              ) : null}
              {r.id <= 0 && <span className="pill roomLabel">{code}</span>}
              {r.phase !== "lobby" && (
                <span className="pill">
                  <Trophy size={18} />
                  {r.s.height}. kat
                </span>
              )}
              {r.id === 0 && (
                <>
                  {r.phase === "lobby" && <DemoLink separate />}
                  {r.phase === "lobby" ? (
                    <a
                      className="btn"
                      href={url(code, "watch")}
                      target="_blank"
                      rel="noopener"
                    >
                      <ExternalLink size={20} /> Ortak ekran
                    </a>
                  ) : (
                    r.phase !== "done" &&
                    r.paused == null && (
                      <button onClick={() => send("pause")}>
                        <Pause size={18} />
                        Ayarlar
                      </button>
                    )
                  )}
                </>
              )}
            </div>
          </header>
          {r.phase === "lobby" ? (
            <Lobby r={r} send={send} />
          ) : (
            <main className={"game " + (r.id > 0 ? "phone" : "")}>
              {r.id <= 0 && (
                <Suspense fallback={<RaceList r={r} />}>
                  <Tower r={r} />
                </Suspense>
              )}
              <PlayCard r={r} send={send}>
                <Panel r={r} key={r.seq} send={send} left={left} />
              </PlayCard>
            </main>
          )}
        </>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  query.has("demo") ? (
    <Suspense
      fallback={
        <main className="single">
          <Logo />
          Demo hazırlanıyor…
        </main>
      }
    >
      <DemoPage
        Logo={Logo}
        Tower={Tower}
        Panel={Panel}
        initialLevel={initial()}
      />
    </Suspense>
  ) : (
    <App />
  ),
);

