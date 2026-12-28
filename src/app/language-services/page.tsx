import { services } from "@/lib/servicesData";
import Link from "next/link";
import ExchangeArrow from "@/components/Icons/ExchangeArrow";
import ProjectArrow from "../projects/ProjectArrow";
import ServiceIcon from "./ServiceIcon";
import ExperienceTimeline from "./ExperienceTimeline";
import { createLanguageServicesMetadata } from "@/lib/metadata";
import NonceJsonLd from "@/components/NonceJsonLd";
import { createLanguageServicesJsonLd, serializeJsonLd } from "@/lib/metadataHelper";
import styles from "./Services.module.css";

export const metadata = createLanguageServicesMetadata();

export default function LanguageServicesPage() {
  return (
    <div className={styles.page}>
      <NonceJsonLd html={serializeJsonLd(createLanguageServicesJsonLd())} />
      <header>
        <h1 className={styles.title} aria-label="Korean-English Language Services">
          <span>Korean <ExchangeArrow /> English</span>
          Language Services
        </h1>
        <p className="text-lg text-paragraph mb-4">
          I’m William East, a Korean-to-English translator and editor based in Seoul. I help universities, public agencies and businesses explain their work to English-speaking readers.
        </p>
        <p className="text-paragraph mb-8">
          I’ve translated university materials for POSTECH and edited the English brochure for Korea National Pension Service Investment Management’s 2025 annual report. See my{" "}
          <Link href="/work" className="text-link underline">professional experience in Seoul</Link> for more about my background.
        </p>
      </header>

      <div className="space-y-12">
        <section>
          <h2 className="text-2xl font-semibold font-serif text-headline">Translation and editing services</h2>
          <div className="mt-4">
            {services.map(service => (
              <div key={service.id} id={service.id} className={`${styles.row} scroll-mt-20`}>
                <div className={styles.label}>
                  <ServiceIcon icon={service.icon} />
                  <div>
                    <h3>{service.title}</h3>
                    <span lang="ko">{service.korean}</span>
                  </div>
                </div>
                <p>{service.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Selected language services experience">
          <div className="mb-4">
            <h2 className="text-2xl font-semibold font-serif text-headline">Selected language services experience</h2>
            <p className="text-paragraph mt-1">Some projects and clients are confidential.</p>
          </div>
          <ExperienceTimeline />
        </section>
        <p className="text-paragraph">
          For an example of how I approach language and clarity, read{" "}
          <Link href="/writing/verbosity-translating-coding" className="text-link underline">what teaching and translating taught me about readable code</Link>.
        </p>
        <section aria-labelledby="enquiries" className={styles.questions}>
          <h2 id="enquiries" className="text-2xl font-semibold font-serif text-headline">Planning a language project</h2>
          <h3>Do I need translation, editing or proofreading?</h3>
          <p>
            If you have a Korean original and need an English version, ask for translation. If you already have an English draft,
            editing can help with structure, tone and terminology. Proofreading is the final pass for errors and inconsistencies
            once the wording is settled.
          </p>
          <h3>Can you work with slides and subtitles?</h3>
          <p>
            Yes. I translated proposal slides for K-EXPO France and reviewed subtitles for the Ministry of Unification.
            For slides, tell me whether the audience will read them independently or hear a speaker. For subtitles, let me
            know whether the timing is already fixed.
          </p>
          <h3>How do you approach university materials?</h3>
          <p>
            I start with what the reader needs to do. On a course page, an international applicant needs to find entry
            requirements and deadlines quickly. In a brochure, a department name or acronym may need a short explanation.
            At POSTECH my work has covered both programme information for students and promotional materials.
          </p>
          <h3>What should I include in a translation enquiry?</h3>
          <p>
            Tell me the format, the intended audience, the approximate word count or video length and your deadline.
            A short description is enough for a first message. Please leave out confidential material.
          </p>
          <Link href="/contact" className={styles.contact}>Get in touch <ProjectArrow /></Link>
        </section>
      </div>
    </div>
  );
}
