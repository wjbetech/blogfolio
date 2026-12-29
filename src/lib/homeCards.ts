import { allPosts, allProjects } from "contentlayer/generated";
import type { Post, Project } from "contentlayer/generated";
import { getPublishedPosts, getPublishedProjects } from "@/lib/content";
import { getPostSnippet } from "@/lib/post";
import { getPrimaryProjectImage } from "@/lib/projectImages";

/**
 * Plain, serializable card data for client surfaces (home carousels).
 *
 * Shaping happens server-side so client components never import the raw
 * Contentlayer collections — draft bodies must not reach the browser bundle.
 */
export type BlogCardData = {
  slug: string;
  title: string;
  publishedAt: string;
  homeBlurb: string;
  snippet: string;
  /** Declared cover image, or "" when the card should use the placeholder. */
  image: string;
  readingTime: number;
  tags: string[];
};

export type ProjectCardData = {
  slug: string;
  title: string;
  description: string;
  /** A single screenshot selected from the project's published images. */
  image: string;
  tech: string[];
};

export function getBlogCardData(post: Post): BlogCardData {
  return {
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt,
    homeBlurb: post.homeBlurb,
    snippet: getPostSnippet(post, 120),
    image: post.coverImage?.trim() || post.images?.[0]?.trim() || "",
    readingTime: post.readingTime ?? 0,
    tags: (post.tags ?? []).slice(0, 3)
  };
}

export function getProjectCardData(project: Project, preferredScreen?: string): ProjectCardData {
  const screen = preferredScreen && project.images?.find(src => src.split("/").pop() === preferredScreen);
  return {
    slug: project.slug,
    title: project.title,
    description: project.description ?? "",
    image: screen || getPrimaryProjectImage(project.images),
    tech: (project.tech ?? []).slice(0, 4)
  };
}

export function getPublishedBlogCards(limit?: number): BlogCardData[] {
  return getPublishedPosts(allPosts)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, limit)
    .map(getBlogCardData);
}

export function getPublishedProjectCards(preferredScreens: Record<string, string> = {}): ProjectCardData[] {
  return getPublishedProjects(allProjects).map(project => getProjectCardData(project, preferredScreens[project.slug]));
}
