import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { serve } from "./serve.mjs";
import { once } from "node:events";
const server = serve(Number(process.env.TEST_PORT || 4173));
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + "/";
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "msedge" },
);
const errors = [];
async function tab(width, reducedMotion = "reduce") {
  const p = await browser.newPage({
    viewport: { width, height: 820 },
    reducedMotion,
    hasTouch: true,
  });
  p.setDefaultTimeout(3500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (!r.url().startsWith(url) && r.url().startsWith("http"))
      errors.push(r.url());
  });
  return p;
}
const button = (p, name) => p.getByRole("button", { name, exact: true });
const click = async (p, ...names) => {
  for (const name of names) await button(p, name).click();
};
async function shot(p, file) {
  assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  await p.screenshot({ path: "test-results/" + file + ".png", fullPage: true });
}
try {
  const a = await tab(360, "no-preference");
  await a.goto(url);
  await shot(a, "start");
  await click(a, "바삭", "바삭");
  await shot(a, "cleared");
  assert.equal(await a.locator('.chef ellipse[fill="white"]').count(), 0);
  assert.equal(await a.locator('.chef path[fill="white"]').count(), 1);
  await click(
    a,
    "바삭",
    "쫀득",
    "쫀득 순위 이동",
    "바삭 순위 이동",
    "재료 고르기",
    "견과류",
    "버터",
    "캐러멜",
    "캐러멜 순위 이동",
    "캐러멜 빼기",
    "캐러멜",
    "캐러멜 순위 이동",
  );
  await shot(a, "ingredients");
  await click(a, "맛의 가루 고르기", "고소함", "고소함", "설탕");
  await a.locator(".mixing").waitFor();
  for (let j = 0; j < 4; j++) await a.touchscreen.tap(180, 410);
  await a.waitForTimeout(450);
  await shot(a, "mixer");
  await a.waitForTimeout(2600);
  await shot(a, "ready");
  assert.equal(await a.locator("button").count(), 1);
  await button(a, "아몬드 플로랑탱, 레시피 열기").press("Enter");
  await shot(a, "card");
  await click(a, "카드 닫기");
  await button(a, "아몬드 플로랑탱, 레시피 열기").press("Space");
  await click(a, "카드 닫기");
  const dessert = a.locator(".ready");
  await dessert.dispatchEvent("touchstart", {
    touches: [{ identifier: 1, clientX: 160, clientY: 400 }],
  });
  await dessert.dispatchEvent("touchend", {
    changedTouches: [{ identifier: 1, clientX: 160, clientY: 250 }],
  });
  await click(
    a,
    "카드 닫기",
    "아몬드 플로랑탱, 레시피 열기",
    "어디서 먹지?",
    "부산",
    "대안 · 갈레트 브르통",
    "← 원래 메뉴로",
    "택배",
    "← 카드로",
    "이미 먹어봤어요",
  );
  const second = await a.locator("h1").innerText();
  assert.notEqual(second, "아몬드 플로랑탱");
  await click(a, "한 스푼 바꾸기", "설탕 빼기", "취소");
  assert.equal(await a.locator("h1").innerText(), second);
  await a.evaluate(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await click(a, "친구에게 공유");
  const address = await a.locator("input").inputValue();
  const seen = new Set(["아몬드 플로랑탱", second]);
  for (let i = 0; i < 7; i++) {
    await click(a, "이미 먹어봤어요");
    seen.add(await a.locator("h1").innerText());
  }
  assert.equal(seen.size, 9);
  await click(a, "이미 먹어봤어요");
  assert.match(await a.locator("[role=status]").innerText(), /모든 후보/);
  const b = await tab(430);
  await b.goto(address);
  await button(b, "내 반죽 볼에 복사").waitFor();
  assert.equal(await b.locator("h1").innerText(), second);
  await click(b, "내 반죽 볼에 복사");
  await click(b, "재료 고르기", "맛의 가루 고르기", "설탕 빼기", "설탕");
  await b.waitForTimeout(450);
  await click(b, "반죽 섞기", "아몬드 플로랑탱, 레시피 열기");
  await b.reload();
  await click(b, "다시 시작", "바삭");
  await b.reload();
  await click(
    b,
    "재료 고르기",
    "아무거나",
    "맛의 가루 고르기",
    "설탕",
    "반죽 섞기",
  );
  await b.locator(".ready").waitFor();
  await b.goto(url + "#v=1");
  await click(b, "새 실험 시작");
  const c = await tab(390);
  await c.clock.setFixedTime(new Date("2026-12-30T00:00:00Z"));
  await c.addInitScript(() =>
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await c.goto(url);
  await click(
    c,
    "폭신",
    "재료 고르기",
    "다음 면",
    "다음 면",
    "코코넛",
    "맛의 가루 고르기",
    "설탕",
    "고소함",
    "쌉쌀",
  );
  await click(c, "래밍턴 케이크, 레시피 열기", "어디서 먹지?");
  await c.locator("summary").first().click();
  await shot(c, "stores");
  await c.route("**/review-insights.json", (r) => r.abort());
  await c.goto(url + "#v=1&t=fluffy&i=coconut&f=sugar.1&r=25");
  await click(c, "어디서 먹지?");
  await c.waitForTimeout(300);
  assert.equal(await c.locator("summary").count(), 0);
  assert.equal(await c.locator(".recipe").count(), 2);
  const d = await tab(390);
  const all = JSON.parse(
    await (
      await import("node:fs/promises")
    ).readFile("fixtures/sellers.json", "utf8"),
  );
  let closed = all.map((x) => x.id);
  await d.route("**/closed.json", (r) => r.fulfill({ json: closed }));
  await d.goto(url);
  await click(
    d,
    "바삭",
    "재료 고르기",
    "버터",
    "맛의 가루 고르기",
    "설탕",
    "소금",
    "고소함",
  );
  await button(d, "다시 확인").waitFor();
  assert.equal(await d.locator(".jar[aria-pressed=true]").count(), 3);
  closed = all.filter((x) => x.menu === 45).map((x) => x.id);
  await click(d, "다시 확인", "앙버터 모나카, 레시피 열기");
  await d.goto(url + "#v=1&t=crisp&i=butter&f=sugar.1,salt.1,nutty.1&r=45");
  await click(
    d,
    "어디서 먹지?",
    "대안 · 앙버터 모나카",
    "← 원래 메뉴로",
    "← 카드로",
  );
  assert.equal(await d.locator("h1").innerText(), "갈레트 브르통");
  assert.deepEqual(errors, []);
  console.log("PASS 360 / 390 / 430 mobile workflows; no external requests");
} finally {
  await browser.close();
  server.close();
}
