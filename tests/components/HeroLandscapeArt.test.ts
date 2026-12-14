import { createFlags, createWeather, breeze } from "@/components/HomeDesigns/LandscapeDetails";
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
  Object.defineProperty(globalThis, "Path2D", { configurable: true, value: class Path {} });
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => canvasContext().context);
});

afterAll(() => {
  jest.restoreAllMocks();
  Reflect.deleteProperty(globalThis, "Path2D");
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
