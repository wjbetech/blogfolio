import { ColorThemes } from "@/lib/theme/palettes";

const surfaces = ["bg-100", "bg-200", "bg-300"] as const;
const text = ["headline", "paragraph", "link"] as const;
const colors = [...surfaces, ...text, "button", "buttonText", "accent-100", "accent-200", "accent-300"] as const;
type Token = (typeof colors)[number] | "palette-border";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(start => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

it("gives every theme a unique id and color set", () => {
  const ids = ColorThemes.map(theme => theme.id);
  expect(ids).toEqual([...new Set(ids)]);
  const seen = new Map<string, string>();
  for (const theme of ColorThemes) {
    const key = colors.map(token => theme[token].toLowerCase()).sort().join();
    if (seen.has(key)) throw new Error(`${theme.id} duplicates the colors of ${seen.get(key)}`);
    seen.set(key, theme.id);
  }
});

describe.each(ColorThemes)("$id", palette => {
  it("uses six-digit hex colors", () => {
    for (const token of [...colors, "palette-border"] as const) {
      expect({ [token]: palette[token] }).toEqual({ [token]: expect.stringMatching(/^#[0-9a-f]{6}$/i) });
    }
  });

  it("keeps text and controls legible on their surfaces", () => {
    const failures: string[] = [];
    function check(ink: Token, base: Token, minimum: number) {
      const a = luminance(palette[ink]);
      const b = luminance(palette[base]);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (!(ratio >= minimum)) failures.push(`${ink} on ${base} is ${ratio.toFixed(3)}:1, requires ${minimum}:1`);
    }

    for (const bg of surfaces) {
      for (const ink of text) check(ink, bg, 4.5);
      if (bg !== "bg-300") {
        check("accent-100", bg, 3);
        check("accent-200", bg, 4.5);
      }
    }
    check("buttonText", "button", 4.5);
    check("palette-border", "bg-200", 3);
    expect(failures).toEqual([]);
  });
});
