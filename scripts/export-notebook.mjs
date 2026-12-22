#!/usr/bin/env node
// Export a marimo notebook to a static page and create its draft entry on /research. To attach a notebook to an
// existing entry, name the file after the entry and add its `notebook: "project/folder/file.py"` line first.
//   npm run notebook -- path/to/notebook.py [--code]
// Safe to rerun: it refreshes the export and never touches an entry that exists.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, resolve, sep } from "node:path";

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const args = process.argv.slice(2);
const withCode = args.includes("--code");
const [input, ...extra] = args.filter((a) => a !== "--code");
if (!input || extra.length || !existsSync(input) || !input.endsWith(".py")) fail("usage: npm run notebook -- path/to/notebook.py [--code]");

const notebook = resolve(input);
const source = readFileSync(notebook, "utf8");
const slug = basename(notebook, ".py").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
if (!slug) fail(`cannot make a page address from the file name: ${basename(notebook)}`);
const html = resolve("src/content/notebooks", `${slug}.html`);
const entries = [".mdx", ".md"].map((ext) => resolve("src/content/research", slug + ext));
const entry = entries.find((file) => existsSync(file)) ?? entries[0];
const partial = `${html}.partial`;

// Two notebooks can share a file name; never put one under the other's title.
const id = `notebook: ${JSON.stringify(notebook.split(sep).slice(-3).join("/"))}`;
if (existsSync(entry) && !readFileSync(entry, "utf8").split("\n").includes(id)) {
  fail(`${entry} is not for this notebook, nothing was changed; rename the notebook, or add this line to the entry:\n${id}`);
}
if (!/^# \/\/\/ script/m.test(source)) fail("the notebook needs a `# /// script` header that lists its packages (marimo edit --sandbox adds it)");

// Use the marimo version the notebook pins, so its stylesheet and output look as they do in the editor.
const marimo = source.match(/["']marimo(\[[^\]]*\])?\s*==\s*([\w.]+)["']/)?.[2];
mkdirSync(dirname(html), { recursive: true });
rmSync(partial, { force: true });
try {
  execFileSync(
    "uvx",
    [marimo ? `marimo@${marimo}` : "marimo", "export", "html", basename(notebook), "-o", partial, "--sandbox", withCode ? "--include-code" : "--no-include-code"],
    { cwd: dirname(notebook), stdio: "inherit" },
  );
} catch (error) {
  rmSync(partial, { force: true });
  fail(error.code === "ENOENT" ? "uvx not found: install uv (https://docs.astral.sh/uv)" : "marimo export failed, nothing was changed");
}
if (readFileSync(partial, "utf8").includes(homedir())) {
  rmSync(partial, { force: true });
  fail(`the export contains your home folder path (${homedir()}), nothing was changed; remove it from the notebook's output`);
}
renameSync(partial, html);

if (existsSync(entry)) {
  console.log(`updated ${html}\nkept ${entry}`);
} else {
  const title = source.match(/app_title\s*=\s*(["'])(.+?)\1/)?.[2] ?? slug.replaceAll("-", " ");
  const today = new Date().toISOString().slice(0, 10);
  writeFileSync(entry, `---
title: ${JSON.stringify(title)}
description: "One-line summary shown in the list."
abstract: "What you asked, how you tested it, and what you found."
date: ${today}
type: blog
${id}
draft: true
---
`);
  console.log(`created ${html}\ncreated ${entry}\nedit the entry, then set draft: false to publish`);
}
