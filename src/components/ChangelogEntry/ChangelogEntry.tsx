import type { ChangelogEntry } from "@/app/types/changelog";
import { formatShortDate } from "@/lib/date";
import styles from "../Changelog/Changelog.module.css";

export default function ChangelogEntry({ entry, expanded }: { entry: ChangelogEntry; expanded: boolean }) {
  return (
    <details className={styles.release} open={expanded}>
      <summary>
        <strong>v{entry.version}</strong>
        <time dateTime={entry.date}>{formatShortDate(entry.date)}</time>
        <span className={styles.toggle} aria-hidden />
      </summary>
      <ul>
        {entry.changes.map((change, index) => (
          <li key={index}>
            <span>{change.category}</span>{" "}{change.description}
          </li>
        ))}
      </ul>
    </details>
  );
}
