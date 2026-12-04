/*
 * Closed-beta relay for the Esoteric Tarot 3D web page (Cloudflare Worker).
 *
 * The page sends { code, prompt }. The relay checks the beta passcode, forwards the
 * prompt to the model through OpenRouter with a key that only lives here, and streams
 * the answer back. It stores nothing and logs no request content.
 *
 * Settings (Worker > Settings > Variables and Secrets):
 *   OPENROUTER_API_KEY  secret, required. Use a key with a small credit limit.
 *   BETA_CODE           secret, required. The passcode shared with testers.
 *   MODEL               text, optional. Default: deepseek/deepseek-v4.1-flash
 *   DAILY_LIMIT         text, optional. Default: 100 readings per UTC day.
 *   REASONING           text, optional. off (default, answers start quickly), low, medium or high.
 * Optional KV binding named COUNTER turns the daily limit on.
 */

const ALLOWED_ORIGINS = ["https://gloriaowowo.github.io"];
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const MAX_PROMPT_CHARS = 8000;
const MAX_TOKENS = 6000;

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function reply(status, error, headers) {
  return new Response(JSON.stringify({ error }), { status, headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = ALLOWED_ORIGINS.includes(origin) || LOCAL_ORIGIN.test(origin);
    const cors = allowed ? corsHeaders(origin) : {};

    if (request.method === "OPTIONS") return new Response(null, { status: allowed ? 204 : 403, headers: cors });
    if (!allowed) return reply(403, "origin", cors);
    if (request.method !== "POST") return reply(405, "method", cors);
    if (!env.OPENROUTER_API_KEY || !env.BETA_CODE) return reply(503, "not_configured", cors);

    let body;
    try { body = await request.json(); } catch (e) { return reply(400, "bad_json", cors); }
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const prompt = typeof body.prompt === "string" ? body.prompt : "";
    if (code !== env.BETA_CODE) return reply(401, "code", cors);
    if (!prompt.trim() || prompt.length > MAX_PROMPT_CHARS) return reply(400, "prompt", cors);

    if (env.COUNTER) {
      const day = new Date().toISOString().slice(0, 10);
      const used = parseInt((await env.COUNTER.get(day)) || "0", 10);
      const limit = parseInt(env.DAILY_LIMIT || "100", 10);
      if (used >= limit) return reply(429, "daily_limit", cors);
      await env.COUNTER.put(day, String(used + 1), { expirationTtl: 172800 });
    }

    const thinking = (env.REASONING || "off").toLowerCase();
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.OPENROUTER_API_KEY}`, "Content-Type": "application/json", "X-Title": "tarot-beta" },
      body: JSON.stringify({
        model: env.MODEL || "deepseek/deepseek-v4.1-flash",
        messages: [{ role: "user", content: prompt }],
        stream: true,
        max_tokens: MAX_TOKENS,
        reasoning: thinking === "off" ? { enabled: false } : { effort: thinking, exclude: true },
      }),
    });
    if (!upstream.ok || !upstream.body) return reply(upstream.status === 402 || upstream.status === 429 ? 402 : 502, "upstream", cors);

    return new Response(upstream.body, { status: 200, headers: { ...cors, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" } });
  },
};
