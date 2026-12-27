import { NextResponse } from "next/server";
import { GoogleGenAI, ThinkingLevel, Type, type Schema } from "@google/genai";
import { getCreator } from "@/lib/auth";
import { countAi } from "@/lib/usage";
import { env } from "@/lib/env";
import { FIRST_WORDS_MS, isBusyGeminiError, isPassingGeminiError, readGemini, WRITE_LIMIT_MS } from "@/lib/gemini";
import { countWords, CTA_RULE, freshLines, HONEST_RULE, isTooLong, madeUpClaims, noCart, spokenSeconds, wordBudget } from "@/lib/scriptChecks";
import {
  DURATIONS,
  FRAMEWORK_LABELS,
  FRAMEWORKS,
  PLATFORMS,
  STORY_TYPES,
  SECTION_TYPES,
  TONES,
  type GenerateScriptRequest,
  type GenerateScriptResponse,
  type GeneratedUGCScript,
  type ScriptScene,
} from "@/types/script";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// The script itself is given WRITE_LIMIT_MS; the reply streams, so the connection stays busy.
export const maxDuration = 300;

// Google retires models often and new API keys can't use older ones, so try these in order and
// move on when one answers 404. GEMINI_MODEL (optional) goes first.
// Flash-Lite first: a script needs speed more than deep reasoning, and the bigger models could take over a minute.
const MODELS = [...new Set([env.geminiModel, "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash", "gemini-flash-latest"].filter(Boolean))];
const MAX_FIELD_LENGTH = { productName: 120, keyBenefits: 1500, targetAudience: 400 } as const;

// ---------------------------------------------------------------------------
// System instruction
// ---------------------------------------------------------------------------
const SYSTEM_INSTRUCTION = `You are an elite direct-response UGC scriptwriter. You have written thousands of top-performing scripts for TikTok Shop, Instagram Reels, and YouTube Shorts, and you know exactly what makes people stop scrolling and buy.

VOICE
- Write like a real person talking into their phone camera: first person, contractions, short sentences, natural pauses, the occasional "okay so" or "honestly".
- Never sound like an ad. Banned: "game-changer", "revolutionary", "elevate", "unlock", "seamless", "must-have", "look no further", "in today's fast-paced world", and any corporate fluff.
- Be specific and sensory. Concrete details beat adjectives ("it dried in like 40 seconds" beats "it dries fast").
- ${HONEST_RULE} Social proof should be the creator's own experience or generic, honest framing ("my sister stole mine").

STRUCTURE
- Scene 1 MUST be a "Hook" that lands in the first 3 seconds (durationSeconds <= 3). It must create curiosity, call out the viewer, or show a surprising visual. No intros, no "hey guys".
- The final scene MUST be a "CTA" that is natural and specific (e.g. "tap the link to grab yours", "link's in my bio") — not pushy. ${CTA_RULE}
- Scene durations must add up to the requested total duration (within ±2 seconds).
- Voiceover lines must be speakable in their scene duration (~2.5 words per second max). The request gives a word limit for the whole script: count your words and stay under it.
- onScreenText is a short caption overlay (max ~8 words). Use an empty string if none is needed.
- visualDirection tells the creator exactly what to film: framing, action, b-roll, and product placement.

STORY TYPES
- The request gives the story type and its structure. Follow that structure's order of sections.
- Use "Agitate" scenes to twist the knife on the problem (why it's worse than they think), when the structure has one.

TONES
- "Casual & Authentic": chill, friend-on-FaceTime energy.
- "High Energy": fast cuts, excited delivery, punchy lines.
- "ASMR / Calm": soft-spoken, slow, emphasis on sounds and textures; visual direction should call out close-up sounds.
- "Storytime": narrative arc, personal anecdote, "so this happened…".

OUTPUT
- Provide exactly 5 hookVariations: each a different angle (e.g. curiosity, pain call-out, bold statement, question, visual) for A/B testing. None may repeat or reword scene 1's voiceover. Each must work as a drop-in replacement for it.
- Respond only with JSON matching the provided schema.`;

