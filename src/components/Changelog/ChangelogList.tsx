"use client";

import { useState } from "react";
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import type { ChangelogEntry as Entry } from "@/app/types/changelog";
import ChangelogEntry from "@/components/ChangelogEntry/ChangelogEntry";
import styles from "./Changelog.module.css";

const PAGE_SIZE = 5;

export default function ChangelogList({ entries }: { entries: Entry[] }) {
  const [page, setPage] = useState(0);
  const start = page * PAGE_SIZE;
  const visible = entries.slice(start, start + PAGE_SIZE);

  return (
    <div>
      {entries.length > PAGE_SIZE && (
        <nav aria-label="Changelog pages" className={styles.pages}>
          <span role="status">Releases {start + 1}–{start + visible.length} of {entries.length}</span>
          <button type="button" aria-label="Newer releases" disabled={!page} onClick={() => setPage(page - 1)}>
            <IconArrowLeft size={20} aria-hidden />
          </button>
          <button type="button" aria-label="Older releases" disabled={start + visible.length >= entries.length} onClick={() => setPage(page + 1)}>
            <IconArrowRight size={20} aria-hidden />
          </button>
        </nav>
      )}
      {visible.map((entry, index) => (
        <ChangelogEntry key={entry.version} entry={entry} expanded={index === 0} />
      ))}
    </div>
  );
}
