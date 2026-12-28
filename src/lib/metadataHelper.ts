import type { Post, Project } from "contentlayer/generated";
import { SITE_NAME, SITE_URL, toSiteUrl } from "@/lib/metadata";
import { getPublishedProjects } from "@/lib/content";
import { services } from "@/lib/servicesData";

export const siteOwner = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: "William East",
  url: `${SITE_URL}/`
};

// cleanly handle a single URL
export function toAbsoluteStructuredDataUrl(value?: string | null) {
  return toSiteUrl(value);
}

// handle the image arrays
export function toAbsoluteStructuredDataUrls(values?: Array<string | null | undefined>) {
  return (values ?? [])
    .map((value) => toAbsoluteStructuredDataUrl(value))
    .filter((value): value is string => Boolean(value));
}

// give the exact string to drop into dangerouslySetInnerHTML
export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function createBlogPostingJsonLd(
  post: Pick<Post, "slug" | "title" | "author" | "excerpt" | "coverImage" | "images" | "publishedAt" | "updatedAt" | "tags">
) {
  const postUrl = toAbsoluteStructuredDataUrl(`/writing/${post.slug}`);
  const images = [...new Set(toAbsoluteStructuredDataUrls([post.coverImage, ...(post.images ?? [])]))];

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${postUrl}#article`,
    mainEntityOfPage: postUrl,
    author: post.author === siteOwner.name ? siteOwner : { "@type": "Person", name: post.author },
    publisher: siteOwner,
    inLanguage: "en",
    headline: post.title,
    description: post.excerpt?.trim() || undefined,
    image: images.length > 0 ? images : undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt?.trim() || post.publishedAt,
    url: postUrl,
    keywords: post.tags
  };
}

type ProjectsCollectionJsonLdOptions = {
  pagePath: string;
  pageTitle: string;
  pageDescription: string;
  projects: Array<Pick<Project, "title" | "description" | "images" | "slug" | "status">>;
};

export function createPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    ...siteOwner,
    jobTitle: ["Web Developer", "AI Engineer", "Korean-English Translator"],
    address: { "@type": "PostalAddress", addressLocality: "Seoul", addressCountry: "KR" },
    sameAs: [
      "https://github.com/wjbetech",
      "https://linkedin.com/in/wjbetech",
      "https://twitter.com/wjbetech"
    ]
  };
}

export function createWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: "BlogFolio",
    url: `${SITE_URL}/`,
    inLanguage: "en",
    publisher: siteOwner
  };
}

export function createLanguageServicesJsonLd() {
  const url = `${SITE_URL}/language-services`;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    url,
    name: "Korean-English language services",
    provider: siteOwner,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Translation and editing services",
      itemListElement: services.map(({ title, korean, description, id }) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          url: `${url}#${id}`,
          name: title,
          alternateName: korean,
          description,
          provider: siteOwner
        }
      }))
    }
  };
}

export function createProjectsCollectionJsonLd({
  pagePath,
  pageTitle,
  pageDescription,
  projects
}: ProjectsCollectionJsonLdOptions) {
  const publishedProjects = getPublishedProjects(projects);

  const itemListElement = publishedProjects.map((project, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "CreativeWork",
      "@id": `${SITE_URL}/projects/${project.slug}#project`,
      creator: siteOwner,
      name: project.title,
      description: project.description?.trim() || undefined,
      url: toAbsoluteStructuredDataUrl(`/projects/${project.slug}`),
      image: toAbsoluteStructuredDataUrls(project.images ?? [])[0] || undefined
    }
  }));

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: pageTitle,
    description: pageDescription,
    url: toAbsoluteStructuredDataUrl(pagePath),
    mainEntity: {
      "@type": "ItemList",
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      numberOfItems: itemListElement.length,
      itemListElement
    }
  };
}
