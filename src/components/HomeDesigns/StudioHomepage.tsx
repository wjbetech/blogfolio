import HeroLandscape from "./HeroLandscape";
import Image from "next/image";
import Link from "next/link";
import type { BlogCardData, ProjectCardData } from "@/lib/homeCards";
import styles from "./StudioHomepage.module.css";

function ProjectImage({ project, priority = false }: { project: ProjectCardData; priority?: boolean }) {
  return (
    <Image
      src={project.image || "/images/assets/placeholder.png"}
      alt=""
      fill
      priority={priority}
      sizes="(max-width: 767px) 44vw, 355px"
      className="object-cover"
    />
  );
}

export default function StudioHomepage({ posts, projects }: { posts: BlogCardData[]; projects: ProjectCardData[] }) {
  const featured = projects.find((project) => project.slug === "wordweb") ?? projects[0];
  const selectedProjects = [...(featured ? [featured] : []), ...projects.filter((project) => project.slug !== featured?.slug)].slice(0, 6);
  const projectSubtitles: Record<string, string> = {
    "wordweb": "Explore meanings",
    "orbit": "Personal productivity",
    "picme": "Picture-word game",
    "atomology": "Periodic table game",
    "wowcomps": "Classic WoW raid planning",
    "cabin-chat": "Self-hosted real-time chat",
  };

  return (
    <div className={styles.body}>
      <section className={styles.introduction} aria-labelledby="home-introduction">
        <HeroLandscape />
        <div className={styles.copy}>
          <h1 id="home-introduction">AI Engineer.<br/><span>Web Developer.</span></h1>
          <p>I build web applications and write about how they work. I also teach at Seoul University of Foreign Studies and offer <Link href="/language-services">Korean ↔ English language services</Link>.</p>
          <Link className={styles.contact} href="/contact">Get in touch <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <div className={styles.columns}>
        <section aria-labelledby="recent-writing">
          <div className={styles.sectionHeading}>
            <h2 id="recent-writing">Recent writing</h2>
            <Link href="/rss.xml">RSS <span aria-hidden="true">↗</span></Link>
          </div>
          <div>
            {posts.slice(0, 3).map((post) => <article key={post.slug} className={styles.post}>
              <p className={styles.postMeta}><time dateTime={post.publishedAt}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(post.publishedAt))}</time></p>
              <div>
                <h3><Link href={`/blog/${post.slug}`}>{post.title}<span aria-hidden="true">↗</span></Link></h3>
                <p className={styles.postBlurb}>{post.homeBlurb}</p>
              </div>
            </article>)}
            <div className={styles.morePosts}>
              <Link href="/blog">View more articles <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        </section>

        {selectedProjects.length > 0 && <section className={styles.featured} aria-labelledby="projects-heading">
          <div className={styles.sectionHeading}>
            <h2 id="projects-heading">Projects</h2>
            <Link href="/dev">View all <span aria-hidden="true">↗</span></Link>
          </div>
          <div>
            {selectedProjects.map((project, index) => <Link key={project.slug} href={`/dev/${project.slug}`} className={styles.projectCard} aria-label={`${project.title}: ${projectSubtitles[project.slug] ?? "Selected project"}`}>
              <div className={styles.projectTileImage}>
                <ProjectImage project={project} priority={index === 0} />
              </div>
              <div className={styles.imageCaption}>
                  <div>
                    <h3>{project.slug === "wordweb" ? "wordweb." : project.title}</h3>
                    <p>{projectSubtitles[project.slug] ?? "Selected project"}</p>
                  </div>
                  <span aria-hidden="true">↗</span>
                </div>
            </Link>)}
          </div>
        </section>}

      </div>

      <footer className={styles.footer}>
        <h2><Link href="/contact">Work with me <span aria-hidden="true">↗</span></Link></h2>
        <nav aria-label="Explore more">
          <div>
            <h3>Development</h3>
            <Link href="/work">Work experience</Link>
            <Link href="/dev">All projects</Link>
            <Link href="/blog">Writing archive</Link>
          </div>
          <div>
            <h3>Language services</h3>
            <Link href="/language-services">Korean ↔ English</Link>
            <Link href="/contact">Discuss a project</Link>
          </div>
        </nav>
        <div className={styles.signature}>
          <Link href="/">William East</Link>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </footer>
    </div>
  );
}
