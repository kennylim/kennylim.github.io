import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { bibtex } from "../src/lib/bibtex.ts";

const script = new URL("export-notebook.mjs", import.meta.url).pathname;

/** An empty site folder, a notebook, and a fake `uvx` that writes $FAKE_HTML to -o and exits with $FAKE_EXIT. */
function setup() {
  const dir = mkdtempSync(join(tmpdir(), "notebook-"));
  mkdirSync(join(dir, "bin"));
  mkdirSync(join(dir, "src/content/research"), { recursive: true });
  const uvx = join(dir, "bin/uvx");
  writeFileSync(uvx, `#!/bin/sh
echo "$@" > "${dir}/args"
while [ "$1" != "-o" ]; do shift; done
printf '%s' "$FAKE_HTML" > "$2"
exit "\${FAKE_EXIT:-0}"
`);
  chmodSync(uvx, 0o755);
  writeFileSync(join(dir, "My Study.py"), '# /// script\n# dependencies = ["marimo==0.26.1"]\n# ///\napp = marimo.App(app_title="A \\"fine\\" study")\n'.replaceAll('\\"', "'"));
  const run = (env = {}, extra = []) =>
    spawnSync(process.execPath, [script, "My Study.py", ...extra], {
      cwd: dir, encoding: "utf8", env: { ...process.env, PATH: `${dir}/bin:${process.env.PATH}`, FAKE_HTML: "v1", ...env },
    });
  const html = join(dir, "src/content/notebooks/my-study.html");
  const entry = join(dir, "src/content/research/my-study.mdx");
  return { dir, run, html, entry };
}

test("export creates the page and a draft entry, without code, on the pinned marimo", () => {
  const { dir, run, html, entry } = setup();
  assert.equal(run().status, 0);
  assert.equal(readFileSync(html, "utf8"), "v1");
  assert.match(readFileSync(entry, "utf8"), /title: "A 'fine' study"[\s\S]*type: notebook\ndraft: true/);
  assert.match(readFileSync(join(dir, "args"), "utf8"), /^marimo@0\.26\.1 .*--sandbox --no-include-code/);
});

test("a rerun refreshes the page and keeps the edited entry", () => {
  const { run, html, entry } = setup();
  run();
  writeFileSync(entry, "edited");
  assert.equal(run({ FAKE_HTML: "v2" }).status, 0);
  assert.equal(readFileSync(html, "utf8"), "v2");
  assert.equal(readFileSync(entry, "utf8"), "edited");
});

test("a failed export or a leaked home path keeps the last good page", () => {
  const { run, html } = setup();
  run();
  assert.equal(run({ FAKE_HTML: "broken", FAKE_EXIT: "1" }).status, 1);
  assert.equal(run({ FAKE_HTML: `error in ${homedir()}/x.py` }).status, 1);
  assert.equal(readFileSync(html, "utf8"), "v1");
  assert.ok(!existsSync(`${html}.partial`));
});

test("a run killed mid-write is fixed by running again", () => {
  const { dir, run, html, entry } = setup();
  mkdirSync(join(dir, "src/content/notebooks"));
  writeFileSync(`${html}.partial`, "half a pa"); // what a killed export leaves behind
  assert.equal(run().status, 0);
  assert.equal(readFileSync(html, "utf8"), "v1");
  assert.ok(existsSync(entry) && !existsSync(`${html}.partial`));
});

test("bibtex escapes special characters and names every author", () => {
  const out = bibtex({ slug: "x", title: "R&D at 100%", authors: ["Ken Lim", "Ada Byron"], date: new Date("2026-01-01"), url: "https://kennylim.com/research/x/" });
  assert.match(out, /^@misc\{lim2026-x,/);
  assert.ok(out.includes("{{R\\&D at 100\\%}}") && out.includes("{Ken Lim and Ada Byron}") && out.includes("{2026}"));
});

test("the build has no draft pages, and old links redirect", () => {
  const root = new URL("..", import.meta.url).pathname;
  const outDir = mkdtempSync(join(tmpdir(), "site-"));
  execFileSync("npx", ["astro", "build", "--outDir", outDir], { cwd: root, stdio: "pipe" });
  assert.ok(existsSync(join(outDir, "research/index.html")));
  assert.ok(!existsSync(join(outDir, "research/the-2026-data-ai-stack")));
  for (const [old, to] of [["experience", "/"], ["what-i-do", "/"], ["writing", "/research/"], ["writing/the-2026-data-ai-stack", "/research/"]]) {
    assert.ok(readFileSync(join(outDir, old, "index.html"), "utf8").includes(`url=${to}"`), old);
  }
});
