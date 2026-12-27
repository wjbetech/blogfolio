"use client";

import { IconList, IconPhoto } from "@tabler/icons-react";
import { createContext, type ReactNode, useState } from "react";
import Keycap from "@/components/Keycap/Keycap";
import styles from "./Projects.module.css";

export const GalleryView = createContext(true);

const views = [
  { id: "gallery", label: "Gallery view", Icon: IconPhoto },
  { id: "list", label: "List view", Icon: IconList }
];

export default function ProjectGallery({ children }: { children: ReactNode }) {
  const [view, setView] = useState("gallery");

  return (
    <div className={styles.projects} data-view={view}>
      <header className={styles.header}>
        <h1 aria-label="Projects">
          {"Projects".split("").map((letter, i) => (
            <span key={letter} style={{ animationDelay: `${i * 38}ms` }}>{letter}</span>
          ))}
        </h1>
        <div role="group" aria-label="Project layout" className={styles.switcher}>
          {views.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={view === id}
              onClick={() => setView(id)}
            >
              <Keycap><Icon size="100%" /></Keycap>
            </button>
          ))}
        </div>
      </header>
      <GalleryView value={view === "gallery"}>
        <section aria-label="Selected projects">{children}</section>
      </GalleryView>
    </div>
  );
}