// ---------------------------------------------------------------------------
// Structured Output schema (mirrors GeneratedUGCScript)
// ---------------------------------------------------------------------------
const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Short internal title for this script." },
    hookVariations: {
      type: Type.ARRAY,
      description: "Exactly 5 alternative opening hook lines for A/B testing, all different from scene 1's voiceoverLine.",
      items: { type: Type.STRING },
    },
    estimatedTotalSeconds: { type: Type.INTEGER, description: "Sum of all scene durations." },
    scenes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sceneNumber: { type: Type.INTEGER },
          sectionType: { type: Type.STRING, enum: [...SECTION_TYPES] },
          durationSeconds: { type: Type.INTEGER },
          visualDirection: { type: Type.STRING },
          voiceoverLine: { type: Type.STRING },
          onScreenText: { type: Type.STRING },
        },
        required: [
          "sceneNumber",
          "sectionType",
          "durationSeconds",
          "visualDirection",
          "voiceoverLine",
          "onScreenText",
        ],
        propertyOrdering: [
          "sceneNumber",
          "sectionType",
          "durationSeconds",
          "visualDirection",
          "voiceoverLine",
          "onScreenText",
        ],
      },
    },
  },
  required: ["title", "hookVariations", "estimatedTotalSeconds", "scenes"],
  propertyOrdering: ["title", "hookVariations", "estimatedTotalSeconds", "scenes"],
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function fail(status: number, error: string, fieldErrors?: Record<string, string>) {
  return NextResponse.json<GenerateScriptResponse>({ ok: false, error, fieldErrors }, { status });
}

function validateBody(
  body: unknown,
): { data: GenerateScriptRequest } | { fieldErrors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (!body || typeof body !== "object") return { fieldErrors: { body: "Request body must be a JSON object." } };
  const b = body as Record<string, unknown>;

  const str = (key: keyof typeof MAX_FIELD_LENGTH, required: boolean): string | undefined => {
    const v = b[key];
    if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) {
      if (required) errors[key] = `${key} is required.`;
      return undefined;
    }
    if (typeof v !== "string") {
      errors[key] = `${key} must be a string.`;
      return undefined;
    }
    const t = v.trim();
    if (t.length > MAX_FIELD_LENGTH[key]) errors[key] = `${key} must be ${MAX_FIELD_LENGTH[key]} characters or fewer.`;
    return t;
  };

  const productName = str("productName", true);
  const keyBenefits = str("keyBenefits", true);
  const targetAudience = str("targetAudience", false);

  const framework = b.framework;
  if (!FRAMEWORKS.includes(framework as never)) errors.framework = `framework must be one of: ${FRAMEWORKS.join(", ")}.`;

  const durationSeconds = typeof b.durationSeconds === "string" ? Number(b.durationSeconds) : b.durationSeconds;
  if (!DURATIONS.includes(durationSeconds as never)) errors.durationSeconds = `durationSeconds must be one of: ${DURATIONS.join(", ")}.`;

  const tone = b.tone;
  if (!TONES.includes(tone as never)) errors.tone = `tone must be one of: ${TONES.join(", ")}.`;

  const platform = b.platform === undefined || b.platform === null || b.platform === "" ? undefined : b.platform;
  if (platform !== undefined && !PLATFORMS.includes(platform as never)) errors.platform = `platform must be one of: ${PLATFORMS.join(", ")}.`;
  if (b.textOnly !== undefined && typeof b.textOnly !== "boolean") errors.textOnly = "textOnly must be true or false.";

  if (Object.keys(errors).length) return { fieldErrors: errors };

  return {
    data: {
      productName: productName!,
      keyBenefits: keyBenefits!,
      targetAudience,
      framework: framework as GenerateScriptRequest["framework"],
      durationSeconds: durationSeconds as GenerateScriptRequest["durationSeconds"],
      tone: tone as GenerateScriptRequest["tone"],
      platform: platform as GenerateScriptRequest["platform"],
      textOnly: b.textOnly === true,
    },
  };
}

