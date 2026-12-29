import { createRenderer, type Update } from "./LandscapeRenderer";

let render: ReturnType<typeof createRenderer>;
let ready = false;
self.onmessage = ({ data }: MessageEvent<{ layers: OffscreenCanvas[] } | Update>) => {
  if ("layers" in data) {
    render = createRenderer(data.layers);
    return;
  }
  render(data);
  if (!ready && "scene" in data) {
    ready = true;
    // Allow the first paint to reach the transferred surfaces, even on pause.
    const notify = () => self.postMessage("painted");
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(notify);
    else notify();
  }
};
