import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";

test("the static game blocks inline scripts without relying on server.js", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i);
  assert.ok(policy && policy.index < html.search(/<(script|link)\b/i));
  assert.match(policy[1], /script-src 'self' https:\/\/www\.googletagmanager\.com;/);
  assert.doesNotMatch(policy[1], /'unsafe-inline'|'unsafe-eval'/);
  assert.doesNotMatch(html, /<script\b(?![^>]*\bsrc=)|\son\w+\s*=/i);
  assert.match(html, /<meta name="referrer" content="no-referrer">/);
});

test("local HTTP server sends security headers for pages and errors", {timeout: 10000}, async t => {
  const server = spawn(process.execPath, ["server.js"], {
    cwd: new URL("../", import.meta.url),
    env: {...process.env, HOST:"127.0.0.1", PORT:"0"}
  });
  t.after(() => server.kill());
  const [line] = await once(server.stdout, "data");
  const url = line.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  for (const [path, status] of [["/", 200], ["/missing.html", 404]]) {
    const response = await fetch(url + path, {method:"HEAD"});
    assert.equal(response.status, status);
    const h = response.headers;
    assert.equal(h.get("content-security-policy"), "frame-ancestors 'none'");
    assert.equal(h.get("x-frame-options"), "DENY");
    assert.equal(h.get("x-content-type-options"), "nosniff");
    assert.equal(h.get("referrer-policy"), "no-referrer");
    assert.match(h.get("permissions-policy"), /camera=\(\), microphone=\(\)/);
    assert.equal(h.has("strict-transport-security"), false);
  }
});
