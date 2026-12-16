import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import StudioHomepage from "@/components/HomeDesigns/StudioHomepage";
import { getChangelogSlice } from "@/lib/changelog/entryParser";

jest.mock("@/components/HomeDesigns/HeroLandscape", () => () => null);
jest.mock("@/lib/changelog/entryParser");

it("limits Home to 25 releases and replaces each page of five", () => {
  const entries = Array.from({ length: 30 }, (_, i) => ({
    version: `1.${30 - i}.0`,
    date: "2026-12-15",
    changes: [{ category: "Feature" as const, description: `Change ${i}` }]
  }));
  jest.mocked(getChangelogSlice).mockImplementation((start = 0, size = 5) => entries.slice(start, start + size));
  render(<StudioHomepage projects={[]} posts={[]} />);
  const log = within(screen.getByRole("region", { name: "Changelog" }));
  const older = log.getByRole("button", { name: "Older releases" });
  const newer = log.getByRole("button", { name: "Newer releases" });
  expect(newer).toBeDisabled();
  expect(log.getByText("v1.30.0").closest("details")).toHaveAttribute("open");
  for (let i = 0; i < 4; i++) fireEvent.click(older);
  expect(older).toBeDisabled();
  expect(log.getByRole("status")).toHaveTextContent("21–25 of 25");
  expect(log.getAllByText(/^v1\./)).toHaveLength(5);
  expect(log.queryByText("v1.30.0")).toBeNull();
  expect(log.getByRole("link", { name: /Full history/ })).toHaveAttribute("href", "https://github.com/wjbetech/blogfolio/blob/master/changelog/entries.json");
  fireEvent.click(newer);
  expect(log.getByRole("status")).toHaveTextContent("16–20 of 25");
});
