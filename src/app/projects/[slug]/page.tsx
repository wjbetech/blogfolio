import { IconBrandGithub } from "@tabler/icons-react";
import ProjectArrow from "../ProjectArrow";
import { allProjects } from "contentlayer/generated";
import Link from "next/link";
import { notFound } from "next/navigation";
import TrackedLink from "@/components/Analytics/TrackedLink";
import NonceJsonLd from "@/components/NonceJsonLd";
import { getProjectsNewestFirst } from "@/lib/content";
import { formatShortDate } from "@/lib/date";
import { generateDevProjectMetadata } from "@/lib/metadata";
import { serializeJsonLd, siteOwner, toAbsoluteStructuredDataUrl } from "@/lib/metadataHelper";
import { getExistingProjectImages } from "@/lib/projectImages.server";
import { shouldShowLiveDemo } from "@/lib/projectLinks";
import styles from "../ProjectDetail.module.css";
import ProjectMark from "../ProjectMark";
import ScreenshotViewer from "./ScreenshotViewer";

type ProjectPageProps = { params: Promise<{ slug: string }> };
const projects = getProjectsNewestFirst(allProjects);

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

function lookup(slug: string) {
  const index = projects.findIndex(project => project.slug === slug);
  if (index < 0) notFound();
  return { project: projects[index], prev: projects[index - 1], next: projects[index + 1] };
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const { project } = lookup((await params).slug);
  return generateDevProjectMetadata(project);
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const { project, prev, next } = lookup(slug);
  const images = getExistingProjectImages(project.images);
  const demo = shouldShowLiveDemo(project.link, project.repo);

  const url = toAbsoluteStructuredDataUrl(`/projects/${slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#project`,
    creator: siteOwner,
    name: project.title,
    description: project.description,
    url,
    image: toAbsoluteStructuredDataUrl(images[0]),
    datePublished: project.publishedAt,
    dateModified: project.updatedAt || project.publishedAt,
    keywords: project.tech
  };

  return (
    <article key={slug} className={styles.detail}>
      <NonceJsonLd html={serializeJsonLd(jsonLd)} />
      <header>
        <div className={styles.top}>
          <Link href={`/projects#${slug}`}>
            <ProjectArrow direction="left" /> All projects
          </Link>
          {demo && (
            <TrackedLink
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              eventName="Project CTA Click"
              eventProps={{ kind: "demo", slug, surface: "dev_slug" }}
            >
              Live demo <ProjectArrow direction="up-right" />
            </TrackedLink>
          )}
          {project.repo && (
            <TrackedLink
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.repository}
              aria-label="GitHub"
              eventName="Project CTA Click"
              eventProps={{ kind: "github", slug, surface: "dev_slug" }}
            >
              <IconBrandGithub size={18} aria-hidden /> <span>GitHub</span>
            </TrackedLink>
          )}
          {!project.repo && !demo && <span>Private project</span>}
        </div>

        <h1 className={styles.title}>
          <span>{project.title}</span><ProjectMark slug={slug} />
        </h1>
        <p className={styles.intro}>{project.description}</p>
      </header>

      <ScreenshotViewer
        title={project.title}
        slug={slug}
        images={images.length ? images : ["/images/assets/placeholder.png"]}
      />

      {project.body?.html && (
        <section>
          <h2>About the project</h2>
          <div className={styles.story} dangerouslySetInnerHTML={{ __html: project.body.html }} />
        </section>
      )}

      <dl className={styles.facts}>
        {project.tech.length > 0 && (
          <div>
            <dt>Built with</dt>
            <dd>
              <ul aria-label="Technology stack">
                {project.tech.map(tech => <li key={tech}>{tech}</li>)}
              </ul>
            </dd>
          </div>
        )}
        <div>
          <dt>Published</dt>
          <dd><time dateTime={project.publishedAt}>{formatShortDate(project.publishedAt)}</time></dd>
        </div>
        {project.updatedAt && project.updatedAt !== project.publishedAt && (
          <div>
            <dt>Updated</dt>
            <dd><time dateTime={project.updatedAt}>{formatShortDate(project.updatedAt)}</time></dd>
          </div>
        )}
      </dl>

      {(prev || next) && (
        <nav aria-label="Project navigation" className={styles.pager}>
          {prev && (
            <Link href={`/projects/${prev.slug}`} rel="prev">
              <ProjectArrow direction="left" />
              <span>Previous<strong>{prev.title}</strong></span>
            </Link>
          )}
          {next && (
            <Link href={`/projects/${next.slug}`} rel="next">
              <span>Next<strong>{next.title}</strong></span>
              <ProjectArrow />
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
