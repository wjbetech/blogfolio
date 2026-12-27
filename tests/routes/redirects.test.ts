import LegacyDevPage from "@/app/dev/page";
import LegacyDevProject from "@/app/dev/[slug]/page";
import PortfolioPage from "@/app/portfolio/page";
import LegacyProjectPage from "@/app/portfolio/[slug]/page";

const permanentRedirectMock = jest.fn();

jest.mock("next/navigation", () => ({
  permanentRedirect: (...args: unknown[]) => permanentRedirectMock(...args),
  notFound: jest.fn()
}));

describe("legacy project routes", () => {
  beforeEach(() => {
    permanentRedirectMock.mockClear();
  });

  it("redirects /portfolio and /dev directly to /projects", () => {
    PortfolioPage();
    LegacyDevPage();
    expect(permanentRedirectMock).toHaveBeenNthCalledWith(1, "/projects");
    expect(permanentRedirectMock).toHaveBeenNthCalledWith(2, "/projects");
  });

  it.each(["wordweb", "astutr"])("redirects both old detail paths directly to /projects/%s", async slug => {
    const params = Promise.resolve({ slug });
    await LegacyProjectPage({ params });
    await LegacyDevProject({ params });
    expect(permanentRedirectMock.mock.calls).toEqual([[`/projects/${slug}`], [`/projects/${slug}`]]);
  });
});