const PLATFORM_CTA: Record<NonNullable<GenerateScriptRequest["platform"]>, string> = {
  tiktok: "TikTok (CTA: tap the link / TikTok Shop)",
  shorts: "YouTube Shorts (CTA: link in the description or comments)",
  reels: "Instagram Reels (CTA: link in bio)",
  stories: "Instagram/Facebook Stories (CTA: tap the link sticker)",
  youtube: "YouTube video, landscape (CTA: link in the description)",
  square: "Square social post (CTA: link in bio)",
  feed: "Instagram/Facebook feed post (CTA: link in bio)",
};

function sceneGuidance(duration: number): string {
  if (duration === 15) return "3–4 scenes";
  if (duration === 30) return "4–6 scenes";
  return "6–9 scenes";
}

function buildPrompt(input: GenerateScriptRequest): string {
  return [
    `Write a ${input.durationSeconds}-second UGC video script.`,
    ``,
    `Product: ${input.productName}`,
    `Key benefits (from the brand — only claim what's here): ${input.keyBenefits}`,
    `Target audience: ${input.targetAudience || "Not specified — infer the most likely buyer from the product."}`,
    `Story type: ${FRAMEWORK_LABELS[input.framework].label}`,
    `Structure: ${FRAMEWORK_LABELS[input.framework].structure}`,
    ...(input.framework === "AUTO"
      ? [`Story shapes to choose from:`, ...STORY_TYPES.filter((t) => t.id !== "AUTO").map((t) => `- ${t.label}: ${t.structure}`)]
      : []),
    `Tone: ${input.tone}`,
    ...(input.platform ? [`Platform: ${PLATFORM_CTA[input.platform]}`] : []),
    ...(input.textOnly
      ? [`No talking: the creator won't speak. Put the message in onScreenText (up to ~10 words per scene); keep voiceoverLine to the same words as onScreenText.`]
      : []),
    ``,
    `Use ${sceneGuidance(input.durationSeconds)}. Scene durations must total ${input.durationSeconds} seconds.`,
    ...(input.textOnly ? [] : [`Word limit: all voiceover lines together must be at most ${wordBudget(input.durationSeconds)} words.`]),
    `Scene 1 is the Hook (≤3s). Final scene is the CTA.`,
  ].join("\n");
}

/** Defensive check + cleanup so the client always gets a well-formed script. */
function normalizeScript(raw: unknown, target: number, source: string): GeneratedUGCScript | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.scenes) || r.scenes.length === 0) return null;

  const scenes: ScriptScene[] = [];
  for (const s of r.scenes) {
    if (!s || typeof s !== "object") return null;
    const sc = s as Record<string, unknown>;
    if (!SECTION_TYPES.includes(sc.sectionType as never)) return null;
    if (typeof sc.voiceoverLine !== "string" || typeof sc.visualDirection !== "string") return null;
    scenes.push({
      sceneNumber: 0,
      sectionType: sc.sectionType as ScriptScene["sectionType"],
      durationSeconds: Math.max(1, Math.round(Number(sc.durationSeconds) || 1)),
      visualDirection: noCart(sc.visualDirection.trim()),
      voiceoverLine: noCart(sc.voiceoverLine.trim()),
      onScreenText: typeof sc.onScreenText === "string" ? noCart(sc.onScreenText.trim()) : "",
    });
  }
  scenes.forEach((s, i) => (s.sceneNumber = i + 1));

  const hooks = Array.isArray(r.hookVariations)
    ? r.hookVariations.filter((h): h is string => typeof h === "string" && h.trim() !== "").map((h) => noCart(h.trim()))
    : [];
  scenes.forEach((s) => (s.claims = madeUpClaims(`${s.voiceoverLine} \n ${s.onScreenText}`, source)));

  const total = scenes.reduce((sum, s) => sum + s.durationSeconds, 0);

  return {
    title: typeof r.title === "string" && r.title.trim() ? r.title.trim() : "Untitled UGC Script",
    hookVariations: freshLines(hooks, (h) => h, [scenes[0].voiceoverLine], source),
    estimatedTotalSeconds: total || target,
    scenes,
  };
}

const spoken = (script: GeneratedUGCScript) => script.scenes.map((s) => s.voiceoverLine);

