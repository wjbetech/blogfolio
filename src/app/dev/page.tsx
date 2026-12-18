import NonceJsonLd from "@/components/NonceJsonLd";
import { IconBrandGithub } from "@tabler/icons-react";
import { createProjectsCollectionJsonLd, serializeJsonLd } from "@/lib/metadataHelper";
import { createDevMetadata } from "@/lib/metadata";
import { getExistingProjectImages } from "@/lib/projectImages.server";

import TrackedLink from "@/components/Analytics/TrackedLink";
import { allProjects } from "contentlayer/generated";
import Image from "next/image";
import styles from "./ProjectList.module.css";
import { shouldShowLiveDemo } from "@/lib/projectLinks";
import { getPublishedProjects } from "@/lib/content";

const projectSummaries: Record<string, string> = {
  orbit: "Plan projects, manage tasks, and keep notes in one personal workspace.",
  wordweb: "Explore word meanings and connections through an interactive graph.",
  picme: "Guess words from pictures in hangman and multiple-choice games.",
  "pic-me": "Guess words from pictures in hangman and multiple-choice games.",
  atomology: "Guess periodic elements in a Wordle-inspired browser game.",
  wowcomps: "Plan raid compositions across Classic World of Warcraft expansions.",
  "cabin-chat": "Self-hosted chat for friends, with reactions and photo sharing.",
  dinospotter: "Explore fossil records by country and geological era on an interactive map."
};

export const metadata = createDevMetadata();

export default function DevPage() {
  const publishedProjects = getPublishedProjects(allProjects);

  const devProjectsJsonLd = createProjectsCollectionJsonLd({
    pagePath: "/dev",
    pageTitle: "Dev Portfolio | BlogFolio",
    pageDescription: "My projects - apps and software I built for friends, coworkers, or myself.",
    projects: publishedProjects
  });

  return (
    <div>
      {/* JSON-LD (application/ld+json) is data, not executable script — no CSP nonce needed. */}
      <NonceJsonLd html={serializeJsonLd(devProjectsJsonLd)} />

      <h1 className="mb-8 text-[22px] font-semibold text-headline">Projects</h1>
      <section aria-label="Selected projects" className={styles.projects}>
        {publishedProjects.map((project) => {
          const image = getExistingProjectImages(project.images)[0] || "/images/assets/placeholder.png";
          return (
            <article key={project.id} id={project.slug} className={styles.project}>
              <TrackedLink href={`/dev/${project.slug}`} className={styles.thumbnail} aria-label={`Explore ${project.title}`} eventName="Project Card Click" eventProps={{ slug: project.slug, surface: "dev_image" }}>
                <Image src={image} alt="" fill sizes="(max-width: 600px) 90vw, 242px" className={styles.image} />
              </TrackedLink>
              <div>
                <h2 className={styles.title}>
                  <TrackedLink href={`/dev/${project.slug}`} eventName="Project Card Click" eventProps={{ slug: project.slug, surface: "dev_title" }}>{project.title}</TrackedLink>
                </h2>
                <p className={styles.description}>{projectSummaries[project.slug] || project.description}</p>
                <div className={styles.links}>
                  {project.slug !== "cabin-chat" && <TrackedLink href={`/dev/${project.slug}`} className={styles.primaryButton} eventName="Project CTA Click" eventProps={{ kind: "case_study", slug: project.slug, surface: "dev_primary" }}>View Project</TrackedLink>}
                  {shouldShowLiveDemo(project.link, project.repo) && <TrackedLink href={project.link} target="_blank" rel="noopener noreferrer" eventName="Project CTA Click" eventProps={{ kind: "demo", slug: project.slug, surface: "dev_secondary" }}>Live Demo</TrackedLink>}
                  {project.repo && <TrackedLink href={project.repo} className={styles.githubButton} aria-label={`View ${project.title} on GitHub`} title="GitHub" target="_blank" rel="noopener noreferrer" eventName="Project CTA Click" eventProps={{ kind: "github", slug: project.slug, surface: "dev_primary" }}><IconBrandGithub size={18} aria-hidden="true" /></TrackedLink>}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
