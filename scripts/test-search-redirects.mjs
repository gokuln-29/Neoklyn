// Run with node --import tsx scripts/test-search-redirects.mjs after next build.
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import React from "react";
globalThis.React = React;
const load = createRequire(import.meta.url);
const routes = load("../.next/routes-manifest.json");
const cases = [
  ["website-development-cost-guide", "insights/website-development-cost-guide"],
  ["ai-code-review-checklist", "insights/ai-code-review-checklist"],
  ["ai-agents-and-automation-evolved", "insights/shipping-production-ai-agents"],
  ["headless-shopify-vs-woocommerce-d2c", "services/ecommerce"],
  ["shopify-plus-vs-woocommerce-enterprise", "services/ecommerce", true],
];
for (const [slug, target, article] of cases) {
  const source = "/insights/" + slug + (article ? "" : "/opengraph-image");
  const rule = routes.redirects.find(r => !r.has && new RegExp(r.regex).test(source));
  assert.equal(rule?.statusCode,308);
  const destination = rule.destination.replace(":slug",slug);
  assert.equal(destination,"/" + target + (article ? "" : "/opengraph-image/main"));
  assert.ok(existsSync(".next/server/app/" + target + ".html"));
  if (!article) {
    assert.ok(routes.dynamicRoutes.some(r => new RegExp(r.regex).test(destination)));
    const [area, name] = target.split("/");
    if (area === "insights") {
      const html = readFileSync(".next/server/app/" + target + ".html","utf8");
      assert.ok(html.includes('https://neoklyn.com' + destination + '"'));
    }
    const render = load("../src/app/" + area + "/[slug]/opengraph-image.tsx").default;
    const image = await render({params:Promise.resolve({slug:name}),id:"main"});
    const bytes = Buffer.from(await image.arrayBuffer());
    assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
    assert.equal(bytes.readUInt32BE(16),1200);
    assert.equal(bytes.readUInt32BE(20),630);
  }
  console.log(source, "->",destination);
}
