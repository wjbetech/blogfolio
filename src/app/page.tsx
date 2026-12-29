import NonceJsonLd from "@/components/NonceJsonLd";
import StudioHomepage from "@/components/HomeDesigns/StudioHomepage";
import { createPersonJsonLd, createWebSiteJsonLd, serializeJsonLd } from "@/lib/metadataHelper";
import { getPublishedBlogCards, getPublishedProjectCards } from "@/lib/homeCards";

export default function Page() {
  const personJsonLd = createPersonJsonLd();
  const webSiteJsonLd = createWebSiteJsonLd();
  const blogCards = getPublishedBlogCards(3);
  // Show what people can do in the app, especially when the first image is a title screen.
  const projectCards = getPublishedProjectCards({
    atomology: "2.correct-answer.webp",
    wowcomps: "2.tbc.webp",
    dinospotter: "2.atlas.webp",
  });

  return (
    <div className="min-h-screen">
      <NonceJsonLd html={serializeJsonLd(personJsonLd)} />
      <NonceJsonLd html={serializeJsonLd(webSiteJsonLd)} />
      <StudioHomepage posts={blogCards} projects={projectCards} />
    </div>
  );
}
