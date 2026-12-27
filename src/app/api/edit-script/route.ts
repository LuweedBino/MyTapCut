import { NextResponse } from "next/server";
import { Type, type Schema } from "@google/genai";
import { getCreator } from "@/lib/auth";
import { countAi } from "@/lib/usage";
import { EDIT_LIMIT_MS, FIRST_WORDS_MS, getGemini, streamGeminiJson } from "@/lib/gemini";
import { countWords, CTA_RULE, freshLines, HONEST_RULE, madeUpClaims, noCart, wordBudget } from "@/lib/scriptChecks";
import { SECTION_TYPES, TONES } from "@/types/script";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Build My Video With AI's "💬 Change my script" and "↻ 3 new hooks": the creator's current script plus a
// plain-English request in, the changed script out (same shape as /api/generate-script, plus a one-line
// summary of what changed). Streams NDJSON like generate-script.
// mode "write" (the voiceover recorder's ✨ AI script help) writes a brand-new script from a topic, a style
// (friendly, funny, …) and a length, with no current script needed; its "💬 Ask AI" chat then uses mode "edit".

type Scene = { sectionType: string; durationSeconds: number; visualDirection: string; voiceoverLine: string; onScreenText: string };

const SYSTEM_INSTRUCTION = `You edit short UGC video scripts for creators. You get the current script (as JSON) and the creator's request.
- Change only what the request asks for; keep every other scene's words as they are.
- Keep the creator's voice: first person, casual, contractions, short sentences. Never sound like an ad. Banned: "game-changer", "revolutionary", "elevate", "unlock", "seamless", "must-have".
- ${HONEST_RULE}
- ${CTA_RULE}
- Scene 1 stays the Hook (≤3 s) and the last scene stays the CTA, unless the request says otherwise.
- Voiceover lines must be speakable in their scene's seconds (~2.5 words per second). onScreenText stays short (≤ ~8 words).
- hookVariations: exactly 5 opening lines with different angles (curiosity, pain call-out, bold statement, question); each can replace scene 1's voiceover, and none may repeat or reword it. When asked for new hooks, make all 5 fresh and different from the current ones and from scene 1.
- When asked to write a brand-new script: 3–6 scenes, Hook first and CTA last, durations adding up to the requested length, written fully in the requested style (funny means genuinely funny, calm means slow and gentle, and so on), with visualDirection saying what to show on screen.
- When a style is given for an edit, keep the script in that style.
- changeSummary: one short, friendly sentence telling the creator what you changed (or what you wrote).
- Respond only with JSON matching the schema.`;

const SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    changeSummary: { type: Type.STRING },
    title: { type: Type.STRING },
    hookVariations: { type: Type.ARRAY, items: { type: Type.STRING } },
    scenes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sectionType: { type: Type.STRING, enum: [...SECTION_TYPES] },
          durationSeconds: { type: Type.INTEGER },
          visualDirection: { type: Type.STRING },
          voiceoverLine: { type: Type.STRING },
          onScreenText: { type: Type.STRING },
        },
        required: ["sectionType", "durationSeconds", "visualDirection", "voiceoverLine", "onScreenText"],
        propertyOrdering: ["sectionType", "durationSeconds", "visualDirection", "voiceoverLine", "onScreenText"],
      },
    },
  },
  required: ["changeSummary", "title", "hookVariations", "scenes"],
  propertyOrdering: ["changeSummary", "title", "hookVariations", "scenes"],
};

// One scene's line rewritten three ways ("✨ AI" chips under each scene in the maker).
const LINE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    options: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { voiceoverLine: { type: Type.STRING }, onScreenText: { type: Type.STRING } },
        required: ["voiceoverLine", "onScreenText"],
        propertyOrdering: ["voiceoverLine", "onScreenText"],
      },
    },
  },
  required: ["options"],
};

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function readScenes(v: unknown): Scene[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > 20) return null;
  const out: Scene[] = [];
  for (const s of v) {
    if (!s || typeof s !== "object") return null;
    const x = s as Record<string, unknown>;
    out.push({
      sectionType: SECTION_TYPES.includes(x.sectionType as never) ? String(x.sectionType) : "Demo/Solution",
      durationSeconds: Math.max(1, Math.min(60, Math.round(Number(x.durationSeconds) || 3))),
      visualDirection: noCart(str(x.visualDirection, 400)),
      voiceoverLine: noCart(str(x.voiceoverLine, 400)),
      onScreenText: noCart(str(x.onScreenText, 120)),
    });
  }
  return out;
}

