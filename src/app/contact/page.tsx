import { IconBrandGithub, IconBrandLinkedin, IconMail } from "@tabler/icons-react";
import ContactForm from "./ContactForm";
import TrackedLink from "@/components/Analytics/TrackedLink";
import { createContactMetadata } from "@/lib/metadata";

export const metadata = createContactMetadata();

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl text-paragraph">
      <h1 className="mb-3 text-[22px] font-semibold text-headline">Get in touch</h1>
      <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-pretty">
        Have a web project in mind or need help with Korean or English? I’d love to hear from you.
      </p>

      <div className="my-4 sm:my-7">
        {process.env.DEPLOYMENT_ENV === "staging" ? (
          <p className="rounded-lg bg-bg-200 border border-accent-100/20 p-6">
            The contact form is disabled on this staging preview.
          </p>
        ) : (
          <ContactForm />
        )}
      </div>

      <nav aria-label="Other ways to get in touch" className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-paragraph/20 pt-2 text-[13px] sm:gap-x-6 sm:pt-4 sm:text-sm max-sm:[&_svg]:hidden font-medium text-link [&_a]:inline-flex [&_a]:min-h-9 [&_a]:items-center [&_a]:gap-2 [&_a]:underline-offset-4 [&_a:hover]:underline">
        <TrackedLink href="mailto:wjbetech@gmail.com" eventName="Contact Click" eventProps={{ surface: "contact_email", target: "mailto" }}>
          <IconMail size={18} aria-hidden /> wjbetech@gmail.com
        </TrackedLink>
        <TrackedLink href="https://github.com/wjbetech" target="_blank" rel="noopener noreferrer" eventName="Contact Click" eventProps={{ surface: "contact_github", target: "github" }}>
          <IconBrandGithub size={18} aria-hidden /> GitHub
        </TrackedLink>
        <TrackedLink href="https://linkedin.com/in/wjbetech" target="_blank" rel="noopener noreferrer" eventName="Contact Click" eventProps={{ surface: "contact_linkedin", target: "linkedin" }}>
          <IconBrandLinkedin size={18} aria-hidden /> LinkedIn
        </TrackedLink>
      </nav>
    </div>
  );
}
