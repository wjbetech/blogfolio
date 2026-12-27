import styles from "./Services.module.css";

const icons = {
  translation: (
    <>
      <g className={styles.first}>
        <path fill="#a6bfff" d="M9 7h23q5 0 5 5v18q0 5-5 5H19l-9 8v-8H9q-5 0-5-5V12q0-5 5-5Z" />
        <path d="M12 15h8q0 9-8 12m14-14v16m0-9h4" />
      </g>
      <g className={styles.second}>
        <path fill="#ffb086" d="M31 24h23q5 0 5 5v18q0 5-5 5h-1v8l-9-8H31q-5 0-5-5V29q0-5 5-5Z" />
        <path d="m36 45 6-14h1l6 14m-10-5h7" />
      </g>
    </>
  ),
  globe: (
    <>
      <g className={styles.world}>
        <circle cx="32" cy="32" r="24" fill="#9cddd3" />
        <ellipse cx="32" cy="32" rx="11" ry="24" />
        <path d="M8 32h48M13 18q19 10 38 0M13 46q19-10 38 0" />
      </g>
      <g className={styles.pin}>
        <path fill="#ff906e" d="M56 15q0 7-11 18-11-11-11-18a11 11 0 1 1 22 0Z" />
        <circle cx="45" cy="15" r="4" fill="#fff8e5" />
      </g>
    </>
  ),
  pencil: (
    <>
      <rect x="9" y="8" width="38" height="49" rx="4" fill="#fff3d5" />
      <path d="M17 19h21M17 27h12M17 48h22" />
      <path className={styles.tick} pathLength="1" d="m17 37 4 4 7-9" stroke="#297b6f" strokeWidth="3" />
      <g className={styles.pen}>
        <path d="m31 42 2-10 19-19q2-2 4 0l4 4q2 2 0 4L41 40Z" fill="#ffcc57" />
        <path d="m31 42 2-10 8 8Z" fill="#ffd5b1" />
        <path d="m47 18 5-5q2-2 4 0l4 4q2 2 0 4l-5 5Z" fill="#fa9896" />
      </g>
    </>
  ),
  consulting: (
    <>
      <path fill="#ffcf68" d="M24 47c0-10-10-11-10-23a18 18 0 1 1 36 0c0 12-10 13-10 23Z" />
      <path d="M32 46V34l-6-7m6 7 6-7" />
      <path d="M24 46h16v8l-5 5h-6l-5-5Z" fill="#b7bdf6" />
      <path d="M24 52h16" />
      <path className={styles.rays} d="M5 12l4 3M3 26h5M6 40l4-3M59 12l-4 3m6 11h-5m2 14-4-3" />
    </>
  )
};

export default function ServiceIcon({ icon }: { icon: keyof typeof icons }) {
  return (
    <svg className={styles.icon} viewBox="0 0 64 64" fill="none" stroke="#182441" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[icon]}
    </svg>
  );
}
