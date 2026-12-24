import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import { promisify } from "node:util";

const root = new URL("..", import.meta.url).pathname;

/** Builds the site with these files added to its content, and returns the output folder. */
async function build(extra = {}) {
  const dir = mkdtempSync(join(tmpdir(), "site-"));
  for (const f of ["src", "public", "astro.config.mjs", "package.json", "tsconfig.json"]) cpSync(join(root, f), join(dir, f), { recursive: true });
  // Link each package, not the whole folder: Astro and Vite keep caches inside node_modules, and builds must not share them.
  mkdirSync(join(dir, "node_modules"));
  for (const p of readdirSync(join(root, "node_modules"))) if (!p.startsWith(".")) symlinkSync(join(root, "node_modules", p), join(dir, "node_modules", p));
  mkdirSync(join(dir, "src/content/notebooks"), { recursive: true });
  for (const [path, text] of Object.entries(extra)) writeFileSync(join(dir, "src/content", path), text);
  await promisify(execFile)(process.execPath, [join(root, "node_modules/astro/bin/astro.mjs"), "build"], { cwd: dir });
  return join(dir, "dist");
}
const essays = ["the-2026-data-ai-stack", "evolution-of-data-architectures"];
const isDraft = (slug) => /^draft: true$/m.test(readFileSync(join(root, `src/content/research/${slug}.mdx`), "utf8"));

// The builds are slow and independent, so they run at the same time.
describe("build", { concurrency: true }, () => {
  test("drafts are not built or listed, works sit under their category, and old links redirect", async () => {
    const work = (draft) => `---\ntitle: T\ndescription: D\ndate: 2999-01-01\ntype: paper\nnotebook: "n/x.py"\ndraft: ${draft}\n---\n`;
    const dist = await build({
      "research/zz-live.mdx": work(false), "notebooks/zz-live.html": "live notebook",
      "research/zz-hidden.mdx": work(true), "notebooks/zz-hidden.html": "hidden notebook",
      "research/zz-blog.mdx": "---\ntitle: T\ndescription: D\ndate: 2999-01-02\ntype: blog\ntags: [zz-topic]\ndraft: false\n---\n",
    });
    assert.equal(readFileSync(join(dist, "research/zz-live/notebook.html"), "utf8"), "live notebook");
    for (const page of ["index.html", "research/index.html"]) {
      const html = readFileSync(join(dist, page), "utf8");
      assert.ok(html.includes("/research/zz-live/"), page);
      assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${page} needs exactly one h1`);
      for (const draft of ["zz-hidden", ...essays.filter(isDraft)]) {
        assert.ok(!html.includes(draft), `${page} lists ${draft}`);
        assert.ok(!existsSync(join(dist, "research", draft)), draft);
      }
    }
    // The mascot's movements are partly worked out at build time: each one it uses must exist and hold real numbers.
    const home = readFileSync(join(dist, "index.html"), "utf8");
    const css = home + [...home.matchAll(/href="(\/[^"]+\.css)"/g)].map(([, file]) => readFileSync(join(dist, file), "utf8")).join("");
    const keyword = /^(?:-?[\d.].*|none|linear|ease|ease-in|ease-out|ease-in-out|step-end|infinite|alternate|both|)$/;
    const used = [...css.matchAll(/animation(?:-name)?:([^;}]+)/g)].flatMap(([, value]) => value.replace("!important", "").replace(/[\w-]+\([^)]*\)/g, "").split(/[\s,]+/)).filter((word) => !keyword.test(word));
    for (const name of ["thigh", "fore", "carry", "draw", "draw-fore", "ink-0"]) assert.ok(used.includes(name), `the mascot does not use ${name}`);
    for (const name of new Set(used)) assert.match(css, new RegExp(`@keyframes ${name}\\s*\\{`), `${name} has no keyframes`);
    assert.doesNotMatch(css, /(?:NaN|Infinity)(?:deg|px|%|[);}])/);
    const research = readFileSync(join(dist, "research/index.html"), "utf8");
    const order = ['id="paper"', "/research/zz-live/", 'id="blog"', "/research/zz-blog/"].map((part) => research.indexOf(part));
    assert.ok(order[0] > 0 && order.every((at, i) => i === 0 || at > order[i - 1]), `${order}`);
    for (const [old, to] of [["experience", "/"], ["what-i-do", "/"], ["writing", "/research/"], ...essays.map((e) => [`writing/${e}`, "/research/"])]) {
      assert.ok(readFileSync(join(dist, old, "index.html"), "utf8").includes(`url=${to}"`), old);
    }
  });

  test("an entry that does not say whether it is a draft fails the build", async () => {
    await assert.rejects(build({ "research/zz.mdx": "---\ntitle: T\ndescription: D\ndate: 2026-01-01\ntype: paper\n---\n" }), /draft/);
  });
});
