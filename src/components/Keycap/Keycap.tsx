import type { ReactNode } from "react";
import styles from "./Keycap.module.css";

export default function Keycap({ children, className = "", legend }: {
  children: ReactNode;
  className?: string;
  legend?: string;
}) {
  return (
    <span className={`${styles.key} ${className}`} data-key={legend} aria-hidden="true">
      <span className={styles.cap}>
        <span className={styles.face}>{children}</span>
      </span>
    </span>
  );
}
