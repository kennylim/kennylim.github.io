import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join } from "node:path";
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
  const run = (env = {}, extra = [], notebook = "My Study.py") =>
    spawnSync(process.execPath, [script, notebook, ...extra], {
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
  assert.match(readFileSync(entry, "utf8"), /title: "A 'fine' study"[\s\S]*type: blog\nnotebook: ".+\/My Study\.py"\ndraft: true/);
  assert.match(readFileSync(join(dir, "args"), "utf8"), /^marimo@0\.26\.1 .*--sandbox --no-include-code/);
});

test("a rerun refreshes the page and keeps the edited entry", () => {
  const { run, html, entry } = setup();
  run();
  const edited = readFileSync(entry, "utf8").replace("draft: true", "draft: false");
  writeFileSync(entry, edited);
  assert.equal(run({ FAKE_HTML: "v2" }).status, 0);
  assert.equal(readFileSync(html, "utf8"), "v2");
  assert.equal(readFileSync(entry, "utf8"), edited);
});

test("a notebook never replaces another one, or an article, with the same name", () => {
  const { dir, run, html, entry } = setup();
  run();
  for (const other of [`notebook: "elsewhere/My Study.py"`, "type: blog"]) {
    writeFileSync(entry, `---\n${other}\n---\n`);
    const result = run({ FAKE_HTML: "v2" });
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(`/${basename(dir)}/My Study.py"`));
    assert.equal(readFileSync(html, "utf8"), "v1");
  }
});

test("two projects can both have notebooks/My Study.py without mixing them up", () => {
  const { dir, run, html } = setup();
  for (const project of ["a", "b"]) {
    mkdirSync(join(dir, project, "notebooks"), { recursive: true });
    writeFileSync(join(dir, project, "notebooks/My Study.py"), readFileSync(join(dir, "My Study.py")));
  }
  assert.equal(run({}, [], "a/notebooks/My Study.py").status, 0);
  assert.equal(run({ FAKE_HTML: "v2" }, [], "b/notebooks/My Study.py").status, 1);
  assert.equal(readFileSync(html, "utf8"), "v1");
});

test("a notebook attached to a .md entry does not create a second entry", () => {
  const { run, entry } = setup();
  run();
  renameSync(entry, entry.replace(/mdx$/, "md"));
  assert.equal(run().status, 0);
  assert.ok(!existsSync(entry));
});

test("unknown arguments and a notebook without its package list are refused", () => {
  const { dir, run, html } = setup();
  assert.equal(run({}, ["--include-code"]).status, 1);
  writeFileSync(join(dir, "My Study.py"), "import marimo\n");
  assert.match(run().stderr, /needs a `# \/\/\/ script` header/);
  assert.ok(!existsSync(html));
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
  const out = bibtex({ slug: "x", title: "R&D at 100%", authors: ["Ken Lim", "Ada Byron"], date: new Date("2026-01-01"), url: "https://kennylim.com/research/x/", venue: "Under review", doi: "10.1/x" });
  assert.match(out, /^@misc\{lim2026-x,/);
  assert.ok(out.includes("{{R\\&D at 100\\%}}") && out.includes("{Ken Lim and Ada Byron}") && out.includes("{2026}") && out.includes("{Under review}") && out.includes("{10.1/x}"));
});
