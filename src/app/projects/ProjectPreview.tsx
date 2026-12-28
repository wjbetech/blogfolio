"use client";

import ProjectArrow from "./ProjectArrow";
import { useContext } from "react";
import { useScreenshots } from "./useScreenshots";
import TrackedLink from "@/components/Analytics/TrackedLink";
import { GalleryView } from "./ProjectGallery";
import styles from "./Projects.module.css";

type PreviewProps = {
  slug: string;
  title: string;
  images: string[];
  eager: boolean;
};

export default function ProjectPreview({ slug, title, images, eager }: PreviewProps) {
  const gallery = useContext(GalleryView);
  const { index, stacked, turn, onKeyDown, gestures, image } = useScreenshots(images, eager, gallery);

  return (
    <>
      <TrackedLink
        href={`/projects/${slug}`}
        aria-label={`Explore ${title}`}
        className={styles.preview}
        eventName="Project Card Click"
        eventProps={{ slug, surface: "dev_image" }}
        onKeyDown={onKeyDown}
        {...gestures}
      >
        {image}
      </TrackedLink>
      {stacked && (
        <div role="group" aria-label={`${title} screenshots`} className={styles.controls} onKeyDown={onKeyDown}>
          <button type="button" aria-label="Previous screenshot" onClick={() => turn(-1)}>
            <ProjectArrow direction="left" />
          </button>
          <span aria-live="polite" aria-atomic="true">
            {index + 1} <span aria-hidden="true">/</span> <span className="sr-only">of </span>{images.length}
          </span>
          <button type="button" aria-label="Next screenshot" onClick={() => turn(1)}>
            <ProjectArrow />
          </button>
        </div>
      )}
    </>
  );
}
