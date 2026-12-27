import type { Metadata } from "next";
import type { Post, Project } from "contentlayer/generated";

const SITE_NAME = "BlogFolio";
const SITE_DESCRIPTION = "William East is a web developer and Korean-English translator in Seoul, South Korea. Explore his software projects, experience and language services.";
const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wjbeast.com";
export const SITE_URL = rawSiteUrl.replace(/\/$/, "");
const DEFAULT_TWITTER_HANDLE = "@wjbetech";
const DEFAULT_OG_IMAGE = "/images/assets/placeholder.png";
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
  return toSiteUrl(value) ?? toSiteUrl(DEFAULT_OG_IMAGE)!;
};

const buildMetadata = (options: {
  title: string;
  description?: string;
  path: string;
  images?: string[];
  type?: "website" | "article";
}): Metadata => {
  const canonical = `${SITE_URL}${options.path}`;
  const imageUrl = toAbsoluteUrl(options.images?.[0]);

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
      images: [
        {
          url: imageUrl,
          alt: `${options.title} | ${SITE_NAME}`
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      site: DEFAULT_TWITTER_HANDLE,
      title: options.title,
      description: normalizeDescription(options.description),
      images: [imageUrl],
      creator: DEFAULT_TWITTER_HANDLE
    }
  };
};

export const createSiteMetadata = (): Metadata =>
  buildMetadata({ title: "William East | Web Developer & Korean-English Translator in Seoul", description: SITE_DESCRIPTION, path: "/", images: [DEFAULT_OG_IMAGE] });

export const createBlogListMetadata = (): Metadata =>
  buildMetadata({
    title: "Writing | William East",
    description: "Notes on software, life, and work in Korea.",
    path: "/writing"
  });

export const generatePostMetadata = (post: Post): Metadata => {
  const primaryImage = post.coverImage?.trim() || post.images?.[0]?.trim();

  return buildMetadata({
    title: `${post.title} | BlogFolio`,
    description: post.excerpt,
    images: primaryImage ? [primaryImage] : undefined,
    path: `/writing/${post.slug}`,
    type: "article"
  });
};

export const generateDevProjectMetadata = (project: Project): Metadata => {
  const primaryImage = project.images?.[0]?.trim();

  return buildMetadata({
    title: `${project.title} | William East`,
    description: project.description,
    images: primaryImage ? [primaryImage] : undefined,
    path: `/projects/${project.slug}`
  });
};

export const createProjectsMetadata = (): Metadata =>
  buildMetadata({
    title: "Web Development Projects | William East",
    description: "Explore web applications, games and software projects built by William East, a web developer based in Seoul.",
    path: "/projects"
  });

export const createLanguageServicesMetadata = (): Metadata =>
  buildMetadata({
    title: "Korean-English Translator & Editor in Seoul | William East",
    description:
      "Korean-English translation, localization, proofreading and editing in Seoul by William East, a British language specialist with a master's in Korean linguistics.",
    path: "/language-services"
  });

export const createContactMetadata = (): Metadata =>
  buildMetadata({
    title: "Contact William East | Web Development & Translation",
    description: "Get in touch about development work, translation and editing, or anything else.",
    path: "/contact"
  });

export const createWorkMetadata = (): Metadata =>
  buildMetadata({
    title: "Professional Experience in Seoul | William East",
    description:
      "William East’s professional experience in AI engineering, web development, teaching and Korean-English language services in Seoul.",
    path: "/work"
  });
