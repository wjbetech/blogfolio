import type { Metadata } from "next";
import type { Post, Project } from "contentlayer/generated";
import { writingPagePath } from "@/lib/blogPagination";

export const SITE_NAME = "William East";
const SITE_DESCRIPTION = "William East is a web developer and Korean-English translator in Seoul, South Korea. Explore his software projects, experience and language services.";
const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wjbeast.com";
export const SITE_URL = rawSiteUrl.replace(/\/$/, "");
const DEFAULT_TWITTER_HANDLE = "@wjbetech";
type SocialCard = "home" | "work" | "projects" | "writing" | "language-services" | "contact" | "astutr";
const cardPath = (card: SocialCard) => `/images/social/${card}.jpg`;
const metadataBase = new URL(SITE_URL);

const normalizeDescription = (value?: string) => value ?? SITE_DESCRIPTION;

/**
 * Core URL absoluter: trims, passes absolute URLs through, normalizes the
 * leading slash, and prepends SITE_URL. Returns undefined for blank input.
 */
export const toSiteUrl = (value?: string | null): string | undefined => {
  const cleaned = value?.trim();
  if (!cleaned) return undefined;
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) return cleaned;
  const normalized = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  return `${SITE_URL}${normalized}`;
};

/** Like toSiteUrl, but falls back to the default OG image instead of undefined. */
export const toAbsoluteUrl = (value?: string) => {
  return toSiteUrl(value) ?? toSiteUrl(cardPath("home"))!;
};

const buildMetadata = (options: {
  title: string;
  description?: string;
  path: string;
  card: SocialCard;
  image?: string;
  type?: "website" | "article";
}): Metadata => {
  const canonical = `${SITE_URL}${options.path}`;
  const customImage = toSiteUrl(options.image);
  const image = {
    url: customImage ?? toAbsoluteUrl(cardPath(options.card)),
    alt: options.title,
    ...(!customImage && { width: 1200, height: 630, type: "image/jpeg" })
  };

  return {
    title: options.title,
    description: normalizeDescription(options.description),
    metadataBase,
    robots: process.env.DEPLOYMENT_ENV === "staging" ? { index: false, follow: false } : undefined,
    alternates: {
      canonical,
      types: {
        "application/rss+xml": `${SITE_URL}/rss.xml`
      }
    },
    openGraph: {
      title: options.title,
      description: normalizeDescription(options.description),
      url: canonical,
      siteName: SITE_NAME,
      type: options.type ?? "website",
      images: [image]
    },
    twitter: {
      card: "summary_large_image",
      site: DEFAULT_TWITTER_HANDLE,
      title: options.title,
      description: normalizeDescription(options.description),
      images: [{ url: image.url, alt: image.alt }],
      creator: DEFAULT_TWITTER_HANDLE
    }
  };
};

export const createSiteMetadata = (): Metadata =>
  buildMetadata({ title: "William East | Web Developer & Korean-English Translator in Seoul", description: SITE_DESCRIPTION, path: "/", card: "home" });

export const createBlogListMetadata = (page = 1): Metadata =>
  buildMetadata({
    title: page === 1 ? "Writing | William East" : `Writing, page ${page} | William East`,
    description: "Essays by William East on building software, translating Korean into English and living in Seoul.",
    path: writingPagePath(page),
    card: "writing"
  });

export const generatePostMetadata = (post: Post): Metadata => {
  const primaryImage = post.coverImage?.trim() || post.images?.[0]?.trim();

  const metadata = buildMetadata({
    title: `${post.title} | William East`,
    description: post.excerpt,
    image: primaryImage,
    card: "writing",
    path: `/writing/${post.slug}`,
    type: "article"
  });

  return {
    ...metadata,
    authors: [{ name: post.author }],
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt?.trim() || post.publishedAt,
      authors: [post.author],
      tags: post.tags
    }
  };
};

export const generateDevProjectMetadata = (project: Project): Metadata => {
  const primaryImage = project.images?.[0]?.trim();

  return buildMetadata({
    title: `${project.title} | William East`,
    description: project.description,
    image: primaryImage,
    card: "projects",
    path: `/projects/${project.slug}`
  });
};

export const createProjectsMetadata = (): Metadata =>
  buildMetadata({
    title: "Web Development Projects | William East",
    description: "Explore web applications, games and software projects built by William East, a web developer based in Seoul.",
    path: "/projects",
    card: "projects"
  });

export const createLanguageServicesMetadata = (): Metadata =>
  buildMetadata({
    title: "Korean-English Translator & Editor in Seoul | William East",
    description:
      "Korean-English translation, localization, proofreading and editing in Seoul by William East, a British language specialist with a master's in Korean linguistics.",
    path: "/language-services",
    card: "language-services"
  });

export const createContactMetadata = (): Metadata =>
  buildMetadata({
    title: "Contact William East | Web Development & Translation",
    description: "Get in touch about development work, translation and editing, or anything else.",
    path: "/contact",
    card: "contact"
  });

export const createWorkMetadata = (): Metadata =>
  buildMetadata({
    title: "Professional Experience in Seoul | William East",
    description:
      "William East’s professional experience in AI engineering, web development, teaching and Korean-English language services in Seoul.",
    path: "/work",
    card: "work"
  });

export const createAstutrMetadata = (): Metadata =>
  buildMetadata({
    title: "Engineering at ASTUTR | William East",
    description: "How William East builds clinic websites, internal tools and data systems as an AI engineer at ASTUTR in Seoul.",
    path: "/projects/astutr",
    card: "astutr"
  });
