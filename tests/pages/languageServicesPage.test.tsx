import { render, screen, within } from "@testing-library/react";
import LanguageServicesPage from "@/app/language-services/page";
import { experienceItems } from "@/lib/experiencesData";

it("pairs each service with a Korean label and keeps the enquiry link", () => {
  render(<LanguageServicesPage />);
  expect(screen.getByRole("heading", { level: 1, name: "Korean-English Language Services" })).toBeVisible();
  for (const label of ["번역", "현지화", "교정 및 윤문", "언어 컨설팅"]) {
    expect(screen.getByText(label)).toHaveAttribute("lang", "ko");
  }
  expect(screen.getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "/contact");
});

it("renders one timeline with dates for ongoing projects", () => {
  render(<LanguageServicesPage />);
  const timeline = within(screen.getByRole("region", { name: "Selected language services experience" }));
  expect(timeline.getAllByRole("listitem")).toHaveLength(experienceItems.length);
  expect(timeline.getAllByRole("heading", { level: 3 }).map(h => h.textContent)).toEqual(["2026", "2025", "2022"]);
  const postech = timeline.getByText(/^POSTECH/);
  expect(postech).toHaveTextContent("2025 ~ Ongoing");
});
