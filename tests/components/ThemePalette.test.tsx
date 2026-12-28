import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ThemeAside from "@/components/ThemeSelector/ThemeAside/ThemeAside";

describe("Theme interaction", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  afterEach(() => jest.restoreAllMocks());

  it("measures the lazy drawer on first open, then applies a named palette without losing focus", async () => {
    jest.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(308);
    render(<ThemeAside />);

    const themeToggle = screen.getByRole("button", { name: "Theme settings" });
    expect(screen.queryByText("Welcome Theme")).not.toBeInTheDocument();
    fireEvent.click(themeToggle);

    const paletteButton = await screen.findByRole("button", { name: "Blackrock Kiln" });
    expect(document.documentElement.style.getPropertyValue("--theme-drawer-height")).toBe("308px");
    paletteButton.focus();
    fireEvent.click(paletteButton);
    expect(paletteButton).toHaveFocus();
    expect(paletteButton).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.getAttribute("data-theme")).toBe("kiln");
    expect(localStorage.getItem("site:theme")).toBe("kiln");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(themeToggle).toHaveFocus();
    expect(document.documentElement.style.getPropertyValue("--theme-drawer-height")).toBe("");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(themeToggle);
    expect(paletteButton).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.style.getPropertyValue("--theme-drawer-height")).toBe("308px");
  });
});
