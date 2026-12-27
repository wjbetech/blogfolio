import { services } from "@/lib/servicesData";
import Link from "next/link";
import ExchangeArrow from "@/components/Icons/ExchangeArrow";
import ProjectArrow from "../projects/ProjectArrow";
import ServiceIcon from "./ServiceIcon";
import ExperienceTimeline from "./ExperienceTimeline";
import { createLanguageServicesMetadata } from "@/lib/metadata";
import styles from "./Services.module.css";

export const metadata = createLanguageServicesMetadata();

export default function LanguageServicesPage() {
  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title} aria-label="Korean-English Language Services">
          <span>Korean <ExchangeArrow /> English</span>
          Language Services
        </h1>
        <p className="text-lg text-paragraph mb-4">
          I provide Korean-English translation and editing services based in Seoul. I translate and edit technical, academic and cultural materials for English-speaking audiences.
        </p>
        <p className="text-paragraph mb-8">
          My work includes university documentation, research presentations, public-sector publications and festival materials. See my{" "}
          <Link href="/work" className="text-link underline">professional experience in Seoul</Link> for more about my background.
        </p>
      </header>

      <div className="space-y-12">
        <section>
          <h2 className="text-2xl font-semibold font-serif text-headline">Translation and editing services</h2>
          <div className="mt-4">
            {services.map(service => (
              <div key={service.title} className={styles.row}>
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
        <p className="text-paragraph">
          Have a Korean-English translation or editing project? <Link href="/contact" className={styles.contact}>Get in touch <ProjectArrow /></Link>
        </p>
      </div>
    </div>
  );
}
