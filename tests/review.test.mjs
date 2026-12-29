import test from "node:test";
import assert from "node:assert/strict";
import { aggregate } from "../scripts/reviews.mjs";
test("검수 승인, 중복 작성자·복제·광고·부정 제외", () => {
  const evidence = [
    {
      target: "시트",
      tag: "moist",
      negative: false,
      quote: "촉촉",
      approved: true,
    },
  ];
  const row = {
    eligible: true,
    tasted: true,
    verified: true,
    date: "2026-12-10",
    evidence,
  };
  const batch = {
    approved: true,
    target: "시트",
    tag: "moist",
    url: "https://example.org",
    from: "2026-12-01",
    to: "2026-12-29",
    expires: "2099-01-01",
    rows: [1, 2, 3, 1, 4, 5].map((author, i) => ({
      ...row,
      author,
      text: "촉촉" + (i === 4 ? 0 : i),
      eligible: i !== 5,
      evidence: i === 2 ? [{ ...evidence[0], negative: true }] : evidence,
    })),
  };
  const summary = aggregate(batch);
  assert.equal(summary.total, 3);
  assert.equal(summary.hits, 2);
  assert.ok(!JSON.stringify(summary).includes("author"));
  batch.rows[1].verified = false;
  assert.equal(aggregate(batch), null);
});
