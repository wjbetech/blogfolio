import { createRenderer, type Update } from "./LandscapeRenderer";

let render: ReturnType<typeof createRenderer>;
self.onmessage = ({ data }: MessageEvent<{ layers: OffscreenCanvas[] } | Update>) => {
  if ("layers" in data) render = createRenderer(data.layers);
  else render(data);
};
