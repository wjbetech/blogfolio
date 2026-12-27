import { IconBrandGithub } from "@tabler/icons-react";
import ProjectArrow from "./ProjectArrow";
import { allProjects } from "contentlayer/generated";
import TrackedLink from "@/components/Analytics/TrackedLink";
import NonceJsonLd from "@/components/NonceJsonLd";
import { getProjectsNewestFirst } from "@/lib/content";
import { createProjectsMetadata } from "@/lib/metadata";
import { createProjectsCollectionJsonLd, serializeJsonLd } from "@/lib/metadataHelper";
import { getExistingProjectImages } from "@/lib/projectImages.server";
import { shouldShowLiveDemo } from "@/lib/projectLinks";
import ProjectGallery from "./ProjectGallery";
import ProjectPreview from "./ProjectPreview";
import styles from "./Projects.module.css";

const projectSummaries: Record<string, string> = {
  orbit: "Plan projects, manage tasks, and keep notes in one personal workspace.",
  wordweb: "Explore word meanings and connections through an interactive graph.",
  picme: "Guess words from pictures in hangman and multiple-choice games.",
  "pic-me": "Guess words from pictures in hangman and multiple-choice games.",
  atomology: "Guess periodic elements in a Wordle-inspired browser game.",
  wowcomps: "Plan raid compositions across Classic World of Warcraft expansions.",
  "cabin-chat": "Self-hosted chat for friends, with reactions and photo sharing.",
  dinospotter: "Explore fossil finds by country and geological era on an interactive map."
};

export const metadata = createProjectsMetadata();

export default function ProjectsPage() {
  const projects = getProjectsNewestFirst(allProjects);
  const collection = createProjectsCollectionJsonLd({
    pagePath: "/projects",
    pageTitle: String(metadata.title),
    pageDescription: metadata.description ?? "",
    projects
  });

  return (
    <>
      <NonceJsonLd html={serializeJsonLd(collection)} />
      <ProjectGallery>
        {projects.map((project, index) => (
          <article key={project.id} id={project.slug} className={styles.project}>
            <ProjectPreview
              title={project.title}
              slug={project.slug}
              images={getExistingProjectImages(project.images)}
              eager={index === 0}
            />
            <h2 className={styles.title}>
              <TrackedLink
                href={`/projects/${project.slug}`}
                eventName="Project Card Click"
                eventProps={{ slug: project.slug, surface: "dev_title" }}
              >
                {project.title}
                <ProjectArrow />
              </TrackedLink>
            </h2>
            <p className={styles.description}>{projectSummaries[project.slug] || project.description}</p>
            <div className={styles.footer}>
              {shouldShowLiveDemo(project.link, project.repo) && (
                <TrackedLink
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="Project CTA Click"
                  eventProps={{ kind: "demo", slug: project.slug, surface: "dev_secondary" }}
                >
                  Live demo <ProjectArrow direction="up-right" />
                </TrackedLink>
              )}
              {project.repo && (
                <TrackedLink
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${project.title} on GitHub`}
                  eventName="Project CTA Click"
                  eventProps={{ kind: "github", slug: project.slug, surface: "dev_primary" }}
                >
                  <IconBrandGithub size={18} aria-hidden="true" /> GitHub
                </TrackedLink>
              )}
              <span className={styles.tech}>{project.tech.slice(0, 3).join("  ·  ")}</span>
            </div>
          </article>
        ))}
      </ProjectGallery>
    </>
  );
}
