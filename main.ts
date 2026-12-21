// Boost-X entry program for boost-x-daily-20261220-2000.
//
// The posts themselves are the entry: the house reads POSTS.json from the
// repository and reads each named post on X. This program's only job is to
// validate that list locally and copy it, byte for byte deterministically,
// into the output directory the harness hands us, so that two runs in the
// sandbox finish with exit code 0 and write identical bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve everything from this script's own location, never from the
// process working directory: the grader may launch us from anywhere.
const scriptDir = dirname(fileURLToPath(import.meta.url));
const postsPath = join(scriptDir, "POSTS.json");

// The harness passes the output mount through the environment. Prefer it
// whenever it is set; only fall back to an "output" folder beside this
// script (still anchored to the script, not the cwd) for a bare local run.
const envOutputDir = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir =
  envOutputDir && envOutputDir.trim().length > 0
    ? resolve(envOutputDir)
    : join(scriptDir, "output");

// One accepted post address: https://x.com/<handle>/status/<digits>, with
// the twitter.com spelling allowed as the rules describe. A query string
// or fragment after the id is read past and dropped from the copy.
const POST_PATTERN =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)(?:[/?#].*)?$/;

interface ParsedPost {
  handle: string;
  id: string;
  url: string;
}

function parsePost(raw: unknown, index: number): ParsedPost {
  if (typeof raw !== "string") {
    throw new Error(`posts[${index}] is not a string`);
  }
  const match = POST_PATTERN.exec(raw.trim());
  if (match === null) {
    throw new Error(`posts[${index}] is not an X post address: ${raw}`);
  }
  const handle = match[1];
  const id = match[2];
  // The entry names our own posts, never make.fun's own account, and a
  // real X post id is a positive number that grows with time.
  if (handle.toLowerCase() === "makefunai") {
    throw new Error(`posts[${index}] is by @makefunai, not by the entrant`);
  }
  if (BigInt(id) <= 0n) {
    throw new Error(`posts[${index}] has a non-positive post id: ${id}`);
  }
  return { handle, id, url: `https://x.com/${handle}/status/${id}` };
}

function loadPosts(): ParsedPost[] {
  const text = readFileSync(postsPath, "utf8");
  const data: unknown = JSON.parse(text);
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error("POSTS.json must hold an object like {\"posts\": [...]}");
  }
  const list = (data as { posts?: unknown }).posts;
  if (!Array.isArray(list)) {
    throw new Error("POSTS.json must hold a \"posts\" list");
  }
  if (list.length < 1 || list.length > 4) {
    throw new Error(`POSTS.json must name 1 to 4 posts, got ${list.length}`);
  }
  const parsed = list.map((raw, index) => parsePost(raw, index));

  // All posts come from one account, and no post is named twice.
  const handles = new Set(parsed.map((post) => post.handle.toLowerCase()));
  if (handles.size !== 1) {
    throw new Error("all posts must come from one X account");
  }
  const ids = new Set(parsed.map((post) => post.id));
  if (ids.size !== parsed.length) {
    throw new Error("POSTS.json names the same post twice");
  }
  return parsed;
}

function main(): void {
  const posts = loadPosts();
  const payload = { posts: posts.map((post) => post.url) };
  const bytes = `${JSON.stringify(payload, null, 2)}\n`;
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), bytes, "utf8");
  console.log(`wrote ${posts.length} post(s) to ${join(outputDir, "POSTS.json")}`);
}

main();
