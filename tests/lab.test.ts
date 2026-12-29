import test from "node:test";
import assert from "node:assert/strict";
import {
  validate,
  menus,
  sellers,
  rank,
  score,
  key,
  reason,
  fresh,
  automatic,
} from "../lib/lab";
test("데이터 및 참조 검사", () => {
  validate();
  assert.throws(() => validate([...menus, menus[0]]));
  assert.throws(() => validate(menus, [{ ...sellers[0], menu: -1 }]));
  for (const bad of [
    { t: ["unknown"] },
    { f: [0, 0, 0, 0, 0, 0] },
    { f: [-1, 2, 0, 0, 0, 0] },
    { alt: "" },
    { image: "" },
  ])
    assert.throws(() => validate([{ ...menus[0], ...bad }], []));
});
const base = {
  ...fresh(),
  t: ["crisp", "chewy"],
  i: ["nut", "caramel", "butter"],
  f: [1, 0, 0, 2, 0, 0],
};
const cake = { ...base, t: ["fluffy", "moist"], i: ["coconut"] };
const tie = { ...base, t: ["crisp"], i: ["butter"], f: [1, 1, 0, 1, 0, 0] };
const partial = { ...base, t: ["spring", "crisp"] };
const coffee = {
  ...base,
  t: ["spring", "melt"],
  i: ["coffee"],
  f: [0, 0, 0, 0, 1, 0],
};
test("PRD 6절 여섯 조합, 동점과 부분 일치", () => {
  assert.deepEqual(
    [
      base,
      { ...base, i: ["any"] },
      { ...cake, f: [1, 0, 0, 1, 1, 0] },
      cake,
      tie,
      partial,
    ].map((r) => rank(r)[0].id),
    [13, 13, 25, 26, 45, 13],
  );
  assert.deepEqual(
    rank(tie)
      .slice(0, 2)
      .map((m) => [m.id, score(tie, m).total]),
    [
      [45, 100],
      [22, 100],
    ],
  );
  assert.doesNotMatch(reason(partial, rank(partial)[0]), /탱글/);
  assert.equal(rank(base, []).length, 0);
  assert.notEqual(
    rank(
      base,
      sellers.filter((s) => s.menu !== 13),
    )[0].id,
    13,
  );
});
test("식감 순서, 절대 수량, 자동 시작", () => {
  assert.deepEqual(
    rank(coffee)
      .slice(0, 2)
      .map((x) => x.name),
    ["커피 젤리", "아포가토"],
  );
  assert.equal(rank({ ...coffee, t: ["melt", "spring"] })[0].name, "아포가토");
  assert.notEqual(key(coffee), key({ ...coffee, f: [0, 0, 0, 0, 3, 0] }));
  assert.ok(automatic(base, 2, "new"));
  for (const mode of ["copy", "edit", "restore"])
    assert.ok(!automatic(base, 2, mode));
  assert.ok(!automatic({ ...base, t: [] }, 2, "new"));
});

import { encode, decode, choices } from "../lib/lab";
test("공유 원본·잘린 주소·중복·잘못된 태그", () => {
  const address = encode({ ...base, result: 22 });
  assert.equal(decode(address)?.result, 22);
  for (const link of [
    address + "&v=1",
    address.slice(0, -3),
    address.replace("nutty.2", "salt.3"),
    address.replace("crisp", "chewy"),
    address.replace("nut,", "any,"),
    address.replace("nutty", "sugar"),
    address.replace("nutty", "abc"),
    address.replace("r=22", "r=999"),
  ])
    assert.equal(decode(link), undefined);
});
test("방문 수령과 배송 분리, 지역 대안, 판매 종료", () => {
  assert.equal(choices(base, 13, "부산", false).alternative?.id, 45);
  assert.equal(choices(base, 13, "부산", true).rows.length, 1);
  assert.equal(choices(coffee, 101, "", true).alternative?.name, "말차 푸딩");
  assert.equal(choices(base, 13, "", false, []).alternative, undefined);
  assert.equal(decode(encode({ ...base, result: 13 }))?.result, 13);
});
import { display } from "../lib/reviews";
import sample from "../public/demo/review-insights.json";
test("지점 비교, 근거 경계와 만료", () => {
  const rows = choices(cake, 25, "서울", false).rows;
  const list = (d = sample) =>
    display(rows, d, cake.t, Date.parse("2026-12-30"));
  assert.equal(list()[0].row.branch, "b");
  assert.equal(list()[0].position, 1);
  assert.equal(list(sample.slice(0, 1))[0].position, 0);
  for (const bad of [
    { total: 2 },
    { hits: 1 },
    { approved: false },
    { expires: "2026-12-28" },
    { menu: 13 },
  ])
    assert.ok(
      list(sample.map((x) => ({ ...x, ...bad }))).every((x) => !x.info),
    );
  assert.ok(
    list(sample.map((x) => ({ ...x, total: 3, hits: 2 }))).every((x) => x.info),
  );
});
