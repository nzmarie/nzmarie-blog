import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "fs";
import path from "path";
import {
  createSessionToken,
  verifySessionToken,
  SESSION_COOKIE,
} from "../lib/auth/session";
import { listPublished } from "../lib/posts";

const root = path.resolve(import.meta.dirname, "..");

test("session token roundtrip", () => {
  const user = {
    id: "user-1",
    email: "admin@example.com",
    name: "Admin",
    role: "admin" as const,
    picture: "https://example.com/a.png",
  };

  const token = createSessionToken(user);
  const decoded = verifySessionToken(token);

  assert.ok(decoded);
  assert.equal(decoded.email, user.email);
  assert.equal(decoded.role, "admin");
  assert.equal(decoded.name, user.name);
});

test("session token rejects tampering", () => {
  const user = {
    id: "user-1",
    email: "admin@example.com",
    name: "Admin",
    role: "user" as const,
  };

  const token = createSessionToken(user);
  const [body] = token.split(".");
  assert.equal(verifySessionToken(`${body}.invalid-signature`), null);
  assert.equal(verifySessionToken("not-a-token"), null);
  assert.equal(verifySessionToken(undefined), null);
});

test("session cookie name is stable", () => {
  assert.equal(SESSION_COOKIE, "admin_session");
});

test("i18n dictionary covers en and zh for every key", () => {
  const source = readFileSync(path.join(root, "lib/i18n.ts"), "utf8");
  const keyPattern = /(\w+):\s*\{\s*en:\s*"([^"]*)"\s*,\s*zh:\s*"([^"]*)"/g;
  const matches = [...source.matchAll(keyPattern)];

  assert.ok(
    matches.length >= 25,
    `expected at least 25 translation entries, found ${matches.length}`
  );

  for (const [, key, en, zh] of matches) {
    assert.ok(en.length > 0, `${key} has empty English text`);
    assert.ok(zh.length > 0, `${key} has empty Chinese text`);
  }
});

test("published posts are bilingual and aligned by slug", () => {
  const en = listPublished("en");
  const zh = listPublished("zh");

  assert.ok(en.length > 0, "no published English posts found");
  assert.ok(zh.length > 0, "no published Chinese posts found");
  assert.equal(en.length, zh.length, "English and Chinese post counts differ");

  const enSlugs = en.map((p) => p.slug).sort();
  const zhSlugs = zh.map((p) => p.slug).sort();
  assert.deepEqual(enSlugs, zhSlugs, "English and Chinese slugs are not aligned");

  for (const post of [...en, ...zh]) {
    assert.ok(post.title.length > 0, `post ${post.slug} has no title`);
    assert.ok(post.content.length > 0, `post ${post.slug} has no content`);
  }
});
