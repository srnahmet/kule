import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import Skyline from "./Skyline";
import { icons, colors, stops } from "./common.mjs";
const ink = 0x281b59,
  ivory = 0xfff8e5,
  gold = 0xffbd13,
  glass = 0x65cced,
  wood = 0xd88954;
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(0.5, 16, 12);
const mats = new Map();
function shape(parent, geo, color, x, y, z, w, h, d) {
  if (!mats.has(color))
    mats.set(color, new T.MeshStandardMaterial({ color, roughness: 0.6 }));
  const m = new T.Mesh(geo, mats.get(color));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const box = (g, c, x, y, z, w, h, d) => shape(g, cube, c, x, y, z, w, h, d);
const ball = (g, c, x, y, z, w, h = w, d = w) =>
  shape(g, sphere, c, x, y, z, w, h, d);
function mascot(x) {
  const g = new T.Group(),
    c = colors[x.color],
    a = x.avatar;
  ball(g, c, 0, 1.08, 0, 1.12, 0.99, 0.91);
  ball(g, ivory, 0, 0.43, 0, 0.74, 0.76, 0.65);
  box(g, gold, 0, 0.4, 0.34, 0.2, 0.23, 0.05);
  for (const s of [-1, 1]) {
    ball(g, c, s * 0.19, 0.11, 0.12, 0.32, 0.2, 0.42);
    const hand = ball(g, c, s * 0.36, 0.45, 0, 0.18, 0.46, 0.25);
    hand.rotation.z = s * 0.32;
    if (s === 1) g.userData.hand = hand;
    ball(g, 0xff9898, s * 0.35, 0.99, 0.344, 0.14, 0.075, 0.06);
    if (a !== 1) {
      const h = a === 2 ? 0.84 : a === 3 ? 0.4 : 0.44;
      ball(g, c, s * 0.32, 1.49, 0, 0.34, h, 0.32).rotation.z = -s * 0.27;
      ball(
        g,
        a === 3 ? ivory : 0xffae98,
        s * 0.32,
        1.52,
        0.09,
        0.22,
        h * 0.78,
        0.2,
      ).rotation.z = -s * 0.27;
    }
    if (a === 1 || a === 0) ball(g, ivory, s * 0.17, 1, 0.26, 0.64, 0.67, 0.4);
    const y = a === 3 ? 1.52 : 1.11,
      z = a === 3 ? 0.205 : 0.46,
      eyeX = s * (a === 3 ? 0.32 : 0.23);
    ball(g, ink, eyeX, y, z, 0.115, 0.16, 0.1);
    ball(g, 0xffffff, eyeX - 0.015, y + 0.035, z + 0.046, 0.04);
  }
  ball(g, a === 1 ? gold : ink, 0, 0.93, 0.48, a === 1 ? 0.29 : 0.15, 0.1, 0.1);
  return g;
}
function interior(g, f, n, st) {
  box(g, ivory, 0, -0.08, 0, 10, 0.16, 4);
  if (f === 0 || f === n) return;
  if (st.includes(f) && f !== 5) {
    box(g, ink, 0, 1.35, -1.4, 2.55, 2.7, 0.45);
    for (let s of [-1, 1]) box(g, gold, 0.56 * s, 1.17, -1, 1.07, 2.34, 0.15);
  }
}
export default function Tower({ r }) {
  return r.phase === "move" ? <Skyline r={r} /> : <Rooms r={r} />;
}
function Rooms({ r }) {
  const wrap = useRef<HTMLDivElement>(null),
    engine = useRef<any>(null),
    [flat, fallback] = useState(false);
  const st = stops(r.s.height);
  const full = r.phase === "move";
  const visible =
    r.phase === "done"
      ? r.racers.filter((x) => r.winners.includes(x.id))
      : r.fno
        ? r.racers.filter((x) => r.finalists.includes(x.id))
        : r.racers;
  const occupied = [...new Set<number>(visible.map((x) => x.floor))];
  const floors = full
    ? Array.from({ length: r.s.height + 1 }, (_, i) => i)
    : occupied.sort((a, b) => a - b);
  const compact = floors.length > 4;
  const viewKey = JSON.stringify([
    floors,
    visible.map((x) => [x.id, x.floor]),
    r.game,
    r.round,
    full,
    r.paused,
    r.demoSpeed,
    r.demoPaused,
    r.since,
  ]);
  useEffect(() => {
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      fallback(true);
      return;
    }
    engine.current = renderer;
    wrap.current!.append(renderer.domElement);
    return () => {
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  useEffect(() => {
    const renderer = engine.current;
    if (!renderer) return;
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 200);
    scene.add(new T.HemisphereLight(0xfff4ed, 0xc9d3ff, 2.05));
    const sun = new T.DirectionalLight(0xffeedb, 2.1);
    sun.position.set(5, 8, 6);
    scene.add(sun);
    const count = floors.length,
      groups = [],
      pawns = [];
    const step = 3.1;
    floors.forEach((f, i) => {
      const g = new T.Group();
      scene.add(g);
      groups.push(g);
      g.position.y = (i - count / 2) * step;
      if (full) {
        box(g, ivory, 0, 0, 0, 10, 0.34, 4);
        box(g, st.includes(f) ? gold : glass, 0, 1.5, -1.5, 10, 2.8, 0.6);
        for (let j = -4; j <= 4; j += 2)
          box(g, ivory, j, 1.5, -1, 0.15, 3, 0.3);
      } else interior(g, f, r.s.height, st);
    });
    visible.forEach((x) => {
      const row = visible.filter((t) => t.floor === x.floor);
      const g = mascot(x);
      scene.add(g);
      const to = (floors.indexOf(x.floor) - count / 2) * step;
      const start =
        full && r.phase === "move" ? (x.prev - count / 2) * step : to;
      g.position.x = ((row.indexOf(x) + 0.5) / row.length - 0.5) * 7;
      g.position.z = 1.25;
      const shadow = ball(g, 0x452240, 0, 0.018, 0, 0.86, 0.07, 0.35);
      shadow.material = new T.MeshBasicMaterial({
        color: 0x271d40,
        transparent: true,
        opacity: 0.28,
      });
      const size = Math.min(1.21, 7 / row.length);
      if (
        full &&
        x.used.includes(st.indexOf(x.prev)) &&
        x.floor - x.prev === 2
      ) {
        box(g, gold, 0, 0.9, -0.6, 1.6, 2.05, 0.15);
        box(g, ink, 0, 0.9, -0.5, 1.35, 1.8, 0.08);
      }
      pawns.push({
        delay: (x.id % 5) * 60,
        g,
        start,
        to,
        size,
        lift: x.used.includes(st.indexOf(x.prev)) && x.floor - x.prev === 2,
      });
    });
    const el = wrap.current!;
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
      const height = step * count,
        width = (height * w) / h,
        scale = width / (full ? 21 : 10.5);
      for (const g of groups) g.scale.x = scale;
      for (const { g, size } of pawns) {
        g.scale.setScalar(size * Math.min(scale, 1.15));
        g.position.x = g.userData.base ?? g.position.x;
        g.userData.base = g.position.x;
        g.position.x *= scale;
      }
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.position.set(0.7, 1.65, 60);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const ob = new ResizeObserver(resize);
    ob.observe(el);
    resize();
    let frame;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = Date.now();
    function animate() {
      const currentTime = r.demo
        ? r.now + (r.demoPaused ? 0 : (Date.now() - started) * r.demoSpeed)
        : (r.paused ?? Date.now() + r.offset);
      const k = reduced
        ? 1
        : Math.max(0, Math.min(1, (currentTime - r.since) / 1450));
      const elapsed = currentTime - r.since;
      const celebrate =
        !full &&
        !reduced &&
        ["done", "count", "reveal", "final", "vote"].includes(r.phase);
      for (const { g, start, to, lift, delay } of pawns) {
        const u = celebrate
          ? Math.max(0, Math.min(1, (elapsed - delay) / 820))
          : 1;
        const bounce = Math.sin(Math.PI * u);
        g.rotation.z = 0.075 * Math.sin(u * 4 * Math.PI) * bounce;
        g.userData.hand.position.set(
          0.36 + 0.11 * bounce,
          0.45 + 0.28 * bounce,
          0.2 * bounce,
        );
        g.userData.hand.rotation.z =
          0.32 - bounce * (1.3 + 0.5 * Math.sin(u * Math.PI * 6));
        const jump = lift ? 0 : Math.abs(Math.sin(k * Math.PI * 4)) * 0.36;
        g.position.y =
          start +
          (to - start) * k * k * (3 - 2 * k) +
          (full ? 0 : 0.22) +
          0.16 * bounce * bounce +
          (start !== to ? jump : 0);
      }
      renderer.render(scene, camera);
      if (
        ((full && k < 1 && r.phase === "move") ||
          (celebrate && elapsed < 1100)) &&
        r.paused == null &&
        !r.demoPaused
      )
        frame = requestAnimationFrame(animate);
    }
    animate();
    return () => {
      ob.disconnect();
      cancelAnimationFrame(frame);
      scene.traverse((mesh: any) => {
        if (mesh.material?.isMeshBasicMaterial) mesh.material.dispose();
      });
    };
  }, [viewKey]);
  return (
    <div
      className={
        "board " +
        (full ? "overview " : "") +
        (compact ? "compact " : "") +
        (floors.length === 1 ? "singleFloor " : "") +
        (flat ? "flat" : "")
      }
    >
      <div className="rooms">
        {[...floors].reverse().map((f) => (
          <div
            key={f}
            className={
              f === 0
                ? "door"
                : f === r.s.height
                  ? "roof"
                  : f === 5
                    ? "cafe"
                    : "office"
            }
          />
        ))}
      </div>
      <div className="stage" ref={wrap} />
      {[...floors].reverse().map((f, i) => {
        const racers = visible.filter((x) => x.floor === f);
        const place =
          f === 0
            ? "Giriş"
            : f === 5
              ? "Kafeterya"
              : f === r.s.height
                ? "Çatı"
                : "";
        return (
          <div
            className="floor"
            key={f}
            style={{ height: 100 / floors.length + "%" }}
          >
            {(!full || racers.length > 0 || !!place || st.includes(f)) && (
              <span className="num">{f}</span>
            )}
            {(place || st.includes(f)) && (
              <small className="place">
                {st.includes(f) && "↟ " + "ABC"[st.indexOf(f)] + " "}
                {place}
              </small>
            )}
            {!full && i > 0 && floors[floors.length - i] - f > 1 && (
              <span className="skip">∕∕</span>
            )}
            <div className={"names " + (racers.length >= 5 ? "crowded" : "")}>
              {racers.map((x) => (
                <span
                  key={x.id}
                  style={{ background: colors[x.color] }}
                  title={x.name}
                >
                  {icons[x.avatar]} {x.name}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
