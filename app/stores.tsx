import { useState, useEffect } from "react";
import { choices, labels, Menu, sellers, State } from "@/lib/lab";
import { display, Insight } from "@/lib/reviews";
export function Stores({
  s,
  menu,
  close,
  available,
}: {
  available: typeof sellers;
  s: State;
  menu: Menu;
  close: () => void;
}) {
  const [region, filter] = useState(""),
    [ship, shipping] = useState(false),
    [current, open] = useState(menu),
    [data, set] = useState<Insight[]>([]);
  useEffect(() => {
    fetch("/demo/review-insights.json")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) set(d);
      })
      .catch(() => set([]));
  }, []);
  const { rows, alternative } = choices(s, current.id, region, ship, available);
  return (
    <article>
      <button
        data-focus
        onClick={() => (current === menu ? close() : open(menu))}
      >
        ← {current === menu ? "카드로" : "원래 메뉴로"}
      </button>
      <h1>{current.name}</h1>
      <p>판매처·가격·후기 모두 가상 예시입니다.</p>
      <div className="actions">
        {["방문", "택배"].map((name, j) => (
          <button
            key={name}
            aria-pressed={ship === !!j}
            onClick={() => shipping(!!j)}
          >
            {name}
          </button>
        ))}
      </div>
      {!ship && (
        <div className="actions">
          {[
            "",
            ...new Set(
              sellers.filter((x) => x.kind !== "ship").map((x) => x.region),
            ),
          ].map((x) => (
            <button
              key={x}
              aria-pressed={region === x}
              onClick={() => filter(x)}
            >
              {x || "전체 지역"}
            </button>
          ))}
        </div>
      )}
      {display(rows, data, s.t).map(({ row: x, info: d, position }) => (
        <section className="recipe" key={x.id}>
          <b>
            {position ? position + "위 · " : ""}
            {x.region} {x.shop} ·{" "}
            {x.kind === "pickup" ? "방문 수령" : ship ? "택배" : "카페"}
          </b>
          <p>
            {x.product} {x.unit} · 참고가 {x.price.toLocaleString("ko-KR")}원
          </p>
          {x.url.startsWith("https://") && (
            <a href={x.url} target="_blank" rel="noreferrer">
              상품 상세 열기
            </a>
          )}
          {d && (
            <details>
              <summary>
                모의 집계 · {d.total}건 중 {d.hits}건에서 {d.target} 식감은 ‘
                {labels[d.tag]}’
              </summary>
              {d.from} ~ {d.to} · {d.source} {d.difference}
              {d.url.startsWith("https://") && <a href={d.url}>출처 보기</a>}
            </details>
          )}
        </section>
      ))}
      {!rows.length && (
        <>
          <p>
            {ship ? "택배 상품이 없어요." : "이 지역에 등록된 매장이 없어요."}
          </p>
          {!ship && <button onClick={() => filter("")}>지역 바꾸기</button>}
          <button onClick={() => shipping(!ship)}>
            {ship ? "방문" : "택배"} 보기
          </button>
          {alternative && (
            <button className="primary" onClick={() => open(alternative)}>
              대안 · {alternative.name}
            </button>
          )}
        </>
      )}
      <p>
        재고와 최종 가격, 배송비는 판매처에서 확인하세요. 주문 전에 원재료와
        알레르기 유발 성분의 교차 접촉 여부를 문의하세요.
      </p>
    </article>
  );
}
