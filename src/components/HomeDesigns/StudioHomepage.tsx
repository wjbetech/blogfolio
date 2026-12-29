import ChangelogList from "@/components/Changelog/ChangelogList";
import { getChangelogSlice } from "@/lib/changelog/entryParser";
import HeroLandscape from "./HeroLandscape";
import { projectSummaries } from "@/lib/projectSummaries";
import Image from "next/image";
import Link from "next/link";
import type { BlogCardData, ProjectCardData } from "@/lib/homeCards";
import styles from "./StudioHomepage.module.css";

function Arrow({ direction = "right" }: { direction?: "right" | "exchange" | "up" }) {
  return <span aria-hidden="true" className={`${styles.arrow} ${direction === "exchange" ? styles.arrowExchange : ""}`}>
    <svg viewBox={direction === "exchange" ? "0 0 46 26" : "0 0 36 26"} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {direction === "exchange" ? <><path d="M3 14 C13 14 26 16 26 7 C26 -1 12 5 19 13 C24 19 34 10 43 10" /><path d="M10 3 L3 14 L10 21 M36 3 L43 10 L36 17" /></> : direction === "up" ? <path d="M7 23 C22 24 11 12 18 13 C25 14 22 8 21 3 M15 8 L21 3 L26 8" /> : <path d="M2 22 C16 24 22 6 13 8 C5 10 13 27 32 3 M21 4 L32 3 L31 14" />}
    </svg>
  </span>;
}

function TitleWithArrow({ title }: { title: string }) {
  const words = title.trim().split(/\s+/);
  const last = words.pop();
  return <>{words.length > 0 && `${words.join(" ")} `}<span className={styles.titleEnd}>{last}<Arrow /></span></>;
}

const postDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
});

export default function StudioHomepage({ posts, projects }: { posts: BlogCardData[]; projects: ProjectCardData[] }) {
  const featured = projects.find((project) => project.slug === "wordweb") ?? projects[0];
  const selectedProjects = [...(featured ? [featured] : []), ...projects.filter((project) => project.slug !== featured?.slug)].slice(0, 6);
  const dinospotter = projects.find((project) => project.slug === "dinospotter");
  if (dinospotter && !selectedProjects.some((project) => project.slug === dinospotter.slug)) {
    selectedProjects.push(dinospotter);
  }

  const releases = getChangelogSlice(0, 25);

  return (
    <div className={styles.body}>
      <section className={styles.introduction} aria-labelledby="home-introduction">
        <HeroLandscape />
        <div className={styles.copy}>
          <h1 id="home-introduction">AI Engineer.<br/><span>Web Developer.</span></h1>
          <p>I’m William East, a web developer in Seoul, South Korea. I build web applications and write about how they work. I also teach at Seoul University of Foreign Studies and offer <Link href="/language-services">Korean-English translation and editing services</Link>.</p>
          <Link className={styles.contact} href="/contact">Get in touch <Arrow /></Link>
        </div>
      </section>

      <div className={styles.columns}>
        <section aria-labelledby="recent-writing">
          <div className={styles.sectionHeading}>
            <h2 id="recent-writing">Recent writing</h2>
            <a href="/rss.xml">RSS</a>
          </div>
          <div>
            {posts.slice(0, 3).map((post, index) => <article key={post.slug} className={styles.post}>
              {post.image && <div className={styles.postCover}>
                <Image
                  src={post.image}
                  alt=""
                  fill
                  sizes={index === 0 ? "(max-width: 767px) 90vw, (max-width: 1306px) 56vw, 730px"
                    : "(max-width: 580px) 90vw, (max-width: 767px) 32vw, (max-width: 1306px) 19vw, 244px"}
                  fetchPriority="low"
                  className="object-cover"
                />
              </div>}
              <div>
                <p className={styles.postMeta}>
                  <time dateTime={post.publishedAt}>{postDate.format(new Date(post.publishedAt))}</time>
                  {post.readingTime > 0 && <span>{post.readingTime} min read</span>}
                </p>
                <h3><Link href={`/writing/${post.slug}`}><TitleWithArrow title={post.title} /></Link></h3>
                <p className={styles.postBlurb}>{post.homeBlurb}</p>
              </div>
            </article>)}
            <div className={styles.morePosts}>
              <Link href="/writing">View more articles</Link>
            </div>
          </div>
        </section>

        {selectedProjects.length > 0 && <section aria-labelledby="projects-heading">
          <div className={styles.sectionHeading}>
            <h2 id="projects-heading">Projects</h2>
            <Link href="/projects">View all</Link>
          </div>
          <ul className={styles.projectList}>
            {selectedProjects.map(project => (
              <li key={project.slug}>
                <Link className={styles.projectLink} href={`/projects/${project.slug}`}>
                  {project.image && <div className={styles.projectImage}>
                    <Image
                      src={project.image}
                      alt=""
                      fill
                      sizes="(max-resolution: 1dppx) 600px, (max-width: 580px) 90vw, (max-width: 767px) 38vw, (max-width: 1306px) 24vw, 310px"
                      fetchPriority="low"
                      className={project.slug === "wordweb" ? "object-cover object-right" : "object-cover object-left"}
                    />
                  </div>}
                  <div>
                    <h3>{project.title} <Arrow /></h3>
                    <p>{projectSummaries[project.slug] || project.description}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>}

      </div>

      {releases.length > 0 && (
        <section id="changelog" aria-labelledby="changelog-heading" className={styles.changelog}>
          <div>
            <h2 id="changelog-heading">Changelog</h2>
            <a href="https://github.com/wjbetech/blogfolio/blob/master/changelog/entries.json">
              Full history on GitHub <Arrow />
            </a>
          </div>
          <ChangelogList entries={releases} />
        </section>
      )}

      <footer className={styles.footer}>
        <h2><Link href="/contact">Work with me <Arrow /></Link></h2>
        <nav aria-label="Explore more">
          <div>
            <h3>Development</h3>
            <Link href="/work">Work experience</Link>
            <Link href="/projects">All projects</Link>
            <Link href="/writing">Writing archive</Link>
          </div>
          <div>
            <h3>Language services</h3>
          <Link href="/language-services">Korean <Arrow direction="exchange" /> English</Link>
            <Link href="/contact">Discuss a project</Link>
          </div>
        </nav>
        <div className={styles.signature}>
          <Link href="/">William East</Link>
          <a href="#top">Back to top <Arrow direction="up" /></a>
        </div>
      </footer>
    </div>
  );
}
