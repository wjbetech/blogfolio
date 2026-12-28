"use client";

import { IconMaximize, IconX } from "@tabler/icons-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { useScreenshots } from "../useScreenshots";
import ProjectArrow from "../ProjectArrow";
import styles from "./Viewer.module.css";

type ViewerProps = { images: string[]; title: string; slug: string };

export default function ScreenshotViewer({ images, title, slug }: ViewerProps) {
  const { index, stacked, select, turn, onKeyDown, gestures, swipeRef, image } = useScreenshots(images, true);
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const position = `${index + 1} of ${images.length}`;

  function arrow(step: -1 | 1) {
    const previous = step === -1;
    return (
      <button type="button" className={styles.arrow} aria-label={previous ? "Previous screenshot" : "Next screenshot"} onClick={() => turn(step)}>
        <ProjectArrow direction={previous ? "left" : "right"} />
      </button>
    );
  }

  return (
    <section className={styles.viewer} aria-label={`${title} screenshots`} onKeyDown={onKeyDown}>
      <a
        className={styles.stage}
        data-project={slug}
        href={images[index]}
        aria-label={`View ${title} screenshot ${position} full size`}
        {...gestures}
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setExpanded(true);
          dialog.current?.showModal();
        }}
      >
        {image}
        <span className={styles.zoom}><IconMaximize size={18} aria-hidden /></span>
      </a>

      {stacked && (
        <div className={styles.reel}>
          {arrow(-1)}
          <div className={styles.frames}>
            {images.map((src, i) => (
              <button
                type="button"
                aria-label={`Show screenshot ${i + 1}`}
                key={src}
                aria-current={index === i ? "true" : undefined}
                onClick={() => select(i)}
              >
                <span><Image src={src} alt="" fill sizes="80px" draggable={false} /></span>
              </button>
            ))}
          </div>
          {arrow(1)}
          <span className="sr-only" aria-live="polite">Screenshot {position}</span>
        </div>
      )}

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={`${title} image preview`}
        onClose={() => setExpanded(false)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <button type="button" className={styles.close} aria-label="Close image preview" onClick={() => dialog.current?.close()}>
          <IconX size={26} aria-hidden />
        </button>
        {expanded && (
          <>
            <button
              type="button"
              className={styles.full}
              ref={swipeRef}
              aria-label={`Zoom out of ${title} screenshot ${position}`}
              {...gestures}
              onClick={() => dialog.current?.close()}
            >
              <Image
                key={images[index]}
                src={images[index]}
                alt={`${title} screenshot ${position}`}
                fill
                loading="eager"
                unoptimized
                draggable={false}
              />
            </button>
            {stacked && (
              <div className={styles.pager}>
                {arrow(-1)}
                <span aria-live="polite">{position}</span>
                {arrow(1)}
              </div>
            )}
          </>
        )}
      </dialog>
    </section>
  );
}
