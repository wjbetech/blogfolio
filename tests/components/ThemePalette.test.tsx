import React from "react";
import { act, render, screen, fireEvent } from "@testing-library/react";
import ThemeAside from "@/components/ThemeSelector/ThemeAside/ThemeAside";
import userEvent from "@testing-library/user-event";
import { ColorThemes, themeTone } from "@/lib/theme";

describe("Theme interaction", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  afterEach(() => jest.restoreAllMocks());

  it("filters previews by tone without changing the saved theme", async () => {
    localStorage.setItem("site:theme", "kiln");
    const user = userEvent.setup();
    render(<ThemeAside />);
    await user.click(screen.getByRole("button", { name: "Theme settings" }));
    const dialog = await screen.findByRole("dialog");
    for (const name of ["Light", "Dark", "All"]) {
      const filter = screen.getByRole("button", { name });
      await user.click(filter);
      expect(filter).toHaveAttribute("aria-pressed", "true");
      const expected = ColorThemes.filter(theme => name === "All" || themeTone(theme) === name.toLowerCase());
      const previews = dialog.querySelectorAll<HTMLElement>("[data-palette-id] [data-theme]");
      expect(Array.from(previews, element => element.dataset.theme)).toEqual(expected.map(theme => theme.id));
      expect(document.documentElement.dataset.theme).toBe("kiln");
      expect(localStorage.getItem("site:theme")).toBe("kiln");
    }
    expect(screen.getByRole("button", { name: "Blackrock Kiln" })).toHaveAttribute("aria-pressed", "true");
  });

  it("lets the keyboard explore the row and apply a theme explicitly", async () => {
    const user = userEvent.setup();
    render(<ThemeAside />);
    const toggle = screen.getByRole("button", { name: "Theme settings" });
    await user.click(toggle);
    await screen.findByRole("dialog");
    await user.tab();
    expect(screen.getByRole("button", { name: "Welcome Theme" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: ColorThemes.at(-1)!.name })).toHaveFocus();
    await user.keyboard("{Home}{ArrowRight}{ArrowRight}{ArrowLeft}");
    const ulduar = screen.getByRole("button", { name: "Ulduar" });
    expect(ulduar).toHaveFocus();
    expect(ulduar).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.dataset.theme).toBe("welcome");
    await user.keyboard("{Enter}");
    expect(ulduar).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem("site:theme")).toBe("ulduar");
    await user.keyboard("{Escape}");
    expect(toggle).toHaveFocus();
  });

  it("measures the lazy drawer on first open, then applies a named palette without losing focus", async () => {
    jest.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(308);
    render(<ThemeAside />);

    const themeToggle = screen.getByRole("button", { name: "Theme settings" });
    expect(screen.queryByText("Welcome Theme")).not.toBeInTheDocument();
    fireEvent.click(themeToggle);

    const paletteButton = await screen.findByRole("button", { name: "Blackrock Kiln" });
    expect(document.documentElement.style.getPropertyValue("--theme-drawer-height")).toBe("308px");
    act(() => paletteButton.focus());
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
