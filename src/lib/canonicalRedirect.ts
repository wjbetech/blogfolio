/** Canonicalize public requests arriving through the trusted Cloudflare tunnel. */
export function getCanonicalRedirect(host: string | null, forwardedProtocol: string | null, pathname: string, search: string) {
  const hostname = host?.toLowerCase().split(":")[0];
  if (hostname !== "wjbeast.com" && hostname !== "www.wjbeast.com") return undefined;
  const protocol = forwardedProtocol?.split(",")[0].trim().toLowerCase();
  if (hostname === "wjbeast.com" && protocol !== "http") return undefined;

  const target = new URL("https://wjbeast.com");
  target.pathname = pathname;
  target.search = search;
  return target;
}
