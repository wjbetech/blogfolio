import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowUpRight, IconBrain, IconLanguage, IconSchool } from "@tabler/icons-react";
import { createWorkMetadata } from "@/lib/metadata";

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
      "Building sites and systems for an international medical tourism company, spanning software, data, infrastructure, and applied AI. WordPress Multisite administrator with implementation of several new sites under my belt, serving hundreds of new international leads per month. Currently working on data pipelines and AI systems to improve lead conversion and customer experience.",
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
  return (
    <div className={styles.work}>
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
          <li><IconBrain size={21} aria-hidden /> Full-stack engineering and applied AI</li>
          <li><IconSchool size={21} aria-hidden /> Higher education, experiential learning, and international and cultural relations</li>
          <li><IconLanguage size={21} aria-hidden /> Korean ↔ English translation, proofreading, and editing</li>
        </ul>
      </section>

      <section aria-labelledby="get-in-touch-heading" className={styles.contact}>
        <p>Have a project in mind or want to collaborate?</p>
        <h2 id="get-in-touch-heading">
          <Link href="/contact">Get in touch <RoleKey legend="enter" /></Link>
        </h2>
      </section>
    </div>
  );
}
