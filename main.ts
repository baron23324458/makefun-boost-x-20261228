// Entry program for the make.fun "Boost make.fun's newest posts on X"
// bounty round of 28 December 2026.
//
// The entry itself is the list of quote-post addresses in POSTS.json.
// This program only hands that list to the grader: it copies POSTS.json
// from the bot directory into the output directory, byte for byte.
// It uses nothing but the Node standard library, touches no network,
// reads no clock, and prints nothing when it succeeds.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The grader mounts the repository at /bot and collects results from
// /output, but both locations can be overridden through the
// environment so the same program can be tried locally first.
const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const sourcePath = join(botDir, "POSTS.json");
const targetPath = join(outputDir, "POSTS.json");

// Before handing the list over, sanity-check its shape locally so a
// malformed POSTS.json fails here, loudly, instead of at grading.
// The bounty takes one to four post addresses, each one an X status
// URL, and no address may repeat.
const parsed: unknown = JSON.parse(readFileSync(sourcePath, "utf8"));
const posts =
  parsed !== null && typeof parsed === "object" && "posts" in parsed
    ? (parsed as { posts: unknown }).posts
    : null;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list between one and four posts");
}

const statusUrl = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !statusUrl.test(post)) {
    throw new Error(`not an X status address: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`duplicate post address: ${post}`);
  }
  seen.add(post);
}

// Make sure the output directory exists before copying into it; a
// missing directory should not be the reason an entry fails.
mkdirSync(outputDir, { recursive: true });

// Copy the file exactly as it stands; the validation above reads it
// but never rewrites it, so two runs always write the same bytes.
copyFileSync(sourcePath, targetPath);