export async function POST(req: Request) {
  const creator = await getCreator();
  if (!creator) return fail(401, "Please sign in to change your script.");
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return fail(400, "Invalid JSON body.");
  }
  const mode = body.mode === "hooks" ? "hooks" : body.mode === "line" ? "line" : body.mode === "write" ? "write" : "edit";
  const request = str(body.request, 500);
  const style = str(body.style, 60);
  const seconds = Math.max(10, Math.min(90, Math.round(Number(body.seconds) || 30)));
  const scenes = mode === "write" ? [] : readScenes(body.scenes);
  if (!scenes) return fail(400, "There's no script to change yet.");
  if (mode === "write" && !request) return fail(400, "Tell the AI what your video is about.");
  if (mode !== "hooks" && !request) return fail(400, "Type what you'd like to change.");
  const index = Math.round(Number(body.index));
  if (mode === "line" && !(index >= 0 && index < scenes.length)) return fail(400, "Pick a scene to change.");
  const ai = getGemini();
  if (!ai) return fail(500, "The script AI is not configured. Please try again later.");
  const refused = await countAi(creator);
  if (refused) return fail(429, refused);

  const tone = TONES.includes(body.tone as never) ? String(body.tone) : "";
  const contents = [
    `Product: ${str(body.product, 120) || "not given"}`,
    `Product details (only claim what's here): ${str(body.benefits, 1500) || "not given"}`,
    ...(tone ? [`Tone: ${tone}`] : []),
    ...(style ? [`Style: ${style}`] : []),
    ...(mode === "write"
      ? [
          "",
          `Request: write a brand-new voiceover script about: ${request}. Style: ${style || "friendly and natural"}. Total length: about ${seconds} seconds, so all voiceover lines together must be at most ${wordBudget(seconds)} words. Speak as the creator, first person.`,
        ]
      : [
          `Current hooks: ${JSON.stringify(Array.isArray(body.hooks) ? body.hooks.map((h) => str(h, 300)).filter(Boolean).slice(0, 4) : [])}`,
          `Current script: ${JSON.stringify({ title: str(body.title, 120), scenes })}`,
          "",
          mode === "hooks"
            ? "Request: write 5 brand-new hookVariations with different angles from the current ones. Keep every scene exactly as it is."
            : mode === "line"
              ? `Request: rewrite ONLY scene ${index + 1} (${scenes[index]?.sectionType}, ${scenes[index]?.durationSeconds} s). Give exactly 5 different options in "options", each a voiceoverLine plus a short matching onScreenText (≤ ~8 words). Style: ${request}. Each must still fit between the scene before and after it, be speakable in ${scenes[index]?.durationSeconds} s, and differ clearly from the current line and from each other.`
              : `Request: ${request}`,
          // Without this "make it shorter" could come back with the same number of words.
          ...(mode === "edit" && /short|trim|cut|less|faster/i.test(request)
            ? [`The voiceover is ${countWords(scenes.map((s) => s.voiceoverLine))} words now. If the request is to shorten it, use clearly fewer.`]
            : []),
        ]),
  ].join("\n");

  // Everything the creator told us: a claim that isn't in here was made up.
  const source = [body.product, body.benefits, body.audience, request].map((v) => str(v, 1500)).join("\n");

  const limits = {
    limitMs: EDIT_LIMIT_MS,
    firstWordsMs: FIRST_WORDS_MS,
    busyMessage: `The AI is very busy right now. ${mode === "write" ? "" : "Your script hasn't changed. "}Try again in a minute.`,
  };

  if (mode === "line")
    return streamGeminiJson({
      ...limits,
      tag: "edit-script",
      ai,
      contents,
      systemInstruction: SYSTEM_INSTRUCTION,
      schema: LINE_SCHEMA,
      what: "rewrite the line",
      finish: (parsed) => {
        const r = (parsed ?? {}) as Record<string, unknown>;
        const options = (Array.isArray(r.options) ? r.options : [])
          .map((o): Record<string, unknown> => (o && typeof o === "object" ? (o as Record<string, unknown>) : {}))
          .map((o) => ({ say: noCart(str(o.voiceoverLine, 400)), text: noCart(str(o.onScreenText, 120)) }))
          .filter((o) => o.say);
        const best = freshLines(options, (o) => `${o.say} \n ${o.text}`, [`${scenes[index].voiceoverLine} \n ${scenes[index].onScreenText}`], source)
          .map((o) => ({ ...o, claims: madeUpClaims(`${o.say} \n ${o.text}`, source) }));
        return best.length ? { ok: true, options: best } : { ok: false, error: "The AI didn't come up with options. Please try again." };
      },
    });

  return streamGeminiJson({
    ...limits,
    tag: "edit-script",
    ai,
    contents,
    systemInstruction: SYSTEM_INSTRUCTION,
    schema: SCHEMA,
    what: mode === "write" ? "write the script" : "change the script",
    finish: (parsed) => {
      const r = (parsed ?? {}) as Record<string, unknown>;
      const next = readScenes(r.scenes);
      if (!next) return { ok: false, error: "The AI returned an incomplete script. Please try again." };
      const hooks = (Array.isArray(r.hookVariations) ? r.hookVariations : []).map((h) => noCart(str(h, 300))).filter(Boolean);
      // New hooks also have to differ from the ones on screen.
      const old = mode === "hooks" && Array.isArray(body.hooks) ? body.hooks.map((h) => str(h, 300)).filter(Boolean) : [];
      const first = mode === "hooks" ? scenes[0].voiceoverLine : next[0].voiceoverLine;
      return {
        ok: true,
        summary: str(r.changeSummary, 240) || "Done.",
        script: { title: str(r.title, 120) || str(body.title, 120), hookVariations: freshLines(hooks, (h) => h, [first, ...old], source), scenes: next.map((s) => ({ ...s, claims: madeUpClaims(`${s.voiceoverLine} \n ${s.onScreenText}`, source) })) },
      };
    },
  });
}

export function GET() {
  return fail(405, "Method not allowed. Use POST.");
}
