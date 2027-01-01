import React from "react";
import { Trophy, ChevronsUp, LogIn, Coffee } from "lucide-react";
import { colors, icons, stops } from "./common.mjs";
import "./skyline.css";

export default function Skyline({ r }) {
  const n = r.s.height,
    lift = stops(n);
  const players = [...r.racers].sort(
    (a, b) => b.floor - a.floor || a.id - b.id,
  );
  const y = (f) => 12 + ((n - f) * 77) / n;
  // Fan out adjacent nameplates without changing the floor they point to.
  const gap = Math.min(8.6, 84 / Math.max(1, players.length - 1));
  const labels: number[] = [];
  players.forEach((x, i) =>
    labels.push(Math.max(y(x.floor), i ? labels[i - 1] + gap : 6)),
  );
  for (let i = players.length - 1; i >= 0; i--)
    labels[i] = Math.min(
      labels[i],
      i === players.length - 1 ? 92 : labels[i + 1] - gap,
    );
  const duration = 1200 / (r.demoSpeed || 1);
  const elapsed = Math.min(
    1200,
    Math.max(
      0,
      (r.demo ? r.now : (r.paused ?? Date.now() + r.offset)) - r.since,
    ),
  );
  return (
    <div
      className="board cityMap"
      style={
        {
          "--travel": duration + "ms",
          "--delay":
            (r.demoPaused || r.paused != null
              ? -duration
              : -elapsed / (r.demoSpeed || 1)) + "ms",
          "--running": r.demoPaused || r.paused != null ? "paused" : "running",
        } as React.CSSProperties
      }
    >
      <div className="skyBlocks" aria-hidden="true">
        {Array.from({ length: 21 }, (_, i) => (
          <i key={i} style={{ height: 18 + ((i * 37) % 76) + "%" }} />
        ))}
      </div>
      <div className="building">
        <div className="crown">
          <Trophy fill="#ffdb46" />
        </div>
        {Array.from({ length: n }, (_, i) => {
          const f = n - i;
          return (
            <div
              key={f}
              className={"storey " + (lift.includes(f) ? "service" : "")}
            >
              <div className="windows" />
              {lift.includes(f) && (
                <div className="cabin">
                  <ChevronsUp />
                </div>
              )}
            </div>
          );
        })}
        <div className="foyer">
          <i />
          <b />
          <i />
        </div>
      </div>
      <svg
        className="leaders"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {players.map((x, i) => (
          <path
            key={x.id}
            d={
              "M 28 " +
              labels[i] +
              " C 34 " +
              labels[i] +
              " 32 " +
              y(x.floor) +
              " 38 " +
              y(x.floor)
            }
            stroke={colors[x.color]}
          />
        ))}
        {[n, ...lift, 0].map((f) => (
          <path key={f} d={"M 60 " + y(f) + " H 70"} stroke="#594095" />
        ))}
      </svg>
      {players.map((x, i) => {
        const same = players.filter((p) => p.floor === x.floor);
        const delta = x.floor - x.prev;
        return (
          <React.Fragment key={x.id}>
            <div
              className="locator"
              style={{ maxHeight: (gap - 0.8) + "%", top: labels[i] + "%", background: colors[x.color] }}
            >
              <span>
                {icons[x.avatar]} {x.name}
              </span>
              <b>{x.floor}</b>
            </div>
            <div
              className="mapPawn"
              style={
                {
                  "--start": y(x.prev) + "%",
                  top: y(x.floor) + "%",
                  left:
                    39 +
                    same.indexOf(x) *
                      Math.min(6, 21 / Math.max(1, same.length - 1)) +
                    "%",
                  background: colors[x.color],
                  width:
                    "min(" +
                    Math.min(4.3, 23 / same.length) +
                    "cqw," +
                    65 / n +
                    "cqh)",
                } as React.CSSProperties
              }
            >
              {same.length <= 5 && n < 16 && icons[x.avatar]}
              {delta === 2 && <ChevronsUp />}
            </div>
          </React.Fragment>
        );
      })}
      {[n, ...lift, 0].map((f) => {
        const k = lift.indexOf(f);
        return (
          <div
            key={f}
            className={"mapSign " + (k >= 0 ? "liftSign" : "")}
            style={{ top: y(f) + "%" }}
          >
            {k >= 0 ? (
              <>
                <span className="liftDoors">
                  <ChevronsUp />
                </span>
                <div>
                  <strong>Asansör {"ABC"[k]}</strong>
                  <small>
                    {f} → {f + 2}. kat
                  </small>
                  {f === 5 && (
                    <small>
                      <Coffee /> Kafeterya
                    </small>
                  )}
                </div>
              </>
            ) : (
              <>
                {f ? <Trophy /> : <LogIn />}
                {f ? n + ". kat · Çatı" : "0 · Giriş"}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
