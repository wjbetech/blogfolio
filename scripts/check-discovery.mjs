import assert from "node:assert/strict";
import sharp from "sharp";

// Read the built site's public HTML before hydration. Never follow sitemap links off localhost.
const port = Number(process.argv[2] ?? 3000);
const origin = new URL(`http://127.0.0.1:${port}`);
async function read(path) {
  const url = new URL(path, origin);
  assert.equal(url.origin, origin.origin);
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200, `${path} returned ${response.status}`);
  return { body: await response.text(), headers: response.headers };
}

const { body: sitemap } = await read("/sitemap.xml");
const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => new URL(match[1]));
assert.ok(urls.length > 0, "Empty sitemap");
const seen = new Set();
const nonces = new Set();
const cards = new Set();
const requiredTypes = new Map([
  ["/", ["Person", "WebSite"]],
  ["/projects", ["CollectionPage"]],
  ["/work", ["ProfilePage"]],
  ["/language-services", ["Service"]]
]);
for (const url of urls) {
  const path = url.pathname + url.search;
  assert.equal(url.origin, urls[0].origin);
  assert.ok(!seen.has(path), `Duplicate URL ${path}`);
  seen.add(path);
  const { body, headers } = await read(path);
  // Check the response before hydration. React can repair a rewritten email
  // link in the browser while leaving a CSP violation and a hydration error.
  const markup = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const emails = [...markup.matchAll(/<!--email_off-->([\s\S]*?)<!--\/email_off-->/g)];
  assert.equal(emails.length, path === "/contact" ? 2 : 1, `Missing Cloudflare exclusions on ${path}`);
  for (const [, block] of emails) {
    assert.match(block, /<a\b[^>]*href="mailto:[^"]+"[^>]*>[\s\S]*?<\/a>/, path);
  }
  assert.doesNotMatch(body, /email-decode\.min\.js|\/cdn-cgi\/l\/email-protection/, path);
  const canonical = body.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, `Missing canonical on ${path}`);
  assert.equal(new URL(canonical).href, url.href, `Wrong canonical on ${path}`);
  const socialUrl = body.match(/<meta property="og:url" content="([^"]+)"/)?.[1];
  assert.ok(socialUrl && new URL(socialUrl).href === url.href, `Wrong Open Graph URL on ${path}`);
  const preview = body.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  const twitter = body.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1];
  assert.ok(preview && preview === twitter && !preview.includes("placeholder.png"), `Invalid social preview on ${path}`);
  const image = new URL(preview);
  if (image.pathname.startsWith("/images/social/") && !cards.has(image.pathname)) {
    assert.equal(image.origin, url.origin);
    const response = await fetch(new URL(image.pathname, origin), { redirect: "manual", signal: AbortSignal.timeout(10000) });
    assert.equal(response.status, 200, image.pathname);
    const info = await sharp(await response.arrayBuffer()).metadata();
    assert.deepEqual([info.format, info.width, info.height], ["jpeg", 1200, 630], image.pathname);
    cards.add(image.pathname);
  }
  assert.equal(body.match(/<h1[ >]/g)?.length, 1, `Expected one H1 on ${path}`);
  assert.match(body, /<meta name="description" content="[^"]+"/, path);
  const policy = headers.get("content-security-policy") ?? "";
  const nonce = policy.match(/'nonce-([^']+)'/)?.[1];
  assert.ok(nonce && !nonces.has(nonce), `Missing or reused script nonce on ${path}`);
  nonces.add(nonce);
  assert.doesNotMatch(policy, /script-src [^;]*'unsafe-inline'/, path);
  const types = [];
  for (const [, attrs, data] of body.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (!attrs.includes('type="application/ld+json"')) continue;
    assert.ok(attrs.includes(`nonce="${nonce}"`), `JSON-LD nonce mismatch on ${path}`);
    types.push(JSON.parse(data)["@type"]);
  }
  const required = requiredTypes.get(path) ?? [];
  if (path.startsWith("/writing/")) required.push("BlogPosting");
  if (path.startsWith("/projects/") && path !== "/projects/astutr") required.push("CreativeWork");
  for (const type of required) assert.ok(types.includes(type), `Missing ${type} on ${path}`);
  console.log(path, types.join(", "));
}
for (const path of ["/", "/writing", "/projects", "/work", "/language-services", "/contact"]) {
  assert.ok(seen.has(path), `Missing sitemap entry for ${path}`);
}
assert.equal(cards.size, 7, "Expected seven distinct Seoul preview cards");
console.log(`Verified ${seen.size} pages and ${cards.size} social cards.`);
