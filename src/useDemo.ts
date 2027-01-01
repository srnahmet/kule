import { useEffect, useRef, useState } from "react";
const url = (import.meta.env.VITE_API_ORIGIN || "") + "/api/demo";

// Only wake the Worker for a bot decision, end of phase or user gesture.
// The virtual timer stops when this tab is hidden or the settings dialog opens.
export function useDemo(initialLevel, setup) {
  const [room, show] = useState<any>(null);
  const [error, warn] = useState("");
  const [clock, tick] = useState(0);
  const session = useRef({
    token: "",
    version: 0,
    now: 0,
    room: null as any,
    chain: Promise.resolve(),
    waiting: false,
  });
  const s = session.current;
  function enqueue(action: string, data: any = {}) {
    const before = s.room,
      at = s.now;
    s.chain = s.chain.then(async () => {
      if (action !== "create" && before?.game !== s.room?.game) return;
      if (action === "tick" && before?.seq !== s.room?.seq) return;
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(s.token ? { Authorization: "Bearer " + s.token } : {}),
          },
          signal: AbortSignal.timeout(6000),
          body: JSON.stringify({
            action,
            at,
            version: s.version,
            seq: before?.seq,
            game: before?.game,
            ...data,
          }),
        });
        const reply = await res.json();
        if (!res.ok) throw new Error(reply.error);
        if (reply.token) s.token = reply.token;
        s.version = reply.version;
        const next = reply.room;
        s.now =
          action === "create" ||
          s.room?.seq !== next.seq ||
          s.room?.game !== next.game ||
          next.demoPaused
            ? next.now
            : Math.max(s.now, next.now);
        s.room = next;
        tick(s.now);
        show(next);
        warn("");
      } catch (e) {
        warn(
          e instanceof TypeError || e.name === "TimeoutError"
            ? "Demo sunucusuna ulaşılamadı. Tekrar dene."
            : e.message,
        );
      }
    });
    return s.chain;
  }
  function restart(config) {
    return enqueue("create", {
      config,
      auto: s.room?.auto,
      speed: s.room?.demoSpeed,
    });
  }
  useEffect(() => {
    restart({ level: initialLevel });
  }, []);
  useEffect(() => {
    if (setup || error) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now(),
        r = s.room,
        delta = Math.min(now - last, 250);
      last = now;
      if (!r || document.hidden || r.demoPaused || r.empty || !r.until) return;
      s.now = Math.min(r.until, s.now + delta * r.demoSpeed);
      tick(s.now);
      if (!s.waiting && s.now >= r.wake) {
        s.waiting = true;
        enqueue("tick").finally(() => {
          s.waiting = false;
        });
      }
    }, 70);
    return () => clearInterval(timer);
  }, [setup, error]);
  return {
    r: room,
    send: enqueue,
    restart,
    clock,
    error,
    retry: () => (room ? enqueue("tick") : restart({ level: initialLevel })),
  };
}
