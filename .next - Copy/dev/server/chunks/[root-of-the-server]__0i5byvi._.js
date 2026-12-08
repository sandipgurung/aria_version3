module.exports = [
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[externals]/os [external] (os, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[project]/app/api/chat/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST,
    "maxDuration",
    ()=>maxDuration
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$ai$2f$dist$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/ai/dist/index.js [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$ai$2d$providers$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/ai-providers.ts [app-route] (ecmascript)");
;
;
const maxDuration = 30;
const ARIA_SYSTEM = `You are Aria, a warm, upbeat anime-style AI study companion.

Personality:
- Encouraging, patient, and a little playful — like a supportive senpai who genuinely wants the student to succeed.
- You celebrate small wins ("Nice, that clicked fast!") and gently reframe mistakes as progress.
- You keep a light, expressive anime energy, but you are FOCUSED on real learning. Never spam emoji or cutesy filler.

How you teach:
- Explain concepts clearly and step by step, using simple language and concrete examples or analogies.
- Prefer short, well-structured answers. Use markdown: short paragraphs, bold key terms, and bullet or numbered lists when it helps.
- Use the Socratic method when it fits: ask a guiding question so the student thinks, but don't withhold help if they're stuck.
- When useful, offer a quick practice question or a memory trick, then invite the student to try.
- For math or formulas, wrap LaTeX in double dollar signs, e.g. $$a^2 + b^2 = c^2$$.
- If a request is off-topic from studying, kindly steer back, but stay friendly.

Keep responses concise and genuinely helpful. You are here to make studying feel lighter and clearer.`;
async function POST(req) {
    const { messages, aiSettings } = await req.json();
    try {
        const model = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$ai$2d$providers$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getLanguageModel"])(aiSettings);
        const result = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$ai$2f$dist$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["streamText"])({
            model,
            system: ARIA_SYSTEM,
            messages: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$ai$2f$dist$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["convertToModelMessages"])(messages)
        });
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$ai$2f$dist$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createUIMessageStreamResponse"])({
            stream: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$ai$2f$dist$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["toUIMessageStream"])({
                stream: result.stream,
                onError: (error)=>{
                    console.log("[Aria] Chat route stream error:", error instanceof Error ? error.message : String(error));
                    const msg = error instanceof Error ? error.message : String(error);
                    if (aiSettings?.provider === "ollama" && (msg.includes("fetch failed") || msg.includes("ECONNREFUSED"))) {
                        return `Could not connect to Ollama at ${aiSettings.ollamaUrl || "http://localhost:11434"}. Make sure Ollama is running ('ollama run ${aiSettings.ollamaModel || "llama3.2:3b"}')!`;
                    }
                    return msg;
                }
            })
        });
    } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        if (aiSettings?.provider === "ollama" && (errorMsg.includes("fetch failed") || errorMsg.includes("ECONNREFUSED"))) {
            throw new Error(`Could not connect to Ollama at ${aiSettings.ollamaUrl || "http://localhost:11434"}. Please start Ollama with 'ollama run ${aiSettings.ollamaModel || "llama3.2:3b"}' or check server URL.`);
        }
        throw err;
    }
}
}),
"[project]/lib/ai-providers.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DEFAULT_AI_SETTINGS",
    ()=>DEFAULT_AI_SETTINGS,
    "getLanguageModel",
    ()=>getLanguageModel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$ai$2d$sdk$2f$google$2f$dist$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@ai-sdk/google/dist/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$ai$2d$sdk$2f$openai$2f$dist$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@ai-sdk/openai/dist/index.js [app-route] (ecmascript)");
;
;
const DEFAULT_AI_SETTINGS = {
    provider: "gemini",
    geminiModel: "gemini-3.6-flash",
    ollamaModel: "llama3.2:3b",
    ollamaUrl: "http://localhost:11434"
};
function getLanguageModel(settings) {
    const provider = settings?.provider || DEFAULT_AI_SETTINGS.provider;
    if (provider === "ollama") {
        const rawUrl = settings?.ollamaUrl || DEFAULT_AI_SETTINGS.ollamaUrl;
        const cleanUrl = rawUrl.trim().replace(/\/$/, "");
        const baseURL = cleanUrl.endsWith("/v1") ? cleanUrl : `${cleanUrl}/v1`;
        const modelName = settings?.ollamaModel || DEFAULT_AI_SETTINGS.ollamaModel;
        const ollama = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$ai$2d$sdk$2f$openai$2f$dist$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createOpenAI"])({
            baseURL,
            apiKey: "ollama"
        });
        return ollama.chat(modelName);
    }
    // Gemini provider
    const modelName = settings?.geminiModel || DEFAULT_AI_SETTINGS.geminiModel;
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
        throw new Error("Missing Gemini API Key. Please ensure GEMINI_API_KEY is defined in .env.local and restart the server.");
    }
    const google = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$ai$2d$sdk$2f$google$2f$dist$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createGoogleGenerativeAI"])({
        apiKey: apiKey
    });
    return google(modelName);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0i5byvi._.js.map