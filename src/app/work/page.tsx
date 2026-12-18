import type { Metadata } from "next";
import Link from "next/link";
import { IconBrain, IconLanguage, IconSchool } from "@tabler/icons-react";
import { createWorkMetadata } from "@/lib/metadata";

export const metadata: Metadata = createWorkMetadata();

const experience = [
  {
    role: "AI Engineer",
    organization: "ASTUTR. Co.",
    location: "Seoul, South Korea",
    period: "2026 - Current",
    summary:
      "Building sites and systems for an international medical tourism company, spanning software, data, infrastructure, and applied AI. WordPress Multisite administrator with implementation of several new sites under my belt, serving hundreds of new international leads per month. Currently working on data pipelines and AI systems to improve lead conversion and customer experience.",
    href: "/dev/astutr"
  },
  {
    role: "University Associate",
    organization: "Seoul University of Foreign Studies",
    location: "Seoul, South Korea",
    period: "2025 - Current",
    summary:
      "Previously worked as an Adjunct Professor teaching Cross-Cultural Communication for Translators. Support university open days, admissions interviews, and university outreach, while providing translation and proofreading through the university’s ITC (Interpreting and Translation Center)."
  },
  {
    role: "Program Associate (South Korea)",
    organization: "Beyond Classrooms",
    location: "South Korea",
    period: "2025 - Current",
    summary:
      "Guide higher education student groups through experiential learning programs that connect classroom subjects with real-life case studies to develop the leaders of the future. In Jeju, I supported a conservation-focused program helping future leaders better understand the environment via interactions with Jeju University and the local haenyeo community. In Seoul and Gangwon-do, I guided a program exploring sports science and mathematics.",
    href: "https://www.beyondclassrooms.org/school-trips-to-south-korea-1"
  },
  {
    role: "Korean ↔ English Language Specialist",
    organization: "Independent",
    period: "2022 — Current",
    summary:
      "Translate, edit, and proofread professional, academic, and public-sector materials for organizations including POSTECH, the Ministry of Unification, APEC, and Seoul National University.",
    href: "/language-services"
  }
];

export default function WorkPage() {
  return (
    <main className="min-h-screen pb-16">
      <div className="mb-8">
        <h1 className="mb-3 text-[22px] font-semibold text-headline">Work</h1>
      </div>

      <section className="mb-12">
        <div>
          {experience.map((item) => (
            <article
              key={item.role}
              className="grid gap-2 border-t border-paragraph/15 py-6 sm:grid-cols-[minmax(150px,0.28fr)_1fr] sm:gap-8">
              <div className="pt-1 text-sm text-paragraph/70">
                <p className="pt-1 text-sm text-paragraph/70">{item.period}</p>
                <p className="pt-1 text-sm text-paragraph/70">{item.location}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-headline">{item.role}</h3>
                <p className="mt-0.5 font-medium text-link">{item.organization}</p>
                <p className="mt-3 max-w-2xl leading-7 text-paragraph">{item.summary}</p>
                {item.href && (
                  <Link
                    href={item.href}
                    className="mt-3 inline-block text-sm font-semibold text-link underline-offset-4 hover:underline">
                    {item.href === "/language-services" ? "Korean-English translation services" : `Learn more about ${item.organization}`} <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="focus-heading" className="mb-12 border-t border-paragraph/15 pt-7">
        <h2 id="focus-heading" className="mb-4 font-display text-2xl font-semibold text-headline">
          Area of Focus
        </h2>
        <ul className="divide-y divide-paragraph/10">
          <li className="flex items-center gap-4 py-4 text-paragraph">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-link/10 text-link">
              <IconBrain size={20} stroke={1.8} aria-hidden="true" />
            </span>
            <span>Fullstack software engineer, AI-first and future-forward</span>
          </li>
          <li className="flex items-center gap-4 py-4 text-paragraph">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-link/10 text-link">
              <IconSchool size={20} stroke={1.8} aria-hidden="true" />
            </span>
            <span>Higher education, experiential learning, and international and cultural relations</span>
          </li>
          <li className="flex items-center gap-4 py-4 text-paragraph">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-link/10 text-link">
              <IconLanguage size={20} stroke={1.8} aria-hidden="true" />
            </span>
            <span>Korean ↔ English translating, proofreading and editing</span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="get-in-touch-heading" className="border-t border-paragraph/15 pt-7">
        <h2 id="get-in-touch-heading" className="mb-3 font-display text-2xl font-semibold text-headline">
          Get in Touch
        </h2>
        <p className="max-w-2xl leading-7 text-paragraph">
          Have a project in mind or want to collaborate?{" "}
          <Link href="/contact" className="font-semibold text-link underline-offset-4 hover:underline">
            I&apos;d love to hear from you.
          </Link>
        </p>
      </section>
    </main>
  );
}
