"use client";
import { useEffect, useRef, useState } from "react";
import {
  automatic,
  fresh,
  groups,
  key,
  labels,
  menus,
  rank,
  reason,
  restore,
  save,
  sellers,
  State,
  sum,
  valid,
  encode,
  decode,
} from "@/lib/lab";
import { Dessert } from "./dessert";
import { Kitchen } from "./kitchen";
import { Stores } from "./stores";
import { X, MapPin, Share2 } from "lucide-react";
function sound() {
  if (!window.AudioContext) return;
  const ctx = new AudioContext();
  for (const [start, end, from, to] of [
    [0.2, 1.9, 80, 280],
    [2, 2.16, 720, 170],
  ]) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime;
    osc.frequency.setValueAtTime(from, t + start);
    osc.frequency.linearRampToValueAtTime(to, t + end);
    gain.gain.setValueAtTime(0.04, t + start);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + end);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t + start);
    osc.stop(t + end);
    if (start === 2) osc.onended = () => ctx.close();
  }
}
export default function Page() {
  const [s, set] = useState(fresh),
    [view, show] = useState("pick"),
    [mode, setMode] = useState("new"),
    [notice, msg] = useState(""),
    [muted, mute] = useState(true),
    [locked, lock] = useState(false),
    [url, link] = useState("");
  const original = useRef<State | null>(null),
    timer = useRef<number>(0),
    touch = useRef(0),
    active = useRef(false);
  const [available, inventory] = useState<typeof sellers>([]);
  async function refresh() {
    try {
      const response = await fetch("/demo/closed.json", { cache: "no-store" });
      if (!response.ok) throw Error();
      const closed: unknown = await response.json();
      if (!Array.isArray(closed) || !closed.every(Number.isSafeInteger))
        throw Error();
      const rows = sellers.filter((x) => !closed.includes(x.id));
      inventory(rows);
      return rows;
    } catch {
      inventory([]);
      return [];
    }
  }
  const m = menus.find((x) => x.id === s.result);
  function clear() {
    window.clearTimeout(timer.current);
    active.current = false;
    lock(false);
    msg("");
    link("");
  }
  function load() {
    clear();
    if (location.hash) {
      const shared = decode(location.hash);
      setMode("shared");
      set(shared || fresh());
      show(shared ? "card" : "invalid");
      return;
    }
    const saved = restore();
    set(saved);
    setMode(saved.done.some(Boolean) || saved.result ? "restore" : "new");
    show(saved.result ? "card" : "pick");
  }
  useEffect(() => {
    void refresh();
    load();
    window.addEventListener("hashchange", load);
    return () => {
      window.removeEventListener("hashchange", load);
      window.clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (view !== "pick")
      document.querySelector<HTMLElement>("[data-focus]")?.focus();
  }, [view]);
  function update(next: State) {
    set(next);
    if (mode !== "edit") save(next);
  }
  function reset() {
    clear();
    if (mode === "edit" && original.current) {
      set(original.current);
      setMode("restore");
      show("card");
      return;
    }
    history.replaceState(null, "", location.pathname);
    const empty = fresh();
    set(empty);
    save(empty);
    setMode("new");
    show("pick");
  }
  function go(step: number) {
    msg("");
    update({ ...s, step });
  }
  function pick(x: string, minus = false) {
    if (active.current) return;
    msg("");
    const n = s.step,
      next = { ...s, done: [...s.done], f: [...s.f] };
    if (n === 2) {
      if (!minus && sum(s.f) >= 3)
        return msg("세 스푼 가득! 아래 −로 덜어 주세요.");
      next.f[groups[2].indexOf(x)] += minus ? -1 : 1;
    } else {
      const field = n ? "i" : "t",
        a = s[field];
      if (a.includes(x)) next[field] = a.filter((v) => v !== x);
      else if (x === "any" || a.includes("any")) next[field] = [x];
      else if (a.length === n + 2)
        return msg("가득 찼어요. 선택한 병을 눌러 빼 주세요.");
      else next[field] = [...a, x];
    }
    next.done[n] = true;
    update(next);
    if (automatic(next, sum(s.f), mode)) {
      active.current = true;
      lock(true);
      timer.current = window.setTimeout(
        () => {
          active.current = false;
          mix(next);
        },
        matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350,
      );
    }
  }
  function reorder(j: number) {
    const field = s.step ? "i" : "t",
      a = [...s[field]];
    a.splice(j === 0 ? a.length - 1 : j - 1, 0, a.splice(j, 1)[0]);
    update({ ...s, [field]: a });
  }
  function result(input: State, id: number) {
    const k = key(input),
      next = {
        ...input,
        result: id,
        seen: {
          ...input.seen,
          [k]: Array.from(new Set([...(input.seen[k] || []), id])),
        },
      };
    set(next);
    save(next);
    setMode("restore");
  }
  function mix(input: State, rows = available) {
    if (active.current) return;
    lock(false);
    if (!valid(input)) {
      go(!input.t.length ? 0 : !input.i.length ? 1 : 2);
      msg("빈 선반을 먼저 채워 주세요.");
      return;
    }
    const first = rank(input, rows)[0];
    if (!first) {
      msg("판매처 정보를 점검하고 있어요.");
      return;
    }
    active.current = true;
    msg(
      mode === "edit" && original.current?.result === first.id
        ? "한 스푼 바꿔도 또 만났네."
        : "",
    );
    result(input, first.id);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show("ready");
      active.current = false;
      return;
    }
    show("mix");
    timer.current = window.setTimeout(() => {
      show("ready");
      active.current = false;
    }, 2650);
    if (!muted && window.AudioContext) sound();
  }
  function another() {
    const next = rank(s, available).find(
      (x) => !s.seen[key(s)]?.includes(x.id),
    );
    link("");
    if (!next)
      return msg("모든 후보를 봤어요. 한 스푼 바꾸거나 다시 시작해 보세요.");
    msg("");
    result(s, next.id);
  }
  async function share() {
    const address = location.href.split("#")[0] + encode(s);
    try {
      if (navigator.share) {
        await navigator.share({ url: address });
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(address);
      msg("링크를 복사했어요.");
    } catch {
      link(address);
    }
  }
  function copy() {
    history.replaceState(null, "", location.pathname);
    const next = { ...s, result: 0, step: 0 };
    set(next);
    save(next);
    setMode("copy");
    show("pick");
  }
  const shared = mode === "shared";
  return (
    <main>
      <div className="bakery">
        <div className="window" aria-hidden="true" />
        <div className="table" aria-hidden="true" />
        {(view === "pick" || view === "mix") && (
          <div className={view === "mix" ? "leaving" : "workspace"}>
            <Kitchen
              {...{
                s,
                mode,
                notice,
                locked: locked || view === "mix",
                muted,
                go,
                pick,
                reorder,
                reset,
              }}
              toggle={() => mute(!muted)}
              confirm={async () => {
                if (notice.startsWith("판매처")) {
                  lock(true);
                  mix(s, await refresh());
                } else mix(s);
              }}
            />
          </div>
        )}
        {view === "invalid" && (
          <article>
            <h1>링크가 잘렸거나 형식이 달라요.</h1>
            <button data-focus onClick={reset}>
              새 실험 시작
            </button>
          </article>
        )}
        {m && (
          <>
            {view === "mix" && (
              <div className="mixing" role="status" aria-label="반죽 섞는 중">
                <div className="machine">
                  <i aria-hidden="true">
                    <svg
                      viewBox="0 0 80 85"
                      fill="none"
                      stroke="#557574"
                      strokeWidth="5"
                    >
                      <path d="M40 0V20C-4 82 84 82 40 20ZM40 20C22 87 58 87 40 20Z" />
                    </svg>
                  </i>
                  <b />
                </div>
                <span>✦ 펑! ✦</span>
              </div>
            )}
            {(view === "mix" || view === "ready") && (
              <button
                data-focus
                className={"dessert " + view}
                disabled={view === "mix"}
                aria-label={m.name + ", 레시피 열기"}
                onTouchStart={(e) => (touch.current = e.touches[0].clientY)}
                onTouchEnd={(e) => {
                  if (
                    view === "ready" &&
                    touch.current - e.changedTouches[0].clientY > 40
                  )
                    show("card");
                }}
                onClick={() => show("card")}
              >
                <Dessert menu={m} />
              </button>
            )}
            {view === "card" && (
              <article>
                <button
                  className="close"
                  aria-label="카드 닫기"
                  data-focus
                  onClick={() => show("ready")}
                >
                  <X />
                </button>
                <small>
                  {shared ? "친구의 레시피" : "나의 레시피"} · 시험판
                </small>
                <div className="picture">
                  <Dessert menu={m} />
                </div>
                <h1>{m.name}</h1>
                <b>{m.country}</b>
                <h3>
                  {s.t.map((x) => labels[x]).join("하고 ")}한 식감과{" "}
                  {groups[2]
                    .filter((_, j) => s.f[j])
                    .map((x) => labels[x])
                    .join(" · ")}{" "}
                  조합
                </h3>
                <section className="recipe">
                  {[s.t, s.i, groups[2].filter((_, j) => s.f[j])].map(
                    (a, j) => (
                      <p key={j}>
                        <b>{["식감", "재료", "가루"][j]}</b>{" "}
                        {a
                          .map((x, k) =>
                            j === 2
                              ? labels[x] +
                                " " +
                                s.f[groups[2].indexOf(x)] +
                                "스푼"
                              : "①②③"[k] + labels[x],
                          )
                          .join(" · ")}
                      </p>
                    ),
                  )}
                </section>
                <p>{m.description}</p>
                <b>추천 이유</b>
                <p>{reason(s, m)}</p>
                <blockquote>“{m.line}”</blockquote>
                <p role="status">{notice}</p>
                {shared ? (
                  <button className="primary" onClick={copy}>
                    내 반죽 볼에 복사
                  </button>
                ) : (
                  <>
                    <div className="actions">
                      <button onClick={another}>이미 먹어봤어요</button>
                      <button
                        onClick={() => {
                          original.current = s;
                          setMode("edit");
                          set({ ...s, step: 2, result: 0 });
                          msg("");
                          link("");
                          show("pick");
                        }}
                      >
                        한 스푼 바꾸기
                      </button>
                    </div>
                    <button onClick={share}>
                      <Share2 size={17} /> 친구에게 공유
                    </button>
                    {url && (
                      <input
                        aria-label="공유 주소"
                        readOnly
                        value={url}
                        onFocus={(e) => e.target.select()}
                      />
                    )}
                  </>
                )}
                <button className="primary" onClick={() => show("shops")}>
                  <MapPin size={18} /> 어디서 먹지?
                </button>
                <button onClick={reset}>다시 시작</button>
              </article>
            )}
            {view === "shops" && (
              <Stores
                available={available}
                s={s}
                menu={m}
                close={() => show("card")}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
