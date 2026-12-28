import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WorkPage from "@/app/work/page";
import { SITE_URL } from "@/lib/metadata";

jest.mock("@/components/NonceJsonLd", () => ({ html }: { html: string }) => <script data-testid="profile">{html}</script>);

it("identifies the work page as the site owner's profile", () => {
  render(<WorkPage />);
  expect(JSON.parse(screen.getByTestId("profile").textContent!)).toMatchObject({
    "@type": "ProfilePage", url: `${SITE_URL}/work`,
    mainEntity: { "@type": "Person", "@id": `${SITE_URL}/#person` }
  });
});

function renderWork() {
  const user = userEvent.setup();
  render(<WorkPage />);
  const roles = screen.getByRole("region", { name: "Professional experience" });
  const entries = Array.from(roles.querySelectorAll("details"));
  const openRoles = () => entries.map((entry) => entry.open);
  return { user, openRoles };
}

it("opens the engineering role first and preserves the work and contact links", () => {
  const { openRoles } = renderWork();
  expect(screen.getByRole("heading", { level: 1, name: "Work" })).toBeVisible();
  expect(openRoles()).toEqual([true, false, false, false]);
  expect(screen.getByRole("link", { name: "Engineering at ASTUTR" })).toHaveAttribute("href", "/projects/astutr");
  expect(screen.getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "/contact");
});

it("keeps expand and collapse in sync with independent native disclosures", async () => {
  const { user, openRoles } = renderWork();
  await user.click(screen.getByText("University Associate"));
  expect(openRoles()).toEqual([true, true, false, false]);

  await user.click(screen.getByRole("button", { name: "Expand all" }));
  expect(openRoles()).toEqual([true, true, true, true]);
  expect(screen.getByRole("link", { name: "Korean-English translation services" })).toHaveAttribute("href", "/language-services");
  expect(screen.getByRole("link", { name: "Explore the Korea programs" })).toHaveAttribute("href", "https://www.beyondclassrooms.org/school-trips-to-south-korea-1");
  const control = await screen.findByRole("button", { name: "Collapse all" });

  await user.click(screen.getByText("AI Engineer"));
  await waitFor(() => expect(control).toHaveAccessibleName("Expand all"));
  await user.click(screen.getByText("AI Engineer"));
  await waitFor(() => expect(control).toHaveAccessibleName("Collapse all"));
  await user.click(control);
  expect(openRoles()).toEqual([false, false, false, false]);
});