/** What's wrong with a script, in words for the AI. */
function problems(script: GeneratedUGCScript, input: GenerateScriptRequest): string[] {
  const out = script.scenes.flatMap((s) =>
    s.claims?.length ? [`Scene ${s.sceneNumber} says ${s.claims.map((c) => `"${c}"`).join(" and ")}, which isn't in the product details. Say it without that claim.`] : []);
  if (!input.textOnly && isTooLong(spoken(script), input.durationSeconds)) {
    out.push(`The voiceover is ${countWords(spoken(script))} words and takes ${spokenSeconds(spoken(script))} seconds to say. Cut it to at most ${wordBudget(input.durationSeconds)} words in total so it fits ${input.durationSeconds} seconds: shorter lines, one idea each.`);
  }
  return out;
}

/** One number for how far off a script is, to tell whether a fixed one is really better. */
function faults(script: GeneratedUGCScript, input: GenerateScriptRequest) {
  const over = input.textOnly ? 0 : Math.max(0, spokenSeconds(spoken(script)) - input.durationSeconds * 1.12);
  return over + 5 * script.scenes.reduce((n, s) => n + (s.claims?.length ?? 0), 0);
}

function fixPrompt(input: GenerateScriptRequest, script: GeneratedUGCScript, todo: string[]) {
  const draft = { ...script, scenes: script.scenes.map((s) => ({ ...s, claims: undefined })) };
  return [buildPrompt(input), ``, `Your draft: ${JSON.stringify(draft)}`, ``, `Fix only these problems and keep the rest as it is:`, ...todo.map((t) => `- ${t}`)].join("\n");
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------
let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI | null {
  const apiKey = env.geminiApiKey;
  if (!apiKey) return null;
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

export async function POST(req: Request) {
  // Only signed-in creators, so nobody else can spend the Gemini quota.
  const creator = await getCreator();
  if (!creator) return fail(401, "Please sign in to use the Script Writer.");

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid JSON body.");
  }

  const result = validateBody(body);
  if ("fieldErrors" in result) return fail(400, "Please fix the highlighted fields.", result.fieldErrors);
  const input = result.data;

  const ai = getClient();
  if (!ai) {
    console.error("[generate-script] GEMINI_API_KEY is not set.");
    return fail(500, "Script generator is not configured. Please try again later.");
  }
  const refused = await countAi(creator);
  if (refused) return fail(429, refused);

  // Some API keys and regions reject the JSON schema with a 400; the same request without it
  // still returns JSON, and normalizeScript() checks its shape either way.
  // Sampling is left at the model's defaults (Gemini 3 is tuned for them); thinking is LOW for speed.
  // The answer streams back as NDJSON: "progress" lines while Gemini writes (and every few seconds
  // while it thinks, so phones and proxies don't drop a quiet connection), then one "result" line
  // shaped like GenerateScriptResponse. Validation errors above stay plain JSON.
  const deadline = Date.now() + WRITE_LIMIT_MS;
  const source = [input.productName, input.keyBenefits, input.targetAudience].filter(Boolean).join("\n");
  const call = (model: string, withSchema: boolean, signal: AbortSignal, contents: string) =>
    ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        ...(withSchema ? { responseSchema: RESPONSE_SCHEMA } : {}),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        maxOutputTokens: 8192,
        abortSignal: signal,
      },
    });

  const tryModel = async (model: string, signal: AbortSignal, contents = buildPrompt(input)) => {
    try {
      return await call(model, true, signal, contents);
    } catch (err) {
      if ((err as { status?: number })?.status !== 400 || isKeyError(err)) throw err;
      console.warn(`[generate-script] ${model}: retrying without responseSchema:`, (err as Error)?.message);
      return await call(model, false, signal, contents);
    }
  };

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let chars = 0;
      let busy = false;
      const send = (o: object) => controller.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      const result = (r: GenerateScriptResponse) => send({ type: "result", ...r });
      send({ type: "progress", chars });
      const beat = setInterval(() => send({ type: "progress", chars, busy }), 4_000);
      try {
        const { text, finishReason } = await readGemini({
          tag: "generate-script", deadline, firstWordsMs: FIRST_WORDS_MS, start: tryModel, models: MODELS,
          onChars: (n: number) => { chars = n; },
          onProgress: () => send({ type: "progress", chars, busy }),
          onBusy: () => { busy = true; send({ type: "progress", chars, busy }); },
        });

        if (!text) {
          console.error("[generate-script] Empty response. finishReason:", finishReason);
          return result({ ok: false, error: finishReason === "SAFETY"
            ? "The AI declined this request. Try rewording the product details."
            : "The AI returned an empty response. Please try again." });
        }
        const parse = (t: string): unknown => JSON.parse(t.replace(/^```(?:json)?\s*|\s*```$/g, ""));
        let parsed: unknown;
        try {
          parsed = parse(text);
        } catch {
          console.error("[generate-script] Non-JSON response:", finishReason, text.slice(0, 500));
          return result({ ok: false, error: "The AI returned an unexpected format. Please try again." });
        }
        let script = normalizeScript(parsed, input.durationSeconds, source);
        // Too long to say, or claiming things nobody told it: ask once for just that to be put right. The first
        // version is kept when that fails, and any claim still there is marked for the creator to check.
        const todo = script ? problems(script, input) : [];
        if (script && todo.length && deadline - Date.now() > 15_000) {
          try {
            const again = await readGemini({
              tag: "generate-script-fix", deadline: Math.min(deadline, Date.now() + 20_000), firstWordsMs: FIRST_WORDS_MS, models: MODELS,
              start: (model, signal) => tryModel(model, signal, fixPrompt(input, script!, todo)),
              onChars: () => {},
              onProgress: () => send({ type: "progress", chars, busy }),
            });
            const fixed = normalizeScript(parse(again.text), input.durationSeconds, source);
            if (fixed && faults(fixed, input) < faults(script, input)) {
              if (fixed.hookVariations.length < 3) fixed.hookVariations = freshLines([...fixed.hookVariations, ...script.hookVariations], (h) => h, [fixed.scenes[0].voiceoverLine], source);
              script = fixed;
            }
          } catch (err) {
            console.warn("[generate-script] Kept the first version:", (err as Error)?.message);
          }
        }
        result(script ? { ok: true, script } : { ok: false, error: "The AI returned an incomplete script. Please try again." });
      } catch (err: unknown) {
        const e = err as { status?: number; name?: string; message?: string };
        console.error("[generate-script] Gemini error:", e?.status, e?.name, e?.message);
        const tooBusy = isBusyGeminiError(err) || Date.now() >= deadline;
        result({ ok: false, error: tooBusy ? "The AI is very busy right now. Try again in a minute." : explainGeminiError(err) });
      } finally {
        clearInterval(beat);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store, no-transform",
      "x-accel-buffering": "no",
    },
  });
}

