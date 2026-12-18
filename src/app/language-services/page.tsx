import { services } from "@/lib/servicesData";
import Link from "next/link";
import ExperienceTimeline from "./ExperienceTimeline";
import { experienceItems } from "@/lib/experiencesData";
import { createLanguageServicesMetadata } from "@/lib/metadata";
import styles from "./Services.module.css";

export const metadata = createLanguageServicesMetadata();

export default function LanguageServicesPage() {
  const experienceGroups = [
    {
      year: "2026",
      items: experienceItems.filter((item) => item.yearLabel.startsWith("2026"))
    },
    {
      year: "2025",
      items: experienceItems.filter((item) => item.yearLabel.startsWith("2025"))
    },
    {
      year: "2022",
      items: experienceItems.filter((item) => item.yearLabel.startsWith("2022"))
    }
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto mb-12">
        <h1 className="mb-3 text-[22px] font-semibold text-headline">Korean-English Language Services</h1>
        <p className="text-lg text-paragraph mb-8">
          I provide Korean-English translation and editing services based in Seoul. I translate and edit technical, academic and cultural materials for English-speaking audiences.
        </p>
        <p className="text-paragraph mb-8">
          My work includes university documentation, research presentations, public-sector publications and festival materials. See my{" "}
          <Link href="/work" className="text-link underline">professional experience in Seoul</Link> for more about my background.
        </p>

        <div className="space-y-12">
          {/* description of available services */}
          <section className="my-8">
            <h2 className="text-2xl font-semibold font-serif text-headline">Translation and editing services</h2>

            <div className={`mt-4 ${styles.services}`}>
              {services.map((service, i) => (
                <div
                  key={service.title}
                  className={`group relative border-t border-paragraph/15 hover:border-accent-300/60 py-7 md:py-9 transition-colors duration-500 animate-in fade-in slide-in-from-bottom-4 animation-duration-[700ms] fill-mode-backwards ${styles.row}`}
                  style={{ animationDelay: `${150 + i * 150}ms` }}>
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="hidden md:flex w-12 h-12 shrink-0 items-center justify-center rounded-full border border-paragraph/25 text-headline transition-all duration-500 group-hover:rotate-360 group-hover:border-accent-300 group-hover:text-accent-300">
                      <service.icon className="w-5 h-5" stroke={1.5} />
                    </span>
                    <h3 className="font-serif text-[clamp(1.125rem,2.2vw,1.875rem)] font-semibold tracking-tight text-headline transition-colors duration-300 group-hover:text-accent-300">
                      {service.title}
                    </h3>
                  </div>

                  <p className="text-paragraph leading-relaxed">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* experience */}
          <section className="mt-8 pt-4">
            <div className="mb-4">
              <h2 className="text-2xl font-semibold font-serif text-headline">Selected language services experience</h2>
              <p className="text-paragraph/70">(Not exhaustive; some projects and clients are confidential)</p>
            </div>
            <ExperienceTimeline groups={experienceGroups} />
          </section>
          <p className="text-paragraph">
            For an example of how I approach language and clarity, read{" "}
            <Link href="/blog/verbosity-translating-coding" className="text-link underline">what teaching and translating taught me about readable code</Link>.
          </p>
          <p className="text-paragraph">
            Have a Korean-English translation or editing project? <Link href="/contact" className="text-link underline">Get in touch</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
