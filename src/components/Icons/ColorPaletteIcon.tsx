import type { SVGProps } from "react";

export default function ColorPaletteIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 28 28" width="24" height="24" {...props}>
      <path
        d="M14 2.25C7.35 2.25 2 7.5 2 14.1S7.32 25.75 14 25.75c2.1 0 3.25-1.35 3.25-2.89 0-1.6-1.64-2.45-1.64-4.1 0-1.52 1.12-2.51 2.84-2.51h2.28c3.38 0 5.27-2.02 5.27-4.93C26 6.3 20.06 2.25 14 2.25Z"
        fill="var(--bg-100)"
        stroke="var(--headline)"
        strokeWidth="2"
      />
      <circle cx="7.7" cy="16.6" r="2.25" fill="var(--accent-100)" />
      <circle cx="8.9" cy="10" r="2.25" fill="var(--accent-200)" />
      <circle cx="15.1" cy="7.6" r="2.25" fill="var(--accent-300)" />
      <circle cx="20.7" cy="11" r="2.25" fill="var(--button)" />
    </svg>
  );
}
