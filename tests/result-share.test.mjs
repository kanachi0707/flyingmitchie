import assert from "node:assert/strict";
import test from "node:test";
import { buildPost } from "../result-share.js";

const url = "https://flying.kanachi.art/";

test("Ocean Rush shares the actual score, rank and time with a mention", () => {
  const post = buildPost("Ocean Rush","12,750","03:40.120","RANK A",url);
  assert.ok(post.includes("Ocean Rush / RANK A / 12,750点 / 03:40.120"));
  assert.ok(post.includes("#フライングみっちー @kanachi0707"));
  assert.ok(post.endsWith(url));
  assert.ok(!post.includes("称号"));
});

test("Ocean Rush includes the earned title with the rank and canonical link", () => {
  const post = buildPost("Ocean Rush","5,197,950","01:54.668","RANK S",url,"七つの海の覇者");
  assert.ok(post.includes("「七つの海の覇者」の称号を獲得"));
  assert.ok(post.includes("RANK S / 5,197,950点 / 01:54.668"));
  assert.ok(post.includes("@kanachi0707"));
  assert.ok(post.endsWith(url));
});

test("Classic can share a zero score without an Ocean rank", () => {
  const post = buildPost("街 Nice Run","0","00:00:07","",url);
  assert.ok(post.includes("街 Nice Run / 0点 / 00:00:07"));
  assert.ok(post.includes("@kanachi0707"));
  assert.ok(!post.includes("RANK"));
});

test("the post names both visible titles in carousel order", () => {
  const post = buildPost("Ocean Rush","3,187,950","01:59.668","RANK S",url,["蒼海のエース","リングの達人"]);
  assert.ok(post.includes("「蒼海のエース」「リングの達人」"));
  assert.ok(post.includes("@kanachi0707"));
});
