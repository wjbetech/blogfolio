"use client";

import { useEffect, useState } from "react";
import BlogTocMobile from "./BlogTocMobile";

function readHeadings(article: Element) {
  return Array.from(article.querySelectorAll<HTMLElement>("h2[id], h3[id]"), (element) => ({
    element,
    id: element.id,
    text: element.textContent?.replace(/^#/, "").trim() ?? "",
    nested: element.tagName === "H3"
  })).filter((heading) => heading.id);
}

// Remount via key={post.slug} so a client navigation starts with a fresh article.
export default function BlogToc() {
  const [headings, setHeadings] = useState<ReturnType<typeof readHeadings>>([]);
  const [activeId, setActiveId] = useState("");
  const [desktop, setDesktop] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1360px)");
    const changeLayout = () => {
      setDesktop(media.matches);
      setExpanded(false);
    };
    let observer: MutationObserver | undefined;
    let frame: number;

    function init() {
      const article = document.querySelector(".article-body");
      if (!article) {
        frame = requestAnimationFrame(init);
        return;
      }

      changeLayout();
      const refresh = () => setHeadings(readHeadings(article));
      refresh();
      observer = new MutationObserver(refresh);
      observer.observe(article, { childList: true, subtree: true });
    }

    frame = requestAnimationFrame(init);
    media.addEventListener("change", changeLayout);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", changeLayout);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    // A closed disclosure has no visible highlight to update.
    if (headings.length < 2 || (!desktop && !expanded)) return;
    let frame: number | undefined;
    const updateActive = () => {
      frame = undefined;
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveId(headings[headings.length - 1].id);
        return;
      }

      const current = headings.findLast(({ element }) => element.getBoundingClientRect().top <= 120);
      const hash = window.location.hash.slice(1);
      const linked = hash && window.scrollY >= 200 ? headings.find(({ id }) => id === hash) : null;
      setActiveId((current ?? linked ?? headings[0]).id);
    };

    const scheduleUpdate = () => {
      frame ??= requestAnimationFrame(updateActive);
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [headings, desktop, expanded]);

  if (headings.length < 2) return null;

  const sections = (
    <ul className="space-y-1.5 min-[1360px]:border-l min-[1360px]:border-accent-100/15 min-[1360px]:pl-3">
      {headings.map(({ id, text, nested }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={activeId === id ? "location" : undefined}
            className={`block py-1 text-[13px] leading-snug text-paragraph transition-colors hover:text-headline aria-[current=location]:font-semibold aria-[current=location]:text-link min-[1360px]:py-0 ${nested ? "pl-4 min-[1360px]:pl-3" : ""}`}>
            {text}
          </a>
        </li>
      ))}
    </ul>
  );

  if (!desktop) {
    return <BlogTocMobile count={headings.length} onToggle={setExpanded}>{sections}</BlogTocMobile>;
  }

  return (
    <nav aria-label="Table of contents">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-paragraph">Sections</p>
      {sections}
    </nav>
  );
}
