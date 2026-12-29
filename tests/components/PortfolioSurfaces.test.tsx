import React from "react";
import { render, screen, within } from "@testing-library/react";
import StudioHomepage from "@/components/HomeDesigns/StudioHomepage";
import SiteFrame from "@/components/SiteFrame/SiteFrame";
import AstutrPage from "@/app/projects/astutr/page";
import type { BlogCardData, ProjectCardData } from "@/lib/homeCards";

let mockPathname = "/projects/astutr";
// The browser bundles the canvas worker via import.meta.url. These tests
// exercise the surrounding page and navigation in Jest's CommonJS runtime.
jest.mock("@/components/HomeDesigns/HeroLandscape", () => () => null);
jest.mock("next/navigation", () => ({ usePathname: () => mockPathname }));
jest.mock("next/image", () => ({ __esModule: true, default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} /> }));
jest.mock("@/components/ThemeSelector/ThemeAside/ThemeAside", () => ({ __esModule: true, default: () => <button>Theme settings</button> }));

const project = (slug: string): ProjectCardData => ({ slug, title: slug, description: "Project description", image: "", tech: [] });
const post = (n: number): BlogCardData => ({ slug: `post-${n}`, title: `Post ${n}`, publishedAt: "2026-06-01", homeBlurb: `Homepage blurb ${n}`, snippet: "Full excerpt", image: "", readingTime: 2, tags: [] });

it("prioritizes Wordweb, limits the project shelf to six, and uses dedicated homepage blurbs", () => {
  render(<StudioHomepage projects={[project("orbit"), project("wordweb"), ...[1,2,3,4,5,6].map(n => project(`project-${n}`))]} posts={[1,2,3,4].map(post)} />);
  const projects = screen.getByRole("region", { name: "Projects" });
  const links = within(projects).getAllByRole("link");
  expect(links).toHaveLength(7);
  expect(links[0]).toHaveAttribute("href", "/projects");
  expect(links[1]).toHaveAttribute("href", "/projects/wordweb");
  expect(links[1]).toHaveTextContent("Explore word meanings and connections through an interactive graph.");
  expect(screen.getByText("Homepage blurb 3")).toBeVisible();
  expect(screen.queryByText("Homepage blurb 4")).not.toBeInTheDocument();
  expect(screen.queryByText("Full excerpt")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "View more articles" })).toHaveAttribute("href", "/writing");
  expect(screen.getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "/contact");
});

it("shows available covers and reading times without repeating the article title", () => {
  render(<StudioHomepage projects={[]} posts={[{ ...post(1), image: "/cover.jpg" }, { ...post(2), readingTime: 0 }]} />);
  const writing = screen.getByRole("region", { name: "Recent writing" });
  const [first, second] = within(writing).getAllByRole("article");
  expect(first.querySelector("img")).toHaveAttribute("src", "/cover.jpg");
  expect(first.querySelector("img")).toHaveAttribute("alt", "");
  expect(within(first).getByText("2 min read")).toBeVisible();
  expect(within(first).getByRole("link", { name: "Post 1" })).toHaveAttribute("href", "/writing/post-1");
  expect(second.querySelector("img")).toBeNull();
  expect(within(second).queryByText(/min read/)).toBeNull();
});

it("gives each homepage project one linked preview and a plain-language summary", () => {
  const orbit = { ...project("orbit"), image: "/board.webp" };
  render(<StudioHomepage projects={[orbit]} posts={[]} />);
  const projects = screen.getByRole("region", { name: "Projects" });
  const link = within(projects).getByRole("link", { name: /orbit Plan projects/ });
  expect(link).toHaveAttribute("href", "/projects/orbit");
  expect(link.querySelectorAll("img")).toHaveLength(1);
  expect(link.querySelector("img")).toHaveAttribute("src", "/board.webp");
  expect(within(projects).queryByRole("button")).toBeNull();
});

it("handles an empty project shelf", () => {
  render(<StudioHomepage projects={[]} posts={[]} />);
  expect(screen.queryByRole("region", { name: "Projects" })).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("AI Engineer.");
});

it("falls back to the first available project when Wordweb is absent", () => {
  render(<StudioHomepage projects={[project("other")]} posts={[]} />);
  expect(screen.getByRole("link", { name: "other Project description" })).toHaveAttribute("href", "/projects/other");
});

it("marks Projects and Work active only on their routes", () => {
  const { rerender } = render(<SiteFrame><p>Page content</p></SiteFrame>);
  expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Work" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("main")).toHaveTextContent("Page content");
  mockPathname = "/projects";
  rerender(<SiteFrame><p>Projects content</p></SiteFrame>);
  expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
  expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "page");
  mockPathname = "/";
  rerender(<SiteFrame><p>Home content</p></SiteFrame>);
  expect(screen.getByRole("link", { name: "Work" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("link", { name: "Projects" })).not.toHaveAttribute("aria-current");
  mockPathname = "/work";
  rerender(<SiteFrame><p>Work content</p></SiteFrame>);
  expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
});

it("provides the detailed work overview and a return route to Work", () => {
  render(<AstutrPage />);
  expect(screen.getByRole("link", { name: "← Back to Work" })).toHaveAttribute("href", "/work");
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Engineering at ASTUTR.");
  expect(screen.getByRole("heading", { name: "Clinical & patient data" })).toBeVisible();
  expect(screen.getByRole("heading", { name: "Applied AI" })).toBeVisible();
});
