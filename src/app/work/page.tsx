import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Work | BlogFolio",
  description:
    "A brief overview of William East's experience in AI engineering, teaching, and Korean-English language services."
};

const experience = [
  {
    role: "AI Engineer",
    organization: "ASTUTR. Co.",
    location: "Gangnam, Seoul",
    period: "Current",
    summary:
      "AI-first WordPress Multisite administration, management, and website design while building internal systems for an international medical tourism company, spanning software, data, infrastructure, and applied AI.",
    href: "/dev/astutr"
  },
  {
    role: "University Associate",
    organization: "Seoul University of Foreign Studies",
    location: "Seoul, South Korea",
    period: "Current",
    summary:
      "Previously worked as an Adjunct Professor teaching Cross-Cultural Communication for Translators. Support university open days and admissions interviews, and provide translation and proofreading through the university’s internal translation and interpreting center."
  },
  {
    role: "Program Associate (South Korea)",
    organization: "Beyond Classrooms",
    location: "South Korea",
    period: "Contract",
    summary:
      "Guide student groups through experiential learning programs that connect classroom subjects with the environment and local communities. In Jeju, I supported a conservation-focused program helping future leaders better understand the environment. In Seoul and Gangwon-do, I guided a program exploring sports science and mathematics.",
    href: "https://www.beyondclassrooms.org/school-trips-to-south-korea-1"
  },
  {
    role: "Korean ↔ English Language Specialist",
    organization: "Independent",
    location: "Seoul, South Korea",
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
              <p className="pt-1 text-sm text-paragraph/70">
                {item.period}
                <span className="mx-2">·</span>
                {item.location}
              </p>
              <div>
                <h3 className="text-lg font-semibold text-headline">{item.role}</h3>
                <p className="mt-0.5 font-medium text-link">{item.organization}</p>
                <p className="mt-3 max-w-2xl leading-7 text-paragraph">{item.summary}</p>
                {item.href && (
                  <Link
                    href={item.href}
                    className="mt-3 inline-block text-sm font-semibold text-link underline-offset-4 hover:underline">
                    Learn more <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="focus-heading" className="mb-12 border-t border-paragraph/15 pt-7">
        <h2 id="focus-heading" className="mb-4 font-display text-2xl font-semibold text-headline">
          Areas of focus
        </h2>
        <ul className="grid gap-3 text-paragraph sm:grid-cols-2">
          <li>Full-stack software and product engineering</li>
          <li>Applied AI and internal workflow tools</li>
          <li>Korean ↔ English translation and localization</li>
          <li>Editing, proofreading, and university teaching</li>
        </ul>
      </section>

      <section aria-labelledby="selected-work-heading" className="border-t border-paragraph/15 pt-7">
        <h2 id="selected-work-heading" className="mb-3 font-display text-2xl font-semibold text-headline">
          Selected work
        </h2>
        <p className="max-w-2xl leading-7 text-paragraph">
          Explore a selection of software projects and case studies on the{" "}
          <Link href="/dev" className="font-semibold text-link underline-offset-4 hover:underline">
            projects page
          </Link>
          , or see more detail about my{" "}
          <Link href="/language-services" className="font-semibold text-link underline-offset-4 hover:underline">
            language services
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
