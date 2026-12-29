import menus from "../fixtures/desserts.json";
import sellers from "../fixtures/sellers.json";
export { menus, sellers };
export const groups = [
  "crisp fluffy moist melt dense chewy spring",
  "nut caramel butter chocolate fruit milk cheese matcha coffee chestnut bean potato grain coconut sesame any",
  "sugar salt sour nutty bitter milky",
].map((x) => x.split(" "));
export const labels: Record<string, string> = Object.fromEntries(
  groups
    .flat()
    .map((x, j) => [
      x,
      "바삭 폭신 촉촉 사르르 꾸덕 쫀득 탱글 견과류 캐러멜 버터 초콜릿 과일 우유·생크림 치즈 말차 커피 밤 팥 고구마 곡물 코코넛 흑임자 아무거나 설탕 소금 새콤 고소함 쌉쌀 우유".split(
        " ",
      )[j],
    ]),
);
export type Recipe = { t: string[]; i: string[]; f: number[] };
export type Menu = (typeof menus)[number];
export type Seller = (typeof sellers)[number];
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const unique = (a: unknown[]) => new Set(a).size === a.length;
function tags(a: string[], j: number) {
  return Array.isArray(a) && unique(a) && a.every((x) => groups[j].includes(x));
}
function amounts(a: number[]) {
  return (
    Array.isArray(a) &&
    a.length === 6 &&
    a.every((x) => Number.isSafeInteger(x) && x >= 0)
  );
}
export function validate(ms = menus, ss = sellers) {
  if (!unique(ms.map((x) => x.id)) || !unique(ss.map((x) => x.id)))
    throw Error("중복 ID");
  for (const m of ms)
    if (
      !tags(m.t, 0) ||
      !m.t.length ||
      !tags(m.i, 1) ||
      m.i.includes("any") ||
      !amounts(m.f) ||
      !sum(m.f) ||
      !m.image.trim() ||
      !m.alt.trim()
    )
      throw Error("메뉴 " + m.id);
  for (const s of ss)
    if (
      !ms.some((m) => m.id === s.menu) ||
      !s.branch ||
      !["visit", "pickup", "ship"].includes(s.kind)
    )
      throw Error("판매처 " + s.id);
}
export function valid(r: Recipe, partial = false) {
  return (
    tags(r.t, 0) &&
    r.t.length <= 2 &&
    tags(r.i, 1) &&
    r.i.length <= 3 &&
    (!r.i.includes("any") || r.i.length === 1) &&
    amounts(r.f) &&
    sum(r.f) <= 3 &&
    (partial || Boolean(r.t.length && r.i.length && sum(r.f)))
  );
}
export const fresh = () => ({
  t: [] as string[],
  i: [] as string[],
  f: [0, 0, 0, 0, 0, 0],
  done: [false, false, false],
  seen: {} as Record<string, number[]>,
  result: 0,
  step: 0,
});
export type State = ReturnType<typeof fresh>;
export const key = (r: Recipe) => JSON.stringify([r.t, r.i, r.f]);
export const storageKey = "dessert.lab.v1";
export function restore(): State {
  try {
    const s = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    if (
      s &&
      valid(s, true) &&
      [0, 1, 2].includes(s.step) &&
      Array.isArray(s.done) &&
      s.done.length === 3 &&
      s.done.every((v: unknown) => typeof v === "boolean") &&
      s.seen &&
      typeof s.seen === "object" &&
      Object.values(s.seen).every(Array.isArray) &&
      (!s.result || (valid(s) && menus.some((m) => m.id === s.result)))
    )
      return s;
  } catch {}
  return fresh();
}
export function save(s: State) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(s));
  } catch {}
}

