import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import worker from "./handler.mjs";

const endpoint = "https://mail-api.hachile.org/api/applications";
const origin = "https://mail.hachile.org";
const config = JSON.parse(readFileSync(new URL("./wrangler.jsonc", import.meta.url), "utf8"));
const form = {
  name: "Lin+art@HACHILE.ORG",
  contact: "lin+reply@example.org",
  reference: "68d58c83-c7b5-40b5-95d4-04ce441944ed",
};

function post(fields = form, source = origin) {
  return new Request(endpoint, {
    method: "POST", headers: { Origin: source, "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  });
}

test("an application is sent to the configured owner with the applicant as Reply-To", async () => {
  const sent = [];
  const env = {
    SUBMISSIONS: { limit: async () => ({ success: true }) },
    MAIL: { send: async message => { sent.push(message); } },
  };
  const response = await worker.fetch(post({ ...form, to: "someone@example.org" }), env);
  assert.equal(response.status, 202);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
  assert.deepEqual(await response.json(), { accepted: true, reference: form.reference });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, config.send_email[0].destination_address);
  assert.equal(sent[0].replyTo, form.contact);
  assert.equal(sent[0].from.email, "apply@hachile.org");
  assert.equal(sent[0].subject, "Hachmail 邮箱申请");
  assert.ok(sent[0].text.includes("Lin+art@hachile.org") && sent[0].text.includes(form.reference));
});

test("only the application site can use the browser endpoint", async () => {
  const preflight = await worker.fetch(new Request(endpoint, { method: "OPTIONS", headers: { Origin: origin } }), {});
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Origin"), origin);
  const otherOrigin = await worker.fetch(post(form, "https://example.org"), {});
  assert.equal(otherOrigin.status, 403);
  assert.equal(otherOrigin.headers.get("Access-Control-Allow-Origin"), null);
  assert.equal((await worker.fetch(new Request(endpoint, { headers: { Origin: origin } }), {})).status, 405);
});

test("incomplete, invalid or oversized applications never reach the mail binding", async () => {
  for (const entry of [{ name: "another@different.org" }, { contact: "unfinished@" }, { reference: "" }]) {
    assert.equal((await worker.fetch(post({ ...form, ...entry }), {})).status, 400);
  }
  assert.equal((await worker.fetch(post({ ...form, name: "a".repeat(2100) }), {})).status, 413);
});

test("rate limits and transport errors leave the application unconfirmed", async () => {
  const limited = await worker.fetch(post(), { SUBMISSIONS: { limit: async () => ({ success: false }) } });
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("Retry-After"), "60");
  const error = await worker.fetch(post(), {
    SUBMISSIONS: { limit: async () => ({ success: true }) },
    MAIL: { send: async () => { throw new Error("Simulated transport failure"); } },
  });
  assert.equal(error.status, 503);
  assert.equal((await error.json()).accepted, undefined);
});
