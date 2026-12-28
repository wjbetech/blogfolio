import { getCanonicalRedirect } from "@/lib/canonicalRedirect";

describe("canonical redirects", () => {
  it("upgrades HTTP and preserves the path and query", () => {
    expect(getCanonicalRedirect("wjbeast.com", "http", "/language-services", "?check=1")?.href)
      .toBe("https://wjbeast.com/language-services?check=1");
  });

  it("redirects www to the canonical hostname", () => {
    expect(getCanonicalRedirect("www.wjbeast.com", "https", "/dev", "")?.href)
      .toBe("https://wjbeast.com/dev");
  });

  it("leaves canonical HTTPS, local and staging hosts alone", () => {
    expect(getCanonicalRedirect("wjbeast.com", "https", "/", "")).toBeUndefined();
    expect(getCanonicalRedirect("localhost:3000", "http", "/", "")).toBeUndefined();
    expect(getCanonicalRedirect("staging.wjbeast.com", "http", "/", "")).toBeUndefined();
  });
});
