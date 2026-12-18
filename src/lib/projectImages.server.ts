import fs from "fs";
import path from "path";

import { sortProjectImages } from "@/lib/projectImages";

export function createProjectImageExistenceChecker(cache: boolean, exists: (path: string) => boolean) {
  const results = new Map<string, boolean>();
  return (absolutePath: string): boolean => {
    if (!cache) return exists(absolutePath);
    const cached = results.get(absolutePath);
    if (cached !== undefined) return cached;
    const result = exists(absolutePath);
    results.set(absolutePath, result);
    return result;
  };
}

// Production assets are fixed for the lifetime of a deployed image.
const projectImageExists = createProjectImageExistenceChecker(process.env.NODE_ENV === "production", (path) => fs.existsSync(path));

export function getExistingProjectImages(images?: string[]): string[] {
  const existing: string[] = [];
  const publicDir = path.resolve(process.cwd(), "public");

  for (const img of images ?? []) {
    if (!img) continue;

    const rel = img.replace(/^\/+/, "");
    const abs = path.resolve(publicDir, rel);
    const insidePublic = abs === publicDir || abs.startsWith(`${publicDir}${path.sep}`);

    if (!insidePublic) continue;

    try {
      if (projectImageExists(abs)) {
        existing.push(`/${rel.replace(/\\/g, "/")}`);
      }
    } catch {
      // skip unreadable paths
    }
  }

  return sortProjectImages(existing);
}
