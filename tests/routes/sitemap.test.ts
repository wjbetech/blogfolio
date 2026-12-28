/**
 * @jest-environment node
 */
import { GET } from "@/app/sitemap.xml/route";
import { allPosts } from "contentlayer/generated";

jest.mock("contentlayer/generated", () => ({
  allPosts: [
    {
      slug: "published-post",
      title: "Published Post",
      excerpt: "Visible",
      publishedAt: "2026-01-01",
      updatedAt: "2026-01-02",
      status: "published"
    },
    {
      slug: "draft-post",
      title: "Draft Post",
      excerpt: "Hidden",
      publishedAt: "2026-01-03",
      updatedAt: "2026-01-03",
      status: "draft"
    }
  ],
  allProjects: [
    {
      slug: "published-project",
      title: "Published Project",
      publishedAt: "2025-01-01",
      updatedAt: "2025-01-02",
      status: "published"
    },
    {
      slug: "draft-project",
      title: "Draft Project",
      publishedAt: "2025-01-03",
      updatedAt: "2025-01-03",
      status: "draft"
    }
  ]
}));

describe("sitemap.xml route", () => {
  it("adds a second archive page only after a sixth published article", async () => {
    const count = allPosts.length;
    try {
      for (let i = 0; i < 4; i++) allPosts.push({ ...allPosts[0], slug: `post-${i}` });
      expect(await (await GET()).text()).not.toContain("/writing?page=");
      allPosts.push({ ...allPosts[0], slug: "sixth-post" });
      const xml = await (await GET()).text();
      expect(xml).toContain("/writing?page=2</loc>");
      expect(xml).not.toContain("/writing?page=1");
    } finally {
      allPosts.length = count;
    }
  });
  it("lists published content only", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("/writing/published-post");
    expect(body).not.toContain("/blog/");
    expect(body).toContain("/projects/published-project");
  });

  it("excludes draft posts and projects", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).not.toContain("/writing/draft-post");
    expect(body).not.toContain("/projects/draft-project");
  });

  it("lists /projects as the only project index", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("/projects</loc>");
    expect(body).not.toContain("/dev</loc>");
    expect(body).not.toContain("/dev/");
    expect(body).not.toContain("/portfolio");
  });

  it("includes the service and professional experience pages", async () => {
    const body = await (await GET()).text();
    for (const path of ["/language-services", "/work", "/contact", "/projects/astutr"]) {
      expect(body).toContain(`${path}</loc>`);
    }
  });
});