export function score(r: Recipe, m: Menu) {
  const matches = r.t.filter((x) => m.t.includes(x));
  const T = r.t.reduce(
    (a, x, j) =>
      a + (m.t.includes(x) ? (r.t.length === 1 ? 40 : j ? 15 : 25) : 0),
    0,
  );
  const a = sum(r.f),
    b = sum(m.f);
  const F =
    (35 * sum(r.f.map((v, j) => Math.min(v * b, m.f[j] * a)))) / (a * b);
  const any = r.i[0] === "any";
  const w = [5, 3, 2].slice(0, r.i.length);
  const I =
    (25 * sum(w.map((v, j) => (m.i.includes(r.i[j]) ? v : 0)))) / sum(w);
  return {
    m,
    total: any ? ((T + F) * 100) / 75 : T + F + I,
    first: +m.t.includes(r.t[0]),
    exact: +(matches.length === m.t.length && matches.length === r.t.length),
    ingredient: +(!any && m.i.includes(r.i[0])),
  };
}
export function rank(r: Recipe, ss = sellers) {
  if (!valid(r)) return [];
  return menus
    .filter((m) => ss.some((s) => s.active && s.menu === m.id))
    .map((m) => score(r, m))
    .sort(
      (a, b) =>
        b.total - a.total ||
        b.first - a.first ||
        b.exact - a.exact ||
        b.ingredient - a.ingredient ||
        a.m.id - b.m.id,
    )
    .map((x) => x.m);
}
export function reason(r: Recipe, m: Menu) {
  const hits = [
    ...r.t.flatMap((x, j) =>
      m.t.includes(x)
        ? [(j ? "두 번째" : "첫 번째") + " 식감 ‘" + labels[x] + "’"]
        : [],
    ),
    ...r.i.filter((x) => m.i.includes(x)).map((x) => labels[x]),
    ...groups[2].filter((_, j) => r.f[j] && m.f[j]).map((x) => labels[x]),
  ];
  return hits.length
    ? "고른 취향 중 " + hits.join(" · ") + " 부분이 이 디저트와 닮았어요."
    : "새로운 맛을 만나 보세요. " + m.description;
}
export function automatic(s: State, prev: number, mode: string) {
  return mode === "new" && prev === 2 && sum(s.f) === 3 && valid(s);
}

export function encode(s: State) {
  return (
    "#v=1&t=" +
    s.t.join(",") +
    "&i=" +
    s.i.join(",") +
    "&f=" +
    groups[2].flatMap((x, j) => (s.f[j] ? [x + "." + s.f[j]] : [])).join(",") +
    "&r=" +
    s.result
  );
}
export function decode(hash: string) {
  const p = new URLSearchParams(hash.slice(1));
  if (
    p.size !== 5 ||
    ["v", "t", "i", "f", "r"].some((k) => p.getAll(k).length !== 1) ||
    p.get("v") !== "1"
  )
    return;
  const m = menus.find((x) => String(x.id) === p.get("r"));
  if (!m) return;
  const s = {
    ...fresh(),
    t: p.get("t")!.split(","),
    i: p.get("i")!.split(","),
    done: [true, true, true],
    result: m.id,
  };
  for (const item of p.get("f")!.split(",")) {
    const parts = item.split("."),
      j = groups[2].indexOf(parts[0]);
    if (parts.length !== 2 || j < 0 || s.f[j] || !/^[123]$/.test(parts[1]))
      return;
    s.f[j] = Number(parts[1]);
  }
  if (valid(s)) {
    s.seen[key(s)] = [m.id];
    return s;
  }
}
export function choices(
  s: Recipe,
  menu: number,
  region: string,
  ship: boolean,
  ss = sellers,
) {
  const filter = (id: number) =>
    ss.filter(
      (x) =>
        x.active &&
        x.menu === id &&
        (ship
          ? x.kind === "ship"
          : x.kind !== "ship" && (!region || x.region === region)),
    );
  const rows = filter(menu);
  return {
    rows,
    alternative: rows.length
      ? undefined
      : rank(s, ss).find((m) => m.id !== menu && filter(m.id).length),
  };
}
