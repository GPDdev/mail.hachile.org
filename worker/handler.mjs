import { contactAddress, domain, requestedName } from "../fields.mjs";

const site = "https://mail.hachile.org";
const mailbox = "hejiale.ai@outlook.com";
const maxBytes = 2048;
const cors = {
  "Access-Control-Allow-Origin": site,
  "Vary": "Origin",
  "Cache-Control": "no-store",
};

function reply(status, data, headers = {}) {
  return Response.json(data, { status, headers: { ...cors, ...headers } });
}

async function smallJson(request) {
  if (!request.body) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "";
  let size = 0;
  for await (const chunk of request.body) {
    size += chunk.byteLength;
    if (size > maxBytes) throw new RangeError("Body too large");
    text += decoder.decode(chunk, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== "/api/applications") return new Response(null, { status: 404 });
    if (request.headers.get("Origin") !== site) return new Response(null, { status: 403 });
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        ...cors,
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "600",
      } });
    }
    if (request.method !== "POST") return reply(405, { error: "method" }, { Allow: "POST, OPTIONS" });
    if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return reply(415, { error: "content_type" });
    }
    let fields;
    try {
      fields = await smallJson(request);
    } catch (error) {
      return reply(error instanceof RangeError ? 413 : 400, { error: "invalid_form" });
    }
    const name = requestedName(fields?.name);
    const contact = contactAddress(fields?.contact);
    const reference = fields?.reference;
    if (!name || !contact || typeof reference !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reference)) {
      return reply(400, { error: "invalid_form" });
    }
    try {
      const source = request.headers.get("CF-Connecting-IP") || "unknown";
      const limit = await env.SUBMISSIONS.limit({ key: source });
      if (!limit.success) return reply(429, { error: "please_wait" }, { "Retry-After": "60" });
      await env.MAIL.send({
        from: { name: "Hachmail", email: "apply" + domain },
        to: mailbox,
        replyTo: contact,
        subject: "Hachmail 邮箱申请",
        text: [
          "想申请的地址：" + name + domain,
          "申请人填写的联系邮箱：" + contact,
          "申请编号：" + reference,
          "",
          "在此邮件中点回复，即可联系申请人。",
        ].join("\n"),
      });
      return reply(202, { accepted: true, reference });
    } catch (error) {
      console.error("Hachmail submission failed", error?.code || "WORKER_ERROR");
      return reply(503, { error: "temporarily_unavailable" });
    }
  },
};
