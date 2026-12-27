import styles from "./ProjectArrow.module.css";

type Direction = "left" | "right" | "up-right";

export default function ProjectArrow({ direction = "right" }: { direction?: Direction }) {
  return (
    <svg
      className={styles.arrow}
      data-direction={direction}
      viewBox="0 0 50 28"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform={direction === "left" ? "translate(50 0) scale(-1 1)" : undefined}>
        <path d="M3 16C14 30 25 4 46 13" pathLength="1" />
        <path d="M34 3Q39 10 47 13Q40 15 35 22" />
      </g>
    </svg>
  );
}
