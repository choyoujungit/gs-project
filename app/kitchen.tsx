import { groups, labels, State, sum } from "@/lib/lab";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  RotateCcw,
  Volume2,
  VolumeX,
  NotebookPen,
} from "lucide-react";
import { useState } from "react";
const names = ["식감", "재료", "맛의 가루"];
const shapes = ["✦", "☁", "●", "❄", "■", "∞", "◆"];
const colors = [
  "#f5b044",
  "#ffd4b5",
  "#8bcacc",
  "#fac0ca",
  "#ab7155",
  "#a9c67b",
  "#ba98d4",
];
export function Chef({ s }: { s: State }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 185"
      className="chef"
      stroke="#653823"
      strokeWidth="3.5"
      strokeLinejoin="round"
    >
      <path fill="#fff9e7" d="M42 180Q43 108 100 110Q157 108 158 180Z" />
      <path fill="#68b2a1" d="M69 135h62v45H69z" />
      <path
        fill="#ffbc67"
        d="M34 79Q24 2 48 31L75 49H125L152 31Q176 2 166 79C192 161 8 161 34 79Z"
      />
      <path
        fill="#fff3d5"
        stroke="none"
        d="M52 120Q100 63 148 120Q110 151 52 120"
      />
      <path fill="#ff9673" d="M42 62l-1-20 17 15M158 62l1-20-17 15" />
      <path
        fill="#fffdf0"
        d="M67 56L64 40C32 37 53 1 77 16C85-3 116-2 123 16C149 1 165 38 136 40L133 56Z"
      />
      <path d="M68 44h64" stroke="#edc993" />
      {[66, 134].map((x, j) => (
        <g key={x}>
          {s.f[3] >= 2 ? (
            <path d={"M" + (x - 8) + " 87h16"} />
          ) : (
            <ellipse
              cx={x}
              cy="85"
              rx={s.done[0] ? 6 : 4}
              ry="7"
              fill="#40271f"
            />
          )}
          <ellipse
            cx={x}
            cy="103"
            rx="12"
            ry="6"
            stroke="none"
            fill="#fa8771"
          />
          {s.done[j] && (
            <path
              fill="white"
              strokeWidth="1"
              d={"M" + (x - 12) + " 105q-4-10 4-8q6-13 10 0q13 7-14 8"}
            />
          )}
        </g>
      ))}
      <path d="M94 93h12l-6 5z" fill="#713d2c" />
      <path d="M85 100q7 11 15 0q8 11 15 0" fill="none" />
      {s.done[2] && (
        <g fill="white" stroke="none">
          <circle cx="98" cy="91" r="5" />
          <circle cx="110" cy="65" r="8" />
        </g>
      )}
      <path fill="#ffc247" d="M38 149h124q-7 36-62 34t-62-34" />
      <ellipse
        cx="100"
        cy="148"
        rx="63"
        ry="9"
        fill={
          ["#fff8d2", "#ffe9af", "#efb563", "#cc803b"][
            s.done.lastIndexOf(true) + 1
          ]
        }
      />
      {[40, 160].map((x) => (
        <ellipse key={x} cx={x} cy="145" rx="15" ry="12" fill="#fff6d5" />
      ))}
    </svg>
  );
}
type Props = {
  s: State;
  mode: string;
  notice: string;
  locked: boolean;
  muted: boolean;
  toggle: () => void;
  go: (n: number) => void;
  pick: (x: string, minus?: boolean) => void;
  reorder: (j: number) => void;
  confirm: () => void;
  reset: () => void;
};
export function Kitchen({
  s,
  mode,
  notice,
  locked,
  muted,
  toggle,
  go,
  pick,
  reorder,
  confirm,
  reset,
}: Props) {
  const [page, setPage] = useState(0);
  const n = s.step;
  const keys =
    n === 1 ? [...groups[1].slice(page * 5, page * 5 + 5), "any"] : groups[n];
  const rows = [s.t, s.i, groups[2].filter((x, j) => s.f[j])];
  const quantity = (x: string) =>
    n === 2 ? s.f[groups[2].indexOf(x)] : rows[n].indexOf(x) + 1;
  const count = n === 2 ? sum(s.f) : rows[n].length;
  return (
    <fieldset disabled={locked}>
      <header>
        <button aria-label="소리 전환" aria-pressed={!muted} onClick={toggle}>
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
        <b>햇살 빵집</b>
        <button
          aria-label={mode === "edit" ? "편집 취소" : "다시 시작"}
          onClick={reset}
        >
          <RotateCcw />
        </button>
      </header>
      <section className="cabinet">
        <nav>
          {names.map((name, j) => (
            <button
              key={name}
              disabled={mode === "edit" && j !== 2}
              aria-current={j === n ? "step" : undefined}
              onClick={() => go(j)}
            >
              {rows[j].length ? "✓" : "0" + (j + 1)} {name}
            </button>
          ))}
        </nav>
        <h1>
          {
            [
              "어떤 식감이 좋아요?",
              "좋아하는 재료를 담아요",
              "맛을 한 스푼 더해요",
            ][n]
          }
        </h1>
        <div className="subtitle">
          {n === 1 && (
            <button
              aria-label="이전 면"
              onClick={() => setPage((page + 2) % 3)}
            >
              <ChevronLeft />
            </button>
          )}
          {
            [
              "좋아하는 순서대로 1~2개",
              "1~3개 또는 아무거나 · " + (page + 1) + "/3",
              "한 병에서 여러 번 담아도 돼요",
            ][n]
          }
          {n === 1 && (
            <button
              aria-label="다음 면"
              onClick={() => setPage((page + 1) % 3)}
            >
              <ChevronRight />
            </button>
          )}
        </div>
        {[keys.slice(0, n ? 3 : 4), keys.slice(n ? 3 : 4)].map((line, j) => (
          <div className="shelf" key={j}>
            {line.map((x) => {
              const k = groups[n].indexOf(x),
                q = quantity(x);
              return (
                <button
                  key={x}
                  className="jar"
                  aria-label={labels[x]}
                  aria-description={
                    q ? q + (n === 2 ? "스푼" : "순위") : undefined
                  }
                  aria-pressed={!!q}
                  onClick={() => pick(x)}
                >
                  <span
                    style={{ backgroundColor: colors[k % 7] }}
                    aria-hidden="true"
                  >
                    {n === 0
                      ? shapes[k]
                      : n === 1
                        ? Array.from("🥜🍯🧈🍫🍓🥛🧀🍵☕🌰🫘🍠🌾🥥🌱★")[k]
                        : ["✧", "❆", "🍋", "✿", "☕", "🥛"][k]}
                  </span>
                  <strong>{labels[x]}</strong>
                  {!!q && (
                    <em>
                      {q}
                      {n === 2 ? "스푼" : "순위"}
                    </em>
                  )}
                </button>
              );
            })}
          </div>
        ))}
        <div className="tray">
          {rows[n].map((x, j) => (
            <div key={x}>
              {n !== 2 && rows[n].length > 1 && (
                <button
                  aria-label={labels[x] + " 순위 이동"}
                  onClick={() => reorder(j)}
                >
                  {j + 1}↔
                </button>
              )}
              <button
                onClick={() => pick(x, true)}
                aria-label={labels[x] + " 빼기"}
              >
                {labels[x]}
                {n === 2 ? quantity(x) : ""} −
              </button>
            </div>
          ))}
          {!count && <small>병을 눌러 반죽 볼에 담아 보세요</small>}
        </div>
      </section>
      <div className="station">
        <div className="speech" role="status">
          {notice ||
            (s.f[3] >= 2
              ? "고소함 두 번 누르신 분?"
              : s.i.length === 3
                ? "아무거나 먹는다며?"
                : s.done[0]
                  ? "어떤 맛이 될까냥?"
                  : "어서 와요, 실험 친구!")}
        </div>
        <Chef s={s} />
        {locked && <i className="drop">✦</i>}
        <aside>
          <b>
            <NotebookPen size={15} /> 실험 노트
          </b>
          {names.map((name, j) => (
            <button
              disabled={mode === "edit" && j !== 2}
              key={name}
              onClick={() => go(j)}
            >
              {name} {rows[j].length ? "✓" : "○"}
              <small>
                {rows[j]
                  .map(
                    (x) =>
                      labels[x] + (j === 2 ? s.f[groups[2].indexOf(x)] : ""),
                  )
                  .join(" · ") || "비어 있어요"}
              </small>
            </button>
          ))}
        </aside>
      </div>
      <footer>
        {mode === "edit" && <button onClick={reset}>취소</button>}
        <button
          className="primary"
          disabled={n < 2 && !count}
          onClick={() => (n === 2 ? confirm() : go(n + 1))}
        >
          {notice.startsWith("판매처")
            ? "다시 확인"
            : n === 2
              ? "반죽 섞기"
              : names[n + 1] + " 고르기"}{" "}
          <ArrowRight size={19} />
        </button>
      </footer>
    </fieldset>
  );
}
