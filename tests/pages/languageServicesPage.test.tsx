import { render, screen, within } from "@testing-library/react";
import LanguageServicesPage from "@/app/language-services/page";
import { experienceItems } from "@/lib/experiencesData";
import { services } from "@/lib/servicesData";
import { SITE_URL } from "@/lib/metadata";

jest.mock("@/components/NonceJsonLd", () => ({ html }: { html: string }) => <script data-testid="services">{html}</script>);

it("describes exactly the visible services and links to each description", () => {
  render(<LanguageServicesPage />);
  const data = JSON.parse(screen.getByTestId("services").textContent!);
  expect(data.provider["@id"]).toBe(`${SITE_URL}/#person`);
  expect(data.hasOfferCatalog.itemListElement).toHaveLength(services.length);
  for (const { itemOffered } of data.hasOfferCatalog.itemListElement) {
    const target = new URL(itemOffered.url);
    expect(target.pathname).toBe("/language-services");
    const section = document.getElementById(target.hash.slice(1))!;
    expect(section).toHaveTextContent(itemOffered.name);
    expect(section).toHaveTextContent(itemOffered.alternateName);
    expect(section).toHaveTextContent(itemOffered.description);
  }
});

it("pairs each service with a Korean label and keeps the enquiry link", () => {
  render(<LanguageServicesPage />);
  expect(screen.getByRole("heading", { level: 1, name: "Korean-English Language Services" })).toBeVisible();
  for (const label of ["번역", "현지화", "교정 및 윤문", "언어 컨설팅"]) {
    expect(screen.getByText(label)).toHaveAttribute("lang", "ko");
  }
  expect(screen.getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "/contact");
});

it("answers client questions in the server-rendered content", () => {
  render(<LanguageServicesPage />);
  const planning = within(screen.getByRole("region", { name: "Planning a language project" }));
  expect(planning.getAllByRole("heading", { level: 3 })).toHaveLength(4);
  expect(planning.getByText(/Proofreading is the final pass/)).toBeVisible();
  expect(planning.getByText(/leave out confidential material/)).toBeVisible();
});

it("renders one timeline with dates for ongoing projects", () => {
  render(<LanguageServicesPage />);
  const timeline = within(screen.getByRole("region", { name: "Selected language services experience" }));
  expect(timeline.getAllByRole("listitem")).toHaveLength(experienceItems.length);
  expect(timeline.getAllByRole("heading", { level: 3 }).map(h => h.textContent)).toEqual(["2026", "2025", "2022"]);
  const postech = timeline.getByText(/^POSTECH/);
  expect(postech).toHaveTextContent("2025 ~ Ongoing");
});
