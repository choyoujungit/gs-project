import { Menu } from "@/lib/lab";

// Stand-in illustrations for the fixture menu. All shapes share the same plate.
export function Dessert({ menu: m }: { menu: Menu }) {
  const cake = m.id === 25 || m.id === 26;
  const custard = m.id === 101 || m.id === 103;
  return (
    <svg
      viewBox="0 0 200 170"
      width="1.35em"
      role="img"
      aria-label={m.alt}
      stroke="#643722"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <ellipse cx="100" cy="138" rx="88" ry="21" fill="#fff9de" />
      <ellipse cx="100" cy="136" rx="73" ry="12" fill="#eec28c" stroke="none" />
      {cake ? (
        <g>
          <path
            fill={m.id === 25 ? "#87472c" : "#99bb68"}
            d="M37 59L112 31L165 56V116L92 144L37 118Z"
          />
          <path
            fill={m.id === 25 ? "#ad6740" : "#c6da8a"}
            d="M37 59L112 31L165 56L92 85Z"
          />
          <path
            d="M92 85V144M39 90L92 115L164 86"
            fill="none"
            stroke="#ffe4b5"
            strokeWidth="7"
          />
          {Array.from({ length: 37 }, (_, i) => (
            <path
              key={i}
              d={
                "M" +
                (50 + ((i * 31) % 104)) +
                " " +
                (62 + ((i * 19) % 51)) +
                "l5 -3"
              }
              stroke="#fff8e0"
            />
          ))}
        </g>
      ) : custard ? (
        <g>
          <path
            fill={m.id === 101 ? "#783c29" : "#91b965"}
            d="M32 117L54 57Q100 35 146 57L168 117C169 153 31 153 32 117Z"
          />
          <ellipse
            cx="100"
            cy="58"
            rx="47"
            ry="16"
            fill={m.id === 101 ? "#4e251c" : "#668948"}
          />
          <path
            fill="white"
            d="M72 56C61 42 92 40 97 19Q106 39 118 39C152 69 74 63 72 56Z"
          />
          <path
            d="M61 81L55 103"
            stroke="#fff2c1"
            strokeLinecap="round"
            strokeWidth="8"
          />
        </g>
      ) : m.id === 102 ? (
        <g>
          <path fill="#b8e6eb" d="M147 76C213 51 190 119 143 111Z" />
          <path fill="#91cbcb" d="M33 70H161Q153 146 96 143Q37 145 33 70Z" />
          <ellipse cx="97" cy="70" rx="64" ry="15" fill="#643722" />
          <circle cx="96" cy="57" r="37" fill="#fff1c9" />
          <path
            fill="#8e4327"
            d="M60 50C73 5 129 14 133 52Q115 36 115 63C99 89 104 31 86 52Q74 69 60 50Z"
          />
        </g>
      ) : m.id === 104 ? (
        <g>
          <path
            fill="#fff5ed"
            d="M30 113C29 4 171 4 170 113C168 153 30 153 30 113Z"
          />
          <path
            fill="#e95d5c"
            d="M60 106Q60 69 100 47Q140 69 140 106Q99 129 60 106Z"
            stroke="#823732"
            strokeWidth="11"
          />
          <path d="M83 87h4m13-15h4m11 21h4" stroke="#fff4ae" />
        </g>
      ) : (
        <g transform="rotate(-12 100 100)">
          {[18, 0].map((y) => (
            <g key={y} transform={"translate(0 " + y + ")"}>
              <rect
                x="33"
                y="43"
                width="134"
                height="81"
                rx={m.id === 13 ? 12 : 38}
                fill={y && m.id === 22 ? "#602b25" : "#ce7131"}
              />
              <rect
                x="33"
                y="35"
                width="134"
                height="79"
                rx={m.id === 13 ? 12 : 38}
                fill={m.id === 13 ? "#e99237" : "#f9bf65"}
              />
              {m.id === 13 ? (
                Array.from({ length: 21 }, (_, i) => (
                  <ellipse
                    key={i}
                    transform={
                      "translate(" +
                      (46 + (i % 7) * 17) +
                      " " +
                      (49 + Math.floor(i / 7) * 24) +
                      ") rotate(" +
                      (((i * 47) % 120) - 60) +
                      ")"
                    }
                    rx="7"
                    ry="13"
                    fill="#ffe2a1"
                    stroke="#ac5827"
                    strokeWidth="1.5"
                  />
                ))
              ) : (
                <path
                  d="M54 54l45 48M87 48l44 46M122 46l26 27M55 94l44-48M87 102l49-50M123 100l22-22"
                  stroke="#c27b3f"
                  fill="none"
                />
              )}
            </g>
          ))}
        </g>
      )}
      <path
        fill="#ffdf64"
        stroke="#fffbe3"
        d="M26 17l4 13 12 5-12 4-4 13-4-13-13-4 13-5zM170 8l3 10 11 4-11 4-3 10-4-10-10-4 10-4z"
      />
    </svg>
  );
}
