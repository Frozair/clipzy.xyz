import assert from "node:assert/strict";
import test from "node:test";
import { APP_STORE_URL, GOOGLE_PLAY_URL, sourceFrom, storeLinks } from "./storeLinks.js";

test("reads src from the query string, among other params", () => {
  assert.equal(sourceFrom("?src=x-reply"), "x-reply");
  assert.equal(sourceFrom("?utm_x=1&src=SHORT&t=2"), "short");
  assert.equal(sourceFrom(""), "");
  assert.equal(sourceFrom("?src="), "");
});

test("ignores a src that is not a plain short name", () => {
  assert.equal(sourceFrom("?src=%3Cscript%3E"), "");
  assert.equal(sourceFrom("?src=a b"), "");
  assert.equal(sourceFrom(`?src=${"a".repeat(40)}`), "");
});

test("no source keeps the plain store links", () => {
  assert.deepEqual(storeLinks(""), { appStore: APP_STORE_URL, googlePlay: GOOGLE_PLAY_URL });
});

test("Google Play gets the source as the install referrer", () => {
  const url = new URL(storeLinks("x-reply").googlePlay);
  assert.equal(url.searchParams.get("id"), "xyz.clipzy");
  const referrer = new URLSearchParams(url.searchParams.get("referrer"));
  assert.equal(referrer.get("utm_source"), "x-reply");
  assert.equal(referrer.get("utm_medium"), "social");
});

test("the App Store gets ct, and pt only when a provider token is set", () => {
  const plain = new URL(storeLinks("short", "").appStore);
  assert.equal(plain.searchParams.get("ct"), "short");
  assert.equal(plain.searchParams.get("pt"), null);
  const counted = new URL(storeLinks("short", "123456").appStore);
  assert.equal(counted.searchParams.get("pt"), "123456");
  assert.equal(counted.searchParams.get("ct"), "short");
});
