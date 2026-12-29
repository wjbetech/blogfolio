import { createFlags, createWeather, breeze } from "@/components/HomeDesigns/LandscapeDetails";
import { createRenderer, hasPaintedSky } from "@/components/HomeDesigns/LandscapeRenderer";
import { landscapeLayout } from "@/components/HomeDesigns/LandscapeScene";
import { paintTemple } from "@/components/HomeDesigns/Temple";

function canvasContext() {
  const calls = new Map<string, jest.Mock>();
  const gradient = { addColorStop: jest.fn() };
  const context = new Proxy({
    getTransform: () => ({ a: 1 }),
    createRadialGradient: () => gradient,
    createLinearGradient: () => gradient,
  } as Record<string, unknown>, {
    get(target, property: string) {
      if (property in target) return target[property];
      if (!calls.has(property)) calls.set(property, jest.fn());
      return calls.get(property);
    },
  });
  return { context: context as unknown as CanvasRenderingContext2D, calls };
}

beforeAll(() => {
  Object.defineProperty(globalThis, "Path2D", { configurable: true, value: class Path {
    moveTo() {}
    lineTo() {}
    closePath() {}
    quadraticCurveTo() {}
    rect() {}
    addPath() {}
  } });
  Object.defineProperty(globalThis, "DOMMatrix", { configurable: true, value: class Matrix {
    translate() { return this; }
  } });
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => canvasContext().context);
});

afterAll(() => {
  jest.restoreAllMocks();
  Reflect.deleteProperty(globalThis, "Path2D");
  Reflect.deleteProperty(globalThis, "DOMMatrix");
});

it.each([
  { pixel: [255, 255, 255, 255], painted: false },
  { pixel: [0, 0, 0, 0], painted: false },
  { pixel: [43, 47, 61, 255], painted: true },
])("checks the mobile sky before replacing the preview with $pixel", ({ pixel, painted }) => {
  const canvas = document.createElement("canvas");
  const getImageData = jest.fn(() => ({ data: pixel }));
  Object.defineProperty(canvas, "getContext", { value: () => ({ getImageData }) });
  expect(hasPaintedSky(canvas)).toBe(painted);
  getImageData.mockImplementation(() => { throw new Error("Canvas unavailable"); });
  expect(hasPaintedSky(canvas)).toBe(false);
});

it("signals the first painted scene once, even with animation paused", async () => {
  jest.useFakeTimers();
  const previous = self.onmessage;
  const post = jest.spyOn(self, "postMessage").mockImplementation(() => {});
  try {
    await import("@/components/HomeDesigns/landscape.worker");
    const send = (data: unknown) => self.onmessage?.(new MessageEvent("message", { data }));
    send({ layers: Array.from({ length: 4 }, () => document.createElement("canvas")) });
    send({ playing: false });
    jest.advanceTimersByTime(32);
    expect(post).not.toHaveBeenCalled();

    const scene = {
      ...landscapeLayout(384, 643, 2),
      colors: { ink: "#EEE6D4", mist: "#24211F", jade: "#95AA78", gold: "#C6AE78", violet: "#C87C36", dark: true },
    };
    send({ scene });
    expect(post).not.toHaveBeenCalled();
    jest.advanceTimersByTime(32);
    expect(post).toHaveBeenCalledWith("painted");
    send({ scene });
    jest.advanceTimersByTime(32);
    expect(post).toHaveBeenCalledTimes(1);
  } finally {
    self.onmessage = previous;
    post.mockRestore();
    jest.useRealTimers();
  }
});

it("crops transparent rows, reuses the buffers on palette changes and stops painting on pause", () => {
  jest.useFakeTimers();
  try {
    const contexts = Array.from({ length: 4 }, canvasContext);
    const layers = contexts.map(({ context }) => {
      const canvas = document.createElement("canvas");
      Object.defineProperty(canvas, "getContext", { value: () => context });
      return canvas;
    });
    const render = createRenderer(layers);
    const scene = {
      ...landscapeLayout(320, 600, 2),
      colors: { ink: "#243654", mist: "#F2F5F8", jade: "#356F82", gold: "#87552C", violet: "#6D5C82", dark: false },
    };
    render({ scene });
    expect(layers.map(layer => layer.height)).toEqual([626, 466, 1200, 484]);
    const field = contexts[3].calls;
    expect(field.get("setTransform")).toHaveBeenCalledWith(2, 0, 0, 2, 0, -716);
    const height = jest.spyOn(layers[3], "height", "set");
    render({ scene: { ...scene, colors: { ...scene.colors, dark: true } } });
    expect(height).not.toHaveBeenCalled();
    const clears = field.get("clearRect")!;
    jest.advanceTimersByTime(80);
    expect(clears).toHaveBeenCalledTimes(2);
    render({ playing: true });
    jest.advanceTimersByTime(80);
    const painted = clears.mock.calls.length;
    expect(painted).toBeGreaterThan(2);
    // Only the birds, lights, flags, weather and grass animate. The mountains
    // and buildings should only have been painted once for each palette.
    expect(contexts[0].calls.get("clearRect")).toHaveBeenCalledTimes(2);
    expect(contexts[1].calls.get("clearRect")).toHaveBeenCalledTimes(2);
    expect(contexts[2].calls.get("clearRect")).toHaveBeenCalledTimes(painted);
    render({ playing: false });
    jest.advanceTimersByTime(80);
    expect(clears).toHaveBeenCalledTimes(painted);
    expect(contexts[2].calls.get("clearRect")).toHaveBeenCalledTimes(painted);
  } finally {
    jest.useRealTimers();
  }
});

it.each([[390, 776], [844, 390], [1440, 812]])("keeps seasonal weather clear of the introduction at %i × %i", (w, h) => {
  const { context, calls } = canvasContext();
  const weather = createWeather(w, h, "#243654");
  for (const time of [0, 30, 60, 90]) weather(context, time);

  // A raindrop starts with moveTo. Petals, leaves and snow use ellipse.
  for (const mark of ["moveTo", "ellipse"]) {
    const particles = calls.get(mark)!.mock.calls;
    expect(particles.length).toBeGreaterThan(0);
    expect(particles.some(([x, y]) => y < h * .62 && Math.abs(x / w - .5) < .22)).toBe(false);
  }
});

it("paints the temple with the selected theme colors", () => {
  const { context, calls } = canvasContext();

  expect(() => paintTemple(context, {
    ink: "#eee", mist: "#222", gold: "#f90", violet: "#89f",
  }, 240)).not.toThrow();
  expect(calls.get("fillRect")).toHaveBeenCalled();
  expect(calls.get("fill")).toHaveBeenCalled();
});

it("draws the waving Korean flag and seasonal weather", () => {
  const { context, calls } = canvasContext();
  const flags = createFlags(960, 280, 1, "#c33");
  flags(context, 2.5);
  const weather = createWeather(960, 540, "#eee");
  for (const time of [0, 30, 60, 90]) weather(context, time);

  expect(Number.isFinite(breeze(120, 2.5))).toBe(true);
  expect(calls.get("drawImage")).toHaveBeenCalled();
  expect(calls.get("ellipse")).toHaveBeenCalled();
  expect(calls.get("stroke")).toHaveBeenCalled();
});
