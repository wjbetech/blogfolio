import Keycap from "@/components/Keycap/Keycap";
import styles from "./Work.module.css";

// Keep the moving parts of each legend separate from the travel of the key.
const legends = {
  terminal: (
    <>
      <path className={styles.prompt} d="m5 7 9 9-9 9" />
      <path className={styles.cursor} d="M17 25h10" />
    </>
  ),
  book: (
    <>
      <path d="M16 9Q11 5 3 6v18q7-1 13 3 6-4 13-3V6Q21 5 16 9v18" />
      <path className={styles.page} d="M16 9Q11 5 3 6v18q7-1 13 3Z" />
    </>
  ),
  peaks: (
    <>
      <circle className={styles.sun} cx="22.5" cy="8" r="3.5" />
      <path d="M2 26 12 8l10 18Zm16-7 4-5 8 12h-8M8 16l4 3 4-3" />
    </>
  ),
  language: (
    <>
      <g className={styles.hangul}>
        <path d="M8 5h5M4 10h13M22 5v16m1-9h6M8 22v5h15" />
        <ellipse cx="10.5" cy="15.5" rx="4.4" ry="3.4" />
      </g>
      <path className={styles.latin} d="M6 27 15 5h2l9 22M10 19h12" />
    </>
  ),
  enter: (
    <path d="M27 4v16H5m7-7-7 7 7 7" />
  )
};

export type Legend = Exclude<keyof typeof legends, "enter">;

export default function RoleKey({ legend }: { legend: keyof typeof legends }) {
  return (
    <Keycap className={styles.key} legend={legend}>
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {legends[legend]}
      </svg>
    </Keycap>
  );
}
