import { useId } from "react";
export function DirectoryIcon() {
  const id = useId().replaceAll(":", "");
  return (
    <svg className="directory-art" viewBox="0 0 66 54" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor="#eee7ff" />
          <stop offset="1" stopColor="#b9a4f6" />
        </linearGradient>
      </defs>
      <path
        d="M5 16V10q0-6 7-6h13l7 8h21q7 0 7 7v26q0 5-6 5H12q-7 0-7-7Z"
        fill="#a58aef"
        stroke="#8d6bdc"
        strokeWidth="2.8"
      />
      <path
        d="M5 19q0-6 7-6h41q7 0 7 6v24q0 7-7 7H12q-7 0-7-7Z"
        fill={`url(#${id})`}
        stroke="#8864dd"
        strokeWidth="2.8"
      />
      <path d="M11 18h40" stroke="#fff" strokeOpacity=".85" strokeWidth="2" />
    </svg>
  );
}
