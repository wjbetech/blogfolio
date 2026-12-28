import React from "react";
import { render, screen, within } from "@testing-library/react";
import BlogPage, { generateMetadata } from "@/app/writing/page";
import { SITE_URL } from "@/lib/metadata";
import { allPosts, type Post } from "contentlayer/generated";
import { redirect } from "next/navigation";

jest.mock("contentlayer/generated", () => ({ allPosts: [] }));
jest.mock("next/navigation", () => ({ redirect: jest.fn() }));

type MockLinkProps = React.PropsWithChildren<Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">> & {
  href: string | { pathname?: string };
};

const posts: Post[] = [
  makePost({
    id: "featured",
    title: "Introductions",
    excerpt: "Featured article summary",
    slug: "introductions",
    featured: true,
    publishedAt: "2026-06-10",
    tags: ["Intro", "Tech"]
  }),
  makePost({
    id: "1",
    title: "Post 1",
    excerpt: "Summary for post 1",
    slug: "post-1",
    publishedAt: "2026-06-09",
    tags: ["Tech"]
  }),
  makePost({
    id: "2",
    title: "Post 2",
    excerpt: "Summary for post 2",
    slug: "post-2",
    publishedAt: "2026-06-08",
    tags: ["Life"]
  }),
  makePost({
    id: "3",
    title: "Post 3",
    excerpt: "Summary for post 3",
    slug: "post-3",
    publishedAt: "2026-06-07",
    tags: ["Work"]
  }),
  makePost({
    id: "4",
    title: "Post 4",
    excerpt: "Summary for post 4",
    slug: "post-4",
    publishedAt: "2026-06-06",
    tags: ["Tech"]
  }),
  makePost({
    id: "5",
    title: "Post 5",
    excerpt: "Summary for post 5",
    slug: "post-5",
    publishedAt: "2026-06-05",
    tags: ["Life"]
  }),
  makePost({
    id: "6",
    title: "Post 6",
    excerpt: "Summary for post 6",
    slug: "post-6",
    publishedAt: "2026-06-04",
    tags: ["Work"]
  })
];

jest.mock("next/link", () => {
  function MockNextLink({ href, children, ...props }: MockLinkProps) {
    const resolvedHref = typeof href === "string" ? href : (href.pathname ?? "#");

    return (
      <a href={resolvedHref} {...props}>
        {children}
      </a>
    );
  }

  MockNextLink.displayName = "MockNextLink";
  return MockNextLink;
});

function makePost(overrides: Partial<Post>): Post {
  return {
    id: overrides.id ?? "post-id",
    title: overrides.title ?? "Post Title",
    excerpt: overrides.excerpt ?? "Post excerpt",
    author: overrides.author ?? "William East",
    tags: overrides.tags ?? ["tech"],
    images: overrides.images ?? [],
    coverImage: overrides.coverImage ?? "",
    publishedAt: overrides.publishedAt ?? "2026-01-04",
    updatedAt: overrides.updatedAt ?? "2026-01-04",
    status: overrides.status ?? "published",
    slug: overrides.slug ?? "post-title",
    body:
      overrides.body ??
      ({
        raw: overrides.excerpt ?? "Post excerpt",
        code: ""
      } as Post["body"])
  } as Post;
}

function page(number: string | string[]) {
  return BlogPage({ searchParams: Promise.resolve({ page: number }) });
}

describe("Writing index", () => {
  beforeEach(() => {
    allPosts.splice(0, allPosts.length, ...posts);
  });

  it.each([["1", "/writing"], ["2", "/writing?page=2"], ["99", "/writing?page=2"]])(
    "uses the visible archive page for canonical and social links on page %s",
    async (page, path) => {
      const metadata = await generateMetadata({ searchParams: Promise.resolve({ page }) });
      expect(metadata.alternates?.canonical).toBe(SITE_URL + path);
      expect(metadata.openGraph?.url).toBe(SITE_URL + path);
    }
  );

  it("renders the single featured post and four regular posts on page 1", async () => {
    render(await BlogPage({}));

    expect(screen.getByRole("heading", { name: "Writing" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Subscribe via RSS" })).toHaveAttribute("href", "/rss.xml");
    const articles = within(screen.getByRole("region", { name: "Articles" }));
    expect(articles.getByRole("link", { name: "Introductions" })).toHaveAttribute("href", "/writing/introductions");
    expect(screen.getByRole("heading", { name: "Introductions" })).toBeInTheDocument();

    // expect the four normal posts
    expect(screen.getByText("Summary for post 1")).toBeInTheDocument();
    expect(screen.getByText("Summary for post 2")).toBeInTheDocument();
    expect(screen.getByText("Summary for post 3")).toBeInTheDocument();
    expect(screen.getByText("Summary for post 4")).toBeInTheDocument();

    // expect no fifth or sixth post
    expect(screen.queryByText("Summary for post 5")).not.toBeInTheDocument();
    expect(screen.queryByText("Summary for post 6")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute("href", "/writing?page=2");
  });

  it("renders remaining regular posts on page 2", async () => {
    render(await page(["2", "1"]));

    // expect the remaining normal posts (featured post should not appear)
    expect(screen.getByText("Summary for post 5")).toBeInTheDocument();
    expect(screen.getByText("Summary for post 6")).toBeInTheDocument();

    // expect no first four posts
    expect(screen.queryByText("Summary for post 1")).not.toBeInTheDocument();

    // expect no featured post
    expect(screen.queryByRole("heading", { name: "Introductions" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Previous page" })).toHaveAttribute("href", "/writing");
  });

  it("redirects out-of-range requests to a valid page", async () => {
    await page("20");
    expect(redirect).toHaveBeenCalledWith("/writing?page=2");
    await page("-1");
    expect(redirect).toHaveBeenCalledWith("/writing");
  });

  it("excludes drafts from both articles and the archive", async () => {
    const draft = makePost({
      id: "draft",
      title: "Unfinished post",
      excerpt: "This should stay hidden",
      slug: "unfinished-post",
      status: "draft",
      publishedAt: "2027-01-01"
    });

    allPosts.push(draft);
    render(await page("1"));

    expect(screen.queryByText("Unfinished post")).not.toBeInTheDocument();
    expect(screen.queryByText("2027")).not.toBeInTheDocument();
    expect(screen.queryByText("This should stay hidden")).not.toBeInTheDocument();
  });

  it("groups the full archive by year in descending order without topic controls", async () => {
    allPosts.unshift(makePost({ title: "Oldest", publishedAt: "2025-01-01" }));
    render(await page("2"));
    const archive = screen.getByRole("complementary", { name: "Writing archive" });
    expect(Array.from(archive.querySelectorAll("summary"), el => el.textContent)).toEqual(["2026", "2025"]);
    expect(within(archive).getByText("Introductions")).toHaveAttribute("href", "/writing/introductions");
    expect(screen.queryByText("Topics")).not.toBeInTheDocument();
  });

  it("keeps compiled and raw post bodies out of the page props", async () => {
    allPosts.push(makePost({ body: { raw: "raw markdown", code: "compiled code" } }));
    const payload = JSON.stringify((await page("1")).props);
    expect(payload).not.toContain("raw markdown");
    expect(payload).not.toContain("compiled code");
  });

  it("handles an empty publication list", async () => {
    allPosts.length = 0;
    render(await BlogPage({}));
    expect(screen.getByText(/No posts yet/)).toBeVisible();
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});
