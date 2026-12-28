import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowUpRight, IconBrain, IconLanguage, IconSchool } from "@tabler/icons-react";
import { createWorkMetadata, SITE_URL } from "@/lib/metadata";
import { createPersonJsonLd, serializeJsonLd } from "@/lib/metadataHelper";
import NonceJsonLd from "@/components/NonceJsonLd";

import ExpandRoles from "./ExpandRoles";
import RoleKey, { type Legend } from "./RoleKey";
import styles from "./Work.module.css";

export const metadata: Metadata = createWorkMetadata();

const experience = [
  {
    key: "terminal",
    role: "AI Engineer",
    organization: "ASTUTR. Co.",
    location: "Seoul, South Korea",
    since: "2026",
    summary:
      "I build and maintain a network of clinic websites in WordPress Multisite for an international medical tourism company. The sites receive hundreds of enquiries from overseas each month. I also build internal tools for the patient services team and work on data pipelines and AI systems to help the team follow up on enquiries.",
    link: { href: "/projects/astutr", label: "Engineering at ASTUTR" }
  },
  {
    key: "book",
    role: "University Associate",
    organization: "Seoul University of Foreign Studies",
    location: "Seoul, South Korea",
    since: "2025",
    summary:
      "Previously worked as an Adjunct Professor teaching Cross-Cultural Communication for Translators. Support university open days, admissions interviews, and university outreach, while providing translation and proofreading through the university’s ITC (Interpreting and Translation Center)."
  },
  {
    key: "peaks",
    role: "Program Associate",
    organization: "Beyond Classrooms",
    location: "South Korea",
    since: "2025",
    summary:
      "Guide higher education student groups through experiential learning programs that connect classroom subjects with real-life case studies to develop the leaders of the future. In Jeju, I supported a conservation-focused program helping future leaders better understand the environment via interactions with Jeju University and the local haenyeo community. In Seoul and Gangwon-do, I guided a program exploring sports science and mathematics.",
    link: { href: "https://www.beyondclassrooms.org/school-trips-to-south-korea-1", label: "Explore the Korea programs" }
  },
  {
    key: "language",
    role: "Korean ↔ English Language Specialist",
    organization: "Independent",
    since: "2022",
    summary:
      "Translate, edit, and proofread professional, academic, and public-sector materials for organizations including POSTECH, the Ministry of Unification, APEC, and Seoul National University.",
    link: { href: "/language-services", label: "Korean-English translation services" }
  }
] satisfies {
  key: Legend;
  role: string;
  organization: string;
  location?: string;
  since: string;
  summary: string;
  link?: { href: string; label: string };
}[];

export default function WorkPage() {
  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/work`,
    name: metadata.title,
    mainEntity: createPersonJsonLd()
  };
  return (
    <div className={styles.work}>
      <NonceJsonLd html={serializeJsonLd(profile)} />
      <header className={styles.header}>
        <h1 aria-label="Work">
          {"Work".split("").map((letter) => <span key={letter}>{letter}</span>)}
        </h1>
        <ExpandRoles />
      </header>

      <section id="work-roles" aria-label="Professional experience" className={styles.roleList}>
        {experience.map((item, index) => (
          <details key={item.key} className={styles.entry} open={index === 0}>
            <summary className={styles.summary}>
              <RoleKey legend={item.key} />
              <span>
                <span className={styles.role}>{item.role}</span>
                <span className={styles.org}>{item.organization}</span>
              </span>
              <span className={styles.when}>
                <time dateTime={item.since}>{item.since}</time> – Present
                {item.location && <span className={styles.place}>{item.location}</span>}
              </span>
              <span aria-hidden="true" className={styles.toggle} />
            </summary>
            <div className={styles.description}>
              <p>{item.summary}</p>
              {item.link && (
                <Link href={item.link.href} className={styles.link}>
                  {item.link.label} <IconArrowUpRight size={18} aria-hidden />
                </Link>
              )}
            </div>
          </details>
        ))}
      </section>

      <section aria-labelledby="focus-heading" className={styles.focus}>
        <h2 id="focus-heading">Areas of focus</h2>
        <ul>
          <li><IconBrain size={21} aria-hidden /><span>Full-stack engineering and applied AI. Explore how I built{" "}
            <Link className="text-link underline underline-offset-4" href="/projects/dinospotter">a searchable fossil atlas</Link>{" "}
            and <Link className="text-link underline underline-offset-4" href="/projects/wordweb">an interactive word map</Link>.
          </span></li>
          <li><IconSchool size={21} aria-hidden /> Higher education, experiential learning, and international and cultural relations</li>
          <li>
            <IconLanguage size={21} aria-hidden />
            <span>
              <span className="whitespace-nowrap">
                Korean{" "}
                <svg
                  className="inline-block align-middle"
                  width="1.8em" height=".9em" viewBox="0 0 48 24"
                  fill="none" stroke="currentColor" strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round"
                  role="img" aria-label="to and from"
                >
                  <path d="M3 15C11 23 28 16 27 8C26 1 17 5 20 12S36 21 45 9" />
                  <path d="M9 11Q5 12 2 14.5L5 21M38 8L46 7Q46 11 44 15" />
                  <path fill="var(--accent-200)" stroke="none" d="M12 1Q12.5 5 16 5.5Q12.5 6 12 10Q11.5 6 8 5.5Q11.5 5 12 1Z" />
                </svg>{" "}
                English
              </span>{" "}
              translation, proofreading, and editing
            </span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="get-in-touch-heading" className={styles.contact}>
        <p>Planning a web project? Tell me who will use it, what they need to do and what’s getting in their way. If you already have a site, a public link helps.</p>
        <h2 id="get-in-touch-heading">
          <Link href="/contact">Get in touch <RoleKey legend="enter" /></Link>
        </h2>
      </section>
    </div>
  );
}
