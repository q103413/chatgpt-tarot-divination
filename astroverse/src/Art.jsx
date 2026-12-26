import React from "react";
const seq = (n) => Array.from({ length: n }, (_, i) => i);
export function Rosette({ size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-28 -28 56 56"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.1"
      aria-hidden="true"
    >
      <circle r="20" />
      <circle r="17" strokeDasharray="1 2" />
      {seq(8).map((i) => (
        <path
          key={i}
          transform={"rotate(" + i * 45 + ")"}
          d="M0 -26L6 -7L0 -3L-6 -7Z M0 -26V-3"
        />
      ))}
      <circle r="3" fill="currentColor" />
    </svg>
  );
}
export function Spark({ s = 16 }) {
  return (
    <svg aria-hidden="true" width={s} height={s} viewBox="0 0 20 20">
      <path
        fill="currentColor"
        d="M10 0Q11 9 20 10Q11 11 10 20Q9 11 0 10Q9 9 10 0"
      />
    </svg>
  );
}
export function CardBack({ x = 0, y = 0, r = 0 }) {
  return (
    <g
      transform={"translate(" + x + " " + y + ") rotate(" + r + ")"}
      stroke="currentColor"
    >
      <rect
        x="-26"
        y="-43"
        width="52"
        height="86"
        rx="4"
        fill="#10162b"
        strokeWidth="1.6"
      />
      <rect x="-23" y="-40" width="46" height="80" rx="3" strokeWidth=".7" />
      <path
        d="M0 -38L21 0L0 38L-21 0Z M-21 -33L0 -21L21 -33L10 0L21 33L0 21L-21 33L-10 0Z"
        strokeWidth=".6"
      />
      <circle r="18" strokeDasharray="1 1" />
      <circle r="14" />
      {seq(8).map((i) => (
        <path
          key={i}
          transform={"rotate(" + i * 45 + ")"}
          fill="currentColor"
          d="M0 -14L2 -3L0 0L-2 -3Z"
        />
      ))}
      <circle r="4" fill="#15182e" />
    </g>
  );
}
function Diagram({ id }) {
  switch (id) {
    case "bazi":
      return (
        <g transform="translate(91 65) rotate(13)">
          <circle r="56" strokeDasharray="1 2" />
          <circle r="51" strokeWidth=".6" />
          {["甲子", "丙寅", "戊辰", "庚午"].map((v, i) => (
            <g
              key={i}
              transform={
                "translate(" +
                (i - 1.5) * 22 +
                " " +
                [4, -7, -9, 3][i] +
                ") rotate(" +
                (i - 1.5) * 6 +
                ")"
              }
            >
              <rect
                x="-10"
                y="-37"
                width="20"
                height="74"
                fill="#1f1716"
                rx="2"
              />
              <rect
                x="-8"
                y="-34"
                width="16"
                height="68"
                fill="currentColor"
                fillOpacity=".13"
                strokeWidth=".5"
              />
              <path d="M-6 -29H6M-6 28H6M-7 0H7" />
              <text
                x="0"
                textAnchor="middle"
                y="-7"
                fontSize="15"
                fill="currentColor"
                stroke="none"
                fontFamily="XSerif,serif"
              >
                {v[0]}
                <tspan x="0" y="18">
                  {v[1]}
                </tspan>
              </text>
            </g>
          ))}
        </g>
      );
    case "ziwei":
      return (
        <g transform="translate(92 62) rotate(-32)">
          <circle r="48" strokeOpacity=".55" />
          <circle r="40" strokeDasharray="1 2" />
          {seq(3).map((i) => (
            <ellipse
              key={i}
              rx={68 - i * 8}
              ry={14 + i * 4}
              transform={"rotate(" + i * 52 + ")"}
              strokeWidth=".8"
            />
          ))}
          <path
            d="M-49 -6L-23 -24L-11 -12L11 -11L23 6L44 6L49 -13L11 -11"
            strokeWidth="1.3"
          />
          {[
            [-49, -6],
            [-23, -24],
            [-11, -12],
            [11, -11],
            [23, 6],
            [44, 6],
            [49, -13],
          ].map(([x, y], i) => (
            <g key={i} transform={"translate(" + x + " " + y + ")"}>
              <circle r="6" fill="currentColor" opacity=".23" />
              <path d="M-7 0L-1 -1L0 -8L1 -1L7 0L1 1L0 8L-1 1Z" fill="white" />
            </g>
          ))}
        </g>
      );
    case "kline":
      return (
        <g>
          <g opacity=".33">
            {seq(5).map((i) => (
              <path
                key={i}
                d={"M" + (35 + i * 26) + " 22V102M18 " + (22 + i * 20) + "H150"}
                strokeDasharray="2 2"
              />
            ))}
          </g>
          <path
            d="M4 103Q31 86 39 90T75 62T105 62Q116 28 158 10"
            strokeWidth="1.35"
          />
          {[80, 67, 79, 66, 45, 56, 66, 53, 36, 22, 33].map((y, i) => (
            <g
              transform={"translate(" + (21 + i * 12) + " " + y + ")"}
              key={i}
              stroke={i % 3 === 2 ? "#f9c890" : "currentColor"}
            >
              <path d="M0 -11V27" />
              <rect
                x="-3.5"
                width="7"
                height={i % 3 === 2 ? 10 : 17}
                fill={i % 3 === 2 ? "#f9c890" : "currentColor"}
                rx=".7"
              />
            </g>
          ))}
        </g>
      );
    case "tarot":
      return (
        <g transform="translate(88 66)">
          <CardBack x={-24} r={-22} />
          <CardBack x={26} r={19} />
          <CardBack y={-6} />
        </g>
      );
    case "liuyao":
      return (
        <g>
          {[
            [56, 66, -28],
            [92, 44, 23],
            [108, 81, 43],
          ].map(([x, y, r], i) => (
            <g
              key={i}
              transform={"translate(" + x + " " + y + ") rotate(" + r + ")"}
            >
              <circle r="29" fill="#211d16" strokeWidth="2" />
              <circle r="25" />
              <circle r="22" strokeDasharray="1 1" />
              <rect x="-7" y="-7" width="14" height="14" />
              {seq(4).map((j) => (
                <path
                  key={j}
                  transform={"rotate(" + j * 90 + ")"}
                  d="M-6 -17H6M0 -20V-9M-4 -12H4"
                />
              ))}
            </g>
          ))}
        </g>
      );
    case "qimen":
      return (
        <g transform="translate(89 63) rotate(28)">
          <circle r="58" />
          <circle r="54" strokeDasharray="2 3" />
          {seq(9).map((i) => (
            <g
              key={i}
              transform={
                "translate(" +
                ((i % 3) - 1) * 26 +
                " " +
                (Math.floor(i / 3) - 1) * 26 +
                ")"
              }
            >
              <rect x="-12" y="-12" width="24" height="24" />
              <text
                fill="currentColor"
                textAnchor="middle"
                y="6"
                fontSize="16"
                stroke="none"
                fontFamily="XSerif,serif"
              >
                {"巽离坤震中兑艮坎乾"[i]}
              </text>
            </g>
          ))}
        </g>
      );
    case "match":
      return (
        <g transform="translate(86 64)">
          {[0, 180].map((i) => (
            <g key={i} transform={"rotate(" + i + ")"}>
              <path
                d="M-6 4Q-54 2 -42 -40Q-39 -56 -19 -47Q23 -29 7 22Q45 0 43 -16Q32 -46 14 -26Q47 -64 56 -24Q59 2 9 28L3 48L-2 22Q4 -20 -25 -37Q-50 -11 -6 4"
                fill="currentColor"
                fillOpacity=".32"
              />
              <circle r="5" cx="-26" cy="-25" fill="currentColor" />
            </g>
          ))}
        </g>
      );
    case "dream":
      return (
        <g>
          <path
            d="M103 9A46 46 0 1 0 142 78A51 51 0 0 1 103 9"
            fill="currentColor"
            fillOpacity=".28"
          />
          {seq(16).map((i) => (
            <path
              key={i}
              strokeWidth=".66"
              d={
                "M0 " +
                (110 - i * 1.35) +
                "Q26 " +
                (74 + i * 2) +
                " 65 " +
                (82 + i) +
                "T165 " +
                (61 + i * 3)
              }
            />
          ))}
          <path d="M112 50l5-5 6 3m-46-14 8-5 13 3m-4 24 4-5 6 1" />
        </g>
      );
  }
}
export function Art({ id }) {
  return (
    <svg
      viewBox="0 0 165 126"
      aria-hidden="true"
      className="art"
      stroke="currentColor"
      fill="none"
    >
      {seq(58).map((i) => (
        <circle
          key={i}
          stroke="none"
          cx={(i * 31.7) % 162}
          cy={(i * i * 2.6) % 121}
          r={i % 3 === 0 ? 1.05 : 0.6}
          fill="currentColor"
          opacity={0.33 + (i % 4) * 0.15}
        />
      ))}
      <Diagram id={id} />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          transform={
            "translate(" + [26, 131, 47][i] + " " + [41, 85, 109][i] + ")"
          }
          d="M0 -6L1 -1L5 0L1 1L0 6L-1 1L-5 0L-1 -1Z"
          fill="#fffad1"
        />
      ))}
    </svg>
  );
}
