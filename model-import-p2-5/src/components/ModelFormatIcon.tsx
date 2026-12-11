import { useId } from "react";
import type { Format } from "../types";

/** Native vector artwork: format labels remain separate from file information. */
export function ModelFormatIcon({ format }: { format: Format }) {
  const id = useId().replaceAll(":", "");
  const blue = format === "3MF";
  return (
    <svg className="scan-format-icon" viewBox="0 0 108 122" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor={blue ? "#85ddf8" : "#dab4ff"} />
          <stop offset="1" stopColor={blue ? "#1985ef" : "#8842e4"} />
        </linearGradient>
        <linearGradient id={id + "fold"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={blue ? "#40b4ef" : "#a16ced"} />
          <stop offset=".7" stopColor={blue ? "#b9efff" : "#e7d1ff"} />
          <stop offset="1" stopColor={blue ? "#4caff1" : "#b593f0"} />
        </linearGradient>
        <filter id={id + "shadow"} x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="3"
            floodColor={blue ? "#348ee4" : "#8452d2"}
            floodOpacity=".35"
          />
        </filter>
      </defs>
      <g filter={`url(#${id}shadow)`}>
        <path
          d="M14 5H76L101 30V108Q101 117 92 117H14Q5 117 5 108V15Q5 5 14 5Z"
          fill={`url(#${id})`}
        />
        <path d="M76 5V24Q76 31 83 31H101Z" fill={`url(#${id}fold)`} />
      </g>
      <g
        fill="none"
        stroke="white"
        strokeWidth="2.9"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {blue ? (
          <>
            <path d="m36 44 19-11 19 11-19 11Z" />
            <path d="m36 54 19 11 19-11M36 64l19 11 19-11" />
          </>
        ) : (
          <>
            <path d="m36 43 19-11 19 11v23L55 77 36 66Z" />
            <path d="m36 43 19 11 19-11M55 54v23" />
          </>
        )}
      </g>
      <text
        x="54"
        y="103"
        textAnchor="middle"
        fill="white"
        fontFamily="Arial,sans-serif"
        fontSize="27"
      >
        {format}
      </text>
    </svg>
  );
}