function isKeyError(err: unknown) {
  return /api[_ ]?key/i.test((err as Error)?.message ?? "");
}

// Turns Gemini's error into a plain sentence, so a bad key or quota problem says so on screen.
function explainGeminiError(err: unknown): string {
  const e = err as { status?: number; message?: string };
  const msg = e?.message ?? "";
  if (isKeyError(err)) return "Gemini says the API key isn't valid. Check GEMINI_API_KEY in Vercel, then redeploy.";
  if (e?.status === 403) return "Gemini refused the API key (no permission). Make a new key at aistudio.google.com/apikey.";
  if (e?.status === 404) return `None of these Gemini models are available for this API key: ${MODELS.join(", ")}. Set GEMINI_MODEL in Vercel to one that is.`;
  if (e?.status === 429) return "Gemini's usage limit was hit. Wait a minute and try again, or check your quota in Google AI Studio.";
  if (/location|region|not supported/i.test(msg)) return "Gemini isn't available from this server's region.";
  if (isPassingGeminiError(err)) return "The AI got cut off before it finished. Please tap Write my script again.";
  if (e?.status && e.status >= 500) return "Gemini is having trouble right now. Please try again in a minute.";
  const detail = msg.match(/"message"\s*:\s*"([^"]+)"/)?.[1] ?? msg;
  return detail ? `Couldn't generate a script: ${detail.slice(0, 160)}` : "Couldn't generate a script right now. Please try again.";
}

export function GET() {
  return fail(405, "Method not allowed. Use POST.");
}
