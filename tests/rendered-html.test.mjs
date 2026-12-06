import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render(path) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${path}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("renders the bilingual portfolio home pages", async () => {
  for (const [path, expected] of [["/zh", "我的产品经历"], ["/en", "Things I've Built"]]) {
    const response = await render(path);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
    const html = await response.text();
    assert.match(html, new RegExp(expected, "i"));
    assert.match(html, /6a23f4cb000000001503d12d/);
    assert.match(html, /6b128693000000002a0110c1/);
    assert.match(html, new RegExp(path === "/zh" ? "视频 Demo" : "Video demo"));
    assert.match(html, /spoken-english-collector-library\.png/);
    assert.doesNotMatch(html, /V1\.0\.0 · RELEASED/);
  }
});

test("renders all six project cases in both languages", async () => {
  const slugs = ["rescue-ducks", "reading-lens", "job-tracker", "spoken-english-collector", "tencent-bootcamp", "portfolio"];
  for (const locale of ["zh", "en"]) {
    for (const slug of slugs) {
      const response = await render(`/${locale}/projects/${slug}`);
      assert.equal(response.status, 200, `${locale}/${slug}`);
      const html = await response.text();
      assert.match(html, /Chelsea Zhao/);
      assert.doesNotMatch(html, /Your site is taking shape|codex-preview/);
    }
  }
});

test("redirects legacy learning-tool routes to Reading Lens", async () => {
  for (const locale of ["zh", "en"]) {
    const response = await render(`/${locale}/projects/agora`);
    assert.equal(response.status, 307);
    assert.equal(new URL(response.headers.get("location")).pathname, `/${locale}/projects/reading-lens`);
  }
});

test("renders the bilingual product workflow with honest evidence boundaries", async () => {
  for (const [locale, expected] of [["zh", "从发现问题到持续经营的产品闭环"], ["en", "The product loop, from discovery to sustained value"]]) {
    const response = await render(`/${locale}/projects/tencent-bootcamp`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, new RegExp(expected));
    assert.match(html, /data-status="applied"/);
    assert.match(html, /data-status="framework"/);
    assert.match(html, new RegExp(`href="/${locale}/projects/rescue-ducks"`));
  }
});

test("keeps the product workflow exclusive to the methods case", async () => {
  for (const slug of ["rescue-ducks", "reading-lens", "job-tracker", "spoken-english-collector", "portfolio"]) {
    const response = await render(`/zh/projects/${slug}`);
    assert.equal(response.status, 200);
    assert.doesNotMatch(await response.text(), /class="product-process shell"/);
  }
});

test("keeps the root route pointed at Chinese", async () => {
  const response = await render("/");
  assert.ok([301, 302, 303, 307, 308].includes(response.status));
  assert.equal(new URL(response.headers.get("location"), "http://localhost").pathname, "/zh");
});

test("reinitialises reveal animations after client-side route changes", async () => {
  const source = await readFile(new URL("../components/ExperienceMotion.tsx", import.meta.url), "utf8");
  assert.match(source, /usePathname/);
  assert.match(source, /\[pathname\]/);
});

test("serves portfolio images directly without the Vinext optimizer endpoint", async () => {
  for (const [path, expectedImage] of [
    ["/zh", "/hero-chelsea.png"],
    ["/zh/projects/rescue-ducks", "/rescue-ducks-cover.jpg"],
    ["/zh/projects/tencent-bootcamp", "/tencent-foundation.png"],
    ["/zh/projects/portfolio", "/hero-chelsea.png"],
  ]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.doesNotMatch(html, /\/_vinext\/image/);
    assert.match(html, new RegExp(expectedImage.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});
