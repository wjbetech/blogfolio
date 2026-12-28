"use client";

import { useEffect, useState } from "react";
import styles from "./Work.module.css";

function getRoles() {
  return Array.from(document.querySelectorAll<HTMLDetailsElement>("#work-roles details"));
}

export default function ExpandRoles() {
  const [allOpen, setAllOpen] = useState(false);

  useEffect(() => {
    const roles = getRoles();
    const sync = () => setAllOpen(roles.every((role) => role.open));

    // A fast tap can start and finish between paints. Give each toggle a full
    // keystroke, ending at the current hover position even if the pointer moves.
    function onToggle(this: HTMLDetailsElement) {
      sync();
      if (!window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches) return;
      this.querySelector(`.${styles.cap}`)?.animate?.(
        [
          { transform: "translateY(3px) scaleY(.94)", offset: 0 },
          { transform: "translateY(-4px)", offset: .6 }
        ],
        { duration: 250, easing: "cubic-bezier(.23, 1, .32, 1)" }
      );
    }

    sync();
    roles.forEach((role) => role.addEventListener("toggle", onToggle));
    return () => roles.forEach((role) => role.removeEventListener("toggle", onToggle));
  }, []);

  function toggleAll() {
    const roles = getRoles();
    const expand = roles.some((role) => !role.open);
    roles.forEach((role) => {
      role.open = expand;
    });
  }

  return (
    <button type="button" className={styles.expand} onClick={toggleAll} aria-controls="work-roles" data-collapse={allOpen}>
      {allOpen ? "Collapse all" : "Expand all"}
      <svg aria-hidden="true" width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m4 7 5-5 5 5" />
        <path d="m4 13 5 5 5-5" />
      </svg>
    </button>
  );
}
