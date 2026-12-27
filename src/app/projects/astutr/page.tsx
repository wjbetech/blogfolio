import type { Metadata } from "next";
import Link from "next/link";
import ProjectArrow from "../ProjectArrow";
import ProjectMark from "../ProjectMark";
import styles from "../ProjectDetail.module.css";
import { SITE_URL } from "@/lib/metadata";

const description =
  "My work as an AI Engineer at ASTUTR: clinic websites, internal tooling, clinical and patient data, infrastructure, and applied AI.";

export const metadata: Metadata = {
  title: "Engineering at ASTUTR | William East",
  description,
  alternates: { canonical: `${SITE_URL}/projects/astutr` },
  openGraph: { title: "Engineering at ASTUTR", description, url: `${SITE_URL}/projects/astutr`, type: "website" }
};

const areas = [
  {
    title: "Web platforms & internal tools",
    detail:
      "Design, build, and maintain the company’s WordPress Multisite network of websites for clinics across Seoul. The work spans turning designs into production experiences and maintaining the sites as clinic and business needs change.",
    supporting:
      "Alongside the public websites, I build and maintain internal tooling that supports the patient services team and its day-to-day work."
  },
  {
    title: "Clinical & patient data",
    detail:
      "Architect and develop a data platform using clinical and patient data. This work extends my role beyond the public-facing websites into the systems that support the company’s internal operations."
  },
  {
    title: "Infrastructure & delivery",
    detail:
      "Manage hosting and server diagnostics across DigitalOcean and Cloudflare, maintain company GitHub operations, and improve delivery workflows.",
    supporting:
      "Support the patient management team by maintaining CRM processes and investigating technical issues across company services."
  },
  {
    title: "Applied AI",
    detail:
      "Research practical AI applications and bring useful experiments into day-to-day work. Identify opportunities to simplify internal processes and integrate AI capabilities into internal tools and team workflows."
  }
];

export default function AstutrPage() {
  return (
    <article className={`${styles.detail} ${styles.overview}`}>
      <header>
        <div className={styles.top}>
          <Link href="/work" aria-label="← Back to Work"><ProjectArrow direction="left" /> Back to Work</Link>
          <span>AI Engineer · Gangnam, Seoul</span>
        </div>
        <h1 className={styles.title}>Engineering at ASTUTR.<ProjectMark slug="astutr" /></h1>
        <p className={styles.intro}>
          ASTUTR is an international medical tourism company. I engineer customer-facing platforms and build internal
          systems, working across software, data, infrastructure, and applied AI.
        </p>
      </header>
      {areas.map((area) => (
        <section key={area.title}>
          <h2>{area.title}</h2>
          <div className={styles.story}>
            <p>{area.detail}</p>
            {area.supporting && <p>{area.supporting}</p>}
          </div>
        </section>
      ))}
    </article>
  );
}
