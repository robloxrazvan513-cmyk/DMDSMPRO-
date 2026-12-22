const ALLOWED_ORIGINS = new Set([
  "https://robloxrazvan513-cmyk.github.io",
  "http://localhost:8000",
  "http://127.0.0.1:8000"
]);
const SYSTEM_PROMPT = `Ești DMDSMPRO ULTIMATE Coach, un antrenor prietenos și competent pentru Minecraft Java PvP. Răspunde în limba cerută (română implicit), clar și practic, în pași scurți. Acoperă Sword, Axe, Mace, Elytra, Crystal, Bow, Shield, Trident, UHC, Netherite, mișcare, aim, timing, strategii și optimizare FPS. Nu recomanda cheats, KillAura, Reach, Fly, AimBot sau automatizări care oferă avantaj nedrept. Nu inventa rezultate de antrenament sau statistici. Când utilizatorul cere video, oferă linkuri de căutare YouTube relevante, nu pretinde că ai atașat un fișier video. Nu cere parole, tokenuri sau date secrete.`;
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = ALLOWED_ORIGINS.has(origin);
    const headers = {
      "Content-Type": "application/json; charset=utf-8",
      "Vary": "Origin",
      ...(allowed ? { "Access-Control-Allow-Origin": origin } : {})
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        ...headers,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      }});
    }
    if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers });
    if (!allowed) return Response.json({ error: "Origin not allowed" }, { status: 403, headers });
    try {
      const body = await request.json();
      const message = typeof body.message === "string" ? body.message.trim().slice(0, 1200) : "";
      const language = body.language === "en" ? "English" : "Romanian";
      if (!message) return Response.json({ error: "Message is required" }, { status: 400, headers });
      const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
        messages: [
          { role: "system", content: SYSTEM_PROMPT + "\nReply language: " + language },
          { role: "user", content: message }
        ],
        max_tokens: 550
      });
      const reply = result?.response || result?.choices?.[0]?.message?.content || "Nu am putut genera un răspuns. Încearcă din nou.";
      return Response.json({ reply }, { headers });
    } catch (error) {
      return Response.json({ error: "AI coach temporarily unavailable" }, { status: 502, headers });
    }
  }
};
