import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProjectsPage from "@/app/projects/page";
import ProjectPage, { generateMetadata, generateStaticParams } from "@/app/projects/[slug]/page";

jest.mock("next/navigation", () => ({
  notFound: () => { throw new Error("Project not found"); }
}));

jest.mock("contentlayer/generated", () => ({
  allProjects: [
    {
      id: "1", slug: "older", title: "Earlier project", publishedAt: "2025-01-01", status: "published",
      tech: [], link: "https://github.com/example/older", repo: "https://github.com/example/older"
    },
    {
      id: "2", slug: "draft", title: "Draft project", publishedAt: "2026-03-01", status: "draft",
      images: ["/draft.webp"], tech: []
    },
    {
      id: "3", slug: "latest", title: "Latest project", publishedAt: "2026-01-01", status: "published",
      description: "About the latest project", body: { html: "<p>Full project story</p>" },
      images: ["/one.webp", "/two.webp", "/three.webp"], tech: ["React"], link: "https://example.com"
    }
  ]
}));

jest.mock("@/lib/projectImages.server", () => ({ getExistingProjectImages: (images = []) => images }));
jest.mock("@/components/NonceJsonLd", () => ({ html }: { html: string }) => <script data-testid="collection">{html}</script>);
jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt, loading, fetchPriority, onLoad }: React.ImgHTMLAttributes<HTMLImageElement>) =>
    <img src={src} alt={alt} loading={loading} fetchPriority={fetchPriority} onLoad={onLoad} />
}));

it("shows only published projects, newest first, with matching canonical collection links", () => {
  render(<ProjectsPage />);
  const [latest, older] = screen.getAllByRole("article");
  expect(within(latest).getByRole("link", { name: "Latest project" })).toHaveAttribute("href", "/projects/latest");
  expect(within(latest).getByRole("link", { name: "Live demo" })).toHaveAttribute("href", "https://example.com");
  expect(within(older).getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/example/older");
  expect(within(older).queryByRole("link", { name: "Live demo" })).toBeNull();
  expect(within(older).queryByRole("button")).toBeNull();
  expect(older.querySelector("img")).toHaveAttribute("src", "/images/assets/placeholder.png");
  expect(older.querySelector("img")).toHaveAttribute("fetchpriority", "low");
  expect(screen.queryByText("Draft project")).toBeNull();

  const collection = JSON.parse(screen.getByTestId("collection").textContent!);
  expect(collection.url).toMatch(/\/projects$/);
  expect(collection.mainEntity.numberOfItems).toBe(2);
  expect(collection.mainEntity.itemListElement[0].item.url).toMatch(/\/projects\/latest$/);
  expect(collection.mainEntity.itemListElement[1].item.url).toMatch(/\/projects\/older$/);
});

it("loads shots on demand, wraps with arrow keys and preserves the current shot across layout changes", async () => {
  const user = userEvent.setup();
  render(<ProjectsPage />);
  const link = screen.getByRole("link", { name: "Explore Latest project" });
  expect(link.querySelectorAll("img")).toHaveLength(1);
  expect(link.querySelector("img")).toHaveAttribute("loading", "eager");
  expect(link.querySelector("img")).toHaveAttribute("fetchpriority", "high");
  await user.click(screen.getByRole("button", { name: "Previous screenshot" }));
  expect(link.querySelectorAll("img")).toHaveLength(2);
  expect(link.querySelector('img[src="/three.webp"]')).toHaveAttribute("fetchpriority", "high");
  fireEvent.load(link.querySelector('img[src="/three.webp"]')!);
  expect(link.querySelector("img")).toHaveAttribute("src", "/three.webp");

  await user.click(screen.getByRole("button", { name: "List view" }));
  expect(screen.getByRole("button", { name: "List view" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.queryByRole("button", { name: "Next screenshot" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Gallery view" }));
  expect(link.querySelector("img")).toHaveAttribute("src", "/three.webp");
  link.focus();
  await user.keyboard("{ArrowRight}");
  fireEvent.load(link.querySelector('img[src="/one.webp"]')!);
  expect(link.querySelector("img")).toHaveAttribute("src", "/one.webp");
});

const props = (slug: string) => ({ params: Promise.resolve({ slug }) });

it("only generates published detail pages and returns 404 for drafts and unknown slugs", async () => {
  expect(generateStaticParams()).toEqual([{ slug: "latest" }, { slug: "older" }]);
  for (const slug of ["draft", "unknown"]) {
    await expect(ProjectPage(props(slug))).rejects.toThrow("Project not found");
    await expect(generateMetadata(props(slug))).rejects.toThrow("Project not found");
  }
});

it("uses canonical detail URLs, published siblings, and the right gallery anchor", async () => {
  const metadata = await generateMetadata(props("latest"));
  render(await ProjectPage(props("latest")));
  const jsonLd = JSON.parse(screen.getByTestId("collection").textContent!);
  expect(jsonLd.url).toMatch(/\/projects\/latest$/);
  expect(metadata.alternates?.canonical).toBe(jsonLd.url);
  expect(metadata.openGraph?.url).toBe(jsonLd.url);
  expect(screen.getByText("Full project story")).toBeVisible();
  expect(screen.getByRole("link", { name: "All projects" })).toHaveAttribute("href", "/projects#latest");
  const nav = screen.getByRole("navigation", { name: "Project navigation" });
  expect(within(nav).getByRole("link")).toHaveAttribute("href", "/projects/older");
});

it("cycles from the thumbnail strip with keyboard support", async () => {
  const user = userEvent.setup();
  render(await ProjectPage(props("latest")));
  const stage = screen.getByRole("link", { name: /full size/ });
  const third = screen.getByRole("button", { name: "Show screenshot 3" });
  await user.click(third);
  expect(third).toHaveAttribute("aria-current", "true");
  expect(stage).toHaveAttribute("href", "/three.webp");
  await user.keyboard("{ArrowRight}");
  expect(stage).toHaveAttribute("href", "/one.webp");
  await user.click(screen.getByRole("button", { name: "Previous screenshot" }));
  expect(third).toHaveAttribute("aria-current", "true");
});

it("omits redundant demo links and gallery controls for a repo-only project with no screenshots", async () => {
  render(await ProjectPage(props("older")));
  expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/example/older");
  expect(screen.queryByRole("link", { name: "Live demo" })).toBeNull();
  expect(screen.queryByRole("button", { name: /screenshot/ })).toBeNull();
  expect(screen.getByRole("link", { name: /full size/ })).toHaveAttribute("href", "/images/assets/placeholder.png");
});
