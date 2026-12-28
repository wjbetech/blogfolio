import { act, fireEvent, render, screen } from "@testing-library/react";
import BlogToc from "@/components/Blog/BlogToc";

const originalMatchMedia = window.matchMedia;
const media = Object.assign(new EventTarget(), { matches: false });

function Article({ second = true }: { second?: boolean }) {
  return (
    <>
      <BlogToc />
      <div className="article-body">
        <h2 id="one">First section</h2>
        {second && <h3 id="two">Second section</h3>}
      </div>
    </>
  );
}

function nextFrame() {
  act(() => jest.advanceTimersToNextFrame());
}

beforeEach(() => {
  jest.useFakeTimers();
  media.matches = false;
  window.matchMedia = jest.fn().mockReturnValue(media);
  jest.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(3000);
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it("measures headings only while the disclosure is open and coalesces scroll events", () => {
  const { container } = render(<Article />);
  nextFrame();
  const details = container.querySelector("details")!;
  const position = jest.spyOn(document.getElementById("two")!, "getBoundingClientRect")
    .mockReturnValue({ top: 400 } as DOMRect);
  fireEvent.scroll(window);
  nextFrame();
  expect(position).not.toHaveBeenCalled();

  fireEvent.click(details.querySelector("summary")!);
  fireEvent(details, new Event("toggle"));
  nextFrame();
  expect(screen.getByRole("link", { name: "First section" })).toHaveAttribute("aria-current", "location");
  position.mockClear().mockReturnValue({ top: 60 } as DOMRect);
  fireEvent.scroll(window);
  fireEvent.scroll(window);
  nextFrame();
  expect(position).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("link", { name: "Second section" })).toHaveAttribute("aria-current", "location");
});

it("switches between a single desktop navigation and the mobile disclosure on resize", () => {
  media.matches = true;
  const { container } = render(<Article />);
  nextFrame();
  expect(container.querySelector("details")).toBeNull();
  expect(screen.getByRole("link", { name: "Second section" })).toHaveAttribute("href", "#two");
  media.matches = false;
  act(() => { media.dispatchEvent(new Event("change")); });
  expect(container.querySelector("details")).not.toHaveAttribute("open");
  expect(container.querySelectorAll("nav")).toHaveLength(1);
});

it("waits for at least two headings and catches late-rendered sections", async () => {
  media.matches = true;
  const { rerender } = render(<Article second={false} />);
  nextFrame();
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  rerender(<Article />);
  expect(await screen.findByRole("navigation", { name: "Table of contents" })).toBeVisible();
});
