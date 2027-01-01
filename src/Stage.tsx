import React, { useLayoutEffect, useRef } from "react";
import { levels, categories } from "./common.mjs";
import {
  ChevronDown,
  Globe2,
  Atom,
  Landmark,
  Earth,
  Volleyball,
  Palette,
  Star,
  Check,
  Pause,
  Play,
} from "lucide-react";

const symbols = [Globe2, Atom, Landmark, Earth, Volleyball, Palette];
const hues = ["#ff6877", "#ffc438", "#42e6aa", "#50caff", "#a494ff", "#fd8bd9"];
export function CategoryIcon({ i }) {
  const Icon = symbols[i];
  return (
    <i className="catIcon" style={{ background: hues[i] }}>
      <Icon strokeWidth={2.4} />
    </i>
  );
}

export function Wheel({ r }) {
  const choices = r.s.cats.filter((i) => !r.locks.includes(i));
  const n = choices.length,
    angle = 360 / n;
  const target = -angle * (choices.indexOf(r.cat) + 0.5);
  const sectors = choices
    .map(
      (id, k) => hues[id] + " " + k * angle + "deg " + (k + 1) * angle + "deg",
    )
    .join(",");
  return (
    <div className="draw">
      <div className="roulette">
        <ChevronDown className="pin" strokeWidth={5} />
        <div
          className="dial"
          style={{
            background: "conic-gradient(" + sectors + ")",
            transform: "rotate(" + target + "deg)",
            animationDuration: 1.48 / (r.demoSpeed || 1) + "s",
          }}
        >
          {choices.map((i, k) => (
            <div
              key={i}
              className="spoke"
              style={{ transform: "rotate(" + angle * (k + 0.5) + "deg)" }}
            >
              <CategoryIcon i={i} />
            </div>
          ))}
        </div>
        <span className="hub">
          <Star fill="currentColor" />
        </span>
      </div>
      <div className="tally">
        <h2>{categories[r.cat]}</h2>
        {choices.map((i) => (
          <div key={i} className={r.cat === i ? "winner" : ""}>
            <CategoryIcon i={i} />
            <span>{categories[i]}</span>
            <b>{r.distribution.filter((x) => x === i).length} oy</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LevelControl({ r, send }) {
  const chosen = r.next ?? r.s.level;
  return (
    <div className="levelSet" role="group" aria-label="Soru zorluğu">
      {levels.map((name, i) => (
        <button
          key={name}
          aria-pressed={i === chosen}
          onClick={() => send("difficulty", { value: i })}
        >
          {i === chosen && <Check size={14} strokeWidth={3} />}
          {name}
        </button>
      ))}
    </div>
  );
}
export function TimeRing({ r, left }) {
  const fraction = Math.max(
    0,
    Math.min(1, (left * 1000) / Math.max(1, r.until - r.since)),
  );
  return (
    <span
      className={"timer " + (left <= 3 ? "urgent" : "")}
      style={{ "--progress": fraction * 360 + "deg" } as React.CSSProperties}
    >
      <b key={left}>{left}</b>
    </span>
  );
}
function Celebration() {
  return (
    <div className="celebration" aria-hidden="true">
      {Array.from({ length: 46 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 43) % 100) + "%",
            background: hues[i % 6],
            animationDelay: (i % 12) * 0.068 + "s",
            animationDuration: 1.5 + (i % 10) / 9 + "s",
          }}
        />
      ))}
    </div>
  );
}
export function PlayCard({ r, send, children }) {
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLElement>(null);
  // Fit exceptional content (10 players, parallel lift results, translated labels)
  // to the remaining grid cell after the header and demo controls take their space.
  useLayoutEffect(() => {
    const slot = frame.current!,
      panel = content.current!;
    let signature = "";
    function measure() {
      const key = [
        slot.clientWidth,
        slot.clientHeight,
        panel.offsetHeight,
        panel.scrollWidth,
      ].join(":");
      if (key === signature || !slot.clientHeight) return;
      panel.style.zoom = "1";
      const z = Math.min(
        1,
        (slot.clientHeight - 3) / panel.offsetHeight,
        slot.clientWidth / panel.scrollWidth,
      );
      if (z < 1) panel.style.zoom = String(Math.max(0.2, z));
      signature = [
        slot.clientWidth,
        slot.clientHeight,
        panel.offsetHeight,
        panel.scrollWidth,
      ].join(":");
    }
    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    observer.observe(panel);
    measure();
    return () => observer.disconnect();
  }, [r.phase, r.seq, r.demoPaused, r.paused, r.game]);
  const done = r.phase === "done";
  const mine = r.racers.find((x) => x.members.includes(r.id));
  const success =
    done ||
    (r.phase === "reveal" && mine?.right) ||
    (r.phase === "score" && r.best?.includes(mine?.id));
  return (
    <div className="cardFrame" ref={frame}>
      {success && <Celebration key={r.seq} />}
      <section
        ref={content}
        className={"card phase " + r.phase}
        style={{ "--pace": 1 / (r.demoSpeed || 1) } as React.CSSProperties}
      >
        {r.demoPaused && !done && (
          <div className="pauseStatus">
            <Pause size={15} /> Duraklatıldı
          </div>
        )}
        <div
          className="panelBody"
          key={r.game + "-" + r.seq}
          inert={(r.demoPaused || r.auto) && !done}
        >
          {children}
        </div>
        {r.auto && !done && (
          <small className="autoHint">Otomatik oynatılıyor</small>
        )}
      </section>
    </div>
  );
}
