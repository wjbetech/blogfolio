import { createProjectImageExistenceChecker, getExistingProjectImages } from "@/lib/projectImages.server";

describe("project image existence checks", () => {
  it("reuses cached results for existing and missing assets", () => {
    const exists = jest.fn((path: string) => path === "present");
    const check = createProjectImageExistenceChecker(true, exists);
    expect([check("present"), check("missing"), check("present"), check("missing")]).toEqual([true, false, true, false]);
    expect(exists).toHaveBeenCalledTimes(2);
  });

  it("checks again when caching is disabled", () => {
    const exists = jest.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
    const check = createProjectImageExistenceChecker(false, exists);
    expect([check("image"), check("image")]).toEqual([false, true]);
    expect(exists).toHaveBeenCalledTimes(2);
  });

  it("rejects paths outside the public directory", () => {
    expect(getExistingProjectImages(["/../private.txt"])).toEqual([]);
  });
});
