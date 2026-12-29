import { groups, Seller } from "./lab";
export type Insight = {
  branch: string;
  menu: number;
  from: string;
  to: string;
  expires: string;
  source: string;
  criteria: string;
  url: string;
  total: number;
  hits: number;
  tag: string;
  target: string;
  difference: string;
  approved: boolean;
};
export function display(
  rows: Seller[],
  data: Insight[],
  t: string[],
  now = Date.now(),
) {
  const list = rows.map((row) => {
    const info =
      row.kind === "visit"
        ? data.find(
            (d) =>
              d &&
              d.approved === true &&
              [
                d.source,
                d.target,
                d.criteria,
                d.difference,
                d.url,
                d.from,
                d.to,
                d.expires,
              ].every((v) => typeof v === "string") &&
              Number.isSafeInteger(d.total) &&
              Number.isSafeInteger(d.hits) &&
              Date.parse(d.from) <= Date.parse(d.to) &&
              d.branch === row.branch &&
              d.menu === row.menu &&
              d.total >= 3 &&
              d.hits >= 2 &&
              d.hits <= d.total &&
              groups[0].includes(d.tag) &&
              Date.parse(d.expires) > now,
          )
        : undefined;
    return { row, info, position: 0 };
  });
  const compare = (a: Seller, b: Seller) =>
    (a.region + a.shop).localeCompare(b.region + b.shop, "ko");
  list.sort((a, b) => compare(a.row, b.row));
  const buckets = new Map<string, typeof list>();
  for (const item of list) {
    const d = item.info;
    if (!d) continue;
    const k = JSON.stringify([
      item.row.region,
      d.from,
      d.to,
      d.criteria,
      d.source,
    ]);
    const group = buckets.get(k) || [];
    if (!group.some((x) => x.row.branch === item.row.branch)) group.push(item);
    buckets.set(k, group);
  }
  for (const group of buckets.values()) {
    if (group.length < 2) continue;
    group.sort(
      (a, b) =>
        Number(b.info!.tag === t[0]) - Number(a.info!.tag === t[0]) ||
        Number(b.info!.tag === t[1]) - Number(a.info!.tag === t[1]) ||
        b.info!.total - a.info!.total ||
        compare(a.row, b.row),
    );
    group.forEach((x, j) => (x.position = j + 1));
  }
  return list.sort(
    (a, b) =>
      a.row.region.localeCompare(b.row.region, "ko") ||
      (a.position || Infinity) - (b.position || Infinity),
  );
}
