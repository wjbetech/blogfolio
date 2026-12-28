/**
 * @jest-environment node
 */
import { GET } from "@/app/rss.xml/route";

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
  ]
}));

describe("rss.xml route", () => {
  it("includes descriptive channel metadata and a self-discovery link", async () => {
    const response = await GET();
    const body = await response.text();

    expect(response.headers.get("content-type")).toContain("application/rss+xml");
    expect(body).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(body).toContain("<title>William East — Writing</title>");
    expect(body).toContain("<link>https://wjbeast.com/writing</link>");
    expect(body).toContain('<atom:link href="https://wjbeast.com/rss.xml" rel="self" type="application/rss+xml" />');
  });

  it("includes published posts", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).toContain("<link>https://wjbeast.com/writing/published-post</link>");
    expect(body).toContain("<guid>https://wjbeast.com/blog/published-post</guid>");
    expect(body).toContain("Published Post");
    expect(body).toContain("<description>Visible</description>");
    expect(body).toContain("<pubDate>Thu, 01 Jan 2026 00:00:00 GMT</pubDate>");
  });

  it("excludes draft posts", async () => {
    const response = await GET();
    const body = await response.text();

    expect(body).not.toContain("/writing/draft-post");
    expect(body).not.toContain("Draft Post");
  });
});
