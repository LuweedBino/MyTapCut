import { GoogleGenAI, ThinkingLevel, type Schema } from "@google/genai";
import { env } from "@/lib/env";

// Google retires models often and new API keys can't use older ones, so try these in order and
// move on when one answers 404. GEMINI_MODEL (optional) goes first.
// Flash-Lite first: script work needs speed more than deep reasoning.
export const GEMINI_MODELS = [
  ...new Set([env.geminiModel, "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash", "gemini-flash-latest"].filter(Boolean)),
] as string[];

let client: GoogleGenAI | null = null;
export function getGemini(): GoogleGenAI | null {
  const apiKey = env.geminiApiKey;
  if (!apiKey) return null;
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

export function isKeyError(err: unknown) {
  return /api[_ ]?key/i.test((err as Error)?.message ?? "");
}

// Turns Gemini's error into a plain sentence, so a bad key or quota problem says so on screen.
export function explainGeminiError(err: unknown, what = "generate a script"): string {
  const e = err as { status?: number; message?: string };
  const msg = e?.message ?? "";
  if (isKeyError(err)) return "Gemini says the API key isn't valid. Check GEMINI_API_KEY in Vercel, then redeploy.";
  if (e?.status === 403) return "Gemini refused the API key (no permission). Make a new key at aistudio.google.com/apikey.";
  if (e?.status === 404) return `None of these Gemini models are available for this API key: ${GEMINI_MODELS.join(", ")}. Set GEMINI_MODEL in Vercel to one that is.`;
  if (e?.status === 429) return "Gemini's usage limit was hit. Wait a minute and try again, or check your quota in Google AI Studio.";
  if (/location|region|not supported/i.test(msg)) return "Gemini isn't available from this server's region.";
  if (isPassingGeminiError(err)) return "The AI got cut off before it finished. Please try again.";
  if (e?.status && e.status >= 500) return "Gemini is having trouble right now. Please try again in a minute.";
  const detail = msg.match(/"message"\s*:\s*"([^"]+)"/)?.[1] ?? msg;
  return detail ? `Couldn't ${what}: ${detail.slice(0, 160)}` : `Couldn't ${what} right now. Please try again.`;
}

type Result = { ok: boolean; [k: string]: unknown };

/**
 * Asks Gemini for JSON and streams the answer back as NDJSON: "progress" lines while it writes (and
 * every 4 s while it thinks, so phones and proxies keep the connection), then one "result" line made
 * by `finish(parsed)`. Tries each model on 404, and retries without the schema on a 400.
 */
// Gemini sometimes cuts a streamed answer short (the SDK then throws "Incomplete JSON segment at
// the end"), or is briefly overloaded. Those are worth another try (see readGemini).
export function isPassingGeminiError(err: unknown) {
  const e = err as { status?: number; message?: string };
  if (e?.status && (e.status >= 500 || e.status === 408)) return true;
  return /incomplete json|unexpected end|terminated|socket|ECONNRESET|fetch failed|network|premature/i.test(e?.message ?? "");
}

type GeminiStream = AsyncIterable<{ text?: string; candidates?: { finishReason?: string }[] }>;

// How long a model may stay silent before it's dropped, and how long a script request may take in all. The editor's own limits (video-agent.js, video-voiceover.js) sit 5 s above these.
export const FIRST_WORDS_MS = 10_000;
export const EDIT_LIMIT_MS = 45_000;
export const WRITE_LIMIT_MS = 60_000;
const BACKUP_MS = 4_000; // silent this long: ask the next model too, and keep whichever writes first
const AGAIN_MS = 3_000; // an overloaded model rests this long before its next go, then twice as long
const MAX_CUTS = 6;
const MAX_AT_ONCE = 3;
const MAX_ASKS = 12;

/** True when Gemini was overloaded, stuck or out of time, rather than refusing the request. */
export function isBusyGeminiError(err: unknown) {
  const e = err as { status?: number; name?: string };
  return (e?.status ?? 0) >= 500 || e?.name === "TimeoutError" || e?.name === "AbortError";
}

const slowError = (message: string) => Object.assign(new Error(message), { name: "TimeoutError" });

function isWholeJson(text: string) {
  try {
    return typeof JSON.parse(text) === "object";
  } catch {
    return false;
  }
}

type GeminiAnswer = { text: string; finishReason?: string };

/**
 * Reads one answer from the first model to start writing. With `firstWordsMs`: when the newest model is
 * still silent after BACKUP_MS the next one is asked as well, a model silent for `firstWordsMs` is dropped,
 * and overloaded models get another go after the rest (MAX_ASKS in all). Without it, one model at a time.
 * A model whose answer was cut short was working, so it's asked again before the overloaded ones (MAX_CUTS
 * goes; two without `firstWordsMs`). Nothing runs past `deadline`.
 */
export function readGemini(opts: {
  tag: string;
  deadline: number;
  start: (model: string, signal: AbortSignal) => Promise<GeminiStream>;
  onChars: (n: number) => void;
  onProgress: () => void;
  onBusy?: () => void;
  firstWordsMs?: number;
  models?: string[];
}): Promise<GeminiAnswer> {
  const { tag, deadline, start, onChars, onProgress, onBusy, firstWordsMs, models = GEMINI_MODELS } = opts;
  return new Promise((resolve, reject) => {
    const queue = models.map((model) => ({ model, at: 0 })); // `at`: not before this time
    const running = new Set<AbortController>();
    const cuts = new Map<string, number>();
    const rests = new Map<string, number>();
    let writer: AbortController | null = null; // the model whose words we're keeping
    let asks = 0;
    let lastErr: unknown;
    let over = false;
    let backup: ReturnType<typeof setTimeout> | undefined;
    const total = setTimeout(() => end(() => reject(slowError("Out of time"))), Math.max(1_000, deadline - Date.now()));

    function end(settle: () => void) {
      if (over) return;
      over = true;
      clearTimeout(total);
      clearTimeout(backup);
      settle();
      running.forEach((ctl) => ctl.abort());
    }

    // Asks the next model if there's room, else gives up once nobody is left to wait for.
    function next() {
      clearTimeout(backup);
      if (over || writer) return;
      const room = running.size < (firstWordsMs ? MAX_AT_ONCE : 1) && (!lastErr || Date.now() < deadline - 5_000);
      // The first one that's rested enough, else the one that will be soonest.
      const now = Date.now();
      const item = room && asks < MAX_ASKS ? queue.find((q) => q.at <= now) ?? [...queue].sort((x, y) => x.at - y.at)[0] : undefined;
      if (!item) {
        if (!running.size) end(() => reject(lastErr));
        return;
      }
      const wait = item.at - now;
      if (wait > 0) {
        backup = setTimeout(next, wait);
        return;
      }
      queue.splice(queue.indexOf(item), 1);
      asks++;
      ask(item.model);
      if (firstWordsMs) {
        backup = setTimeout(() => {
          if (queue.length && asks < MAX_ASKS && running.size < MAX_AT_ONCE) onBusy?.();
          next();
        }, BACKUP_MS);
      }
    }

    async function ask(model: string) {
      const ctl = new AbortController();
      running.add(ctl);
      let quiet: ReturnType<typeof setTimeout> | undefined;
      let giveUp: (err: Error) => void = () => {};
      const stopped = new Promise<never>((_, no) => { giveUp = no; });
      stopped.catch(() => {});
      // Restarted by every piece of the answer, so a model that stops halfway is dropped too.
      const listen = () => {
        clearTimeout(quiet);
        if (firstWordsMs) quiet = setTimeout(() => giveUp(slowError("Nothing written yet")), firstWordsMs);
      };
      listen();
      let text = "";
      ctl.signal.addEventListener("abort", () => giveUp(slowError("Not needed any more")));
      try {
        // Raced against `stopped`, so a request that ignores the abort signal can't hold things up.
        const gen = (await Promise.race([start(model, ctl.signal), stopped]))[Symbol.asyncIterator]();
        let finishReason: string | undefined;
        let sentAt = 0;
        for (;;) {
          const { done, value: chunk } = await Promise.race([gen.next(), stopped]);
          if (over || (writer && writer !== ctl)) return;
          if (done) break;
          text += chunk.text ?? "";
          finishReason = chunk.candidates?.[0]?.finishReason ?? finishReason;
          if (!text) continue;
          listen();
          if (!writer) {
            writer = ctl;
            clearTimeout(backup);
            running.forEach((other) => other !== ctl && other.abort());
          }
          onChars(text.length);
          if (Date.now() - sentAt > 600) {
            onProgress();
            sentAt = Date.now();
          }
        }
        end(() => resolve({ text, finishReason }));
      } catch (err) {
        running.delete(ctl);
        ctl.abort();
        if (over) return;
        if (writer && writer !== ctl) {
          queue.push({ model, at: 0 }); // stopped because another one was writing; useful if that one fails
          return;
        }
        if (writer === ctl) {
          writer = null;
          onChars(0);
        }
        const status = (err as { status?: number })?.status;
        const busy = isBusyGeminiError(err);
        const why = (err as Error)?.message;
        if (status === 404) {
          lastErr ??= err;
          console.warn(`[${tag}] ${model} not available, trying the next model.`);
        } else if (busy || status === 429) {
          // Limits are counted per model, so a used-up one is left out and the others still get asked.
          lastErr = err;
          console.warn(`[${tag}] ${model} ${busy ? "is overloaded or silent" : "hit its usage limit"}, trying another model:`, why);
          if (busy && firstWordsMs) {
            rests.set(model, (rests.get(model) ?? 0) + 1);
            queue.push({ model, at: Date.now() + AGAIN_MS * rests.get(model)! });
          }
          onBusy?.();
        } else if (isPassingGeminiError(err)) {
          lastErr = err;
          // Only the end of the connection may be missing: a whole answer is kept.
          if (isWholeJson(text)) return end(() => resolve({ text }));
          const cut = (cuts.get(model) ?? 0) + 1;
          cuts.set(model, cut);
          const again = cut < (firstWordsMs ? MAX_CUTS : 2);
          console.warn(`[${tag}] ${model} was cut short after ${text.length} characters${again ? ", trying again" : ""}:`, why);
          if (again) queue.unshift({ model, at: Date.now() + (cut - 1) * 1_000 });
        } else {
          return end(() => reject(err));
        }
        next();
      } finally {
        clearTimeout(quiet);
        running.delete(ctl);
      }
    }

    next();
  });
}

export function streamGeminiJson(opts: {
  tag: string;
  ai: GoogleGenAI;
  contents: string;
  systemInstruction: string;
  schema: Schema;
  what: string;
  finish: (parsed: unknown) => Result;
  limitMs?: number;
  firstWordsMs?: number;
  busyMessage?: string;
}): Response {
  const { tag, ai, contents, systemInstruction, schema, what, finish, limitMs = 280_000, firstWordsMs, busyMessage } = opts;
  const deadline = Date.now() + limitMs;
  const call = (model: string, withSchema: boolean, signal: AbortSignal) =>
    ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        ...(withSchema ? { responseSchema: schema } : {}),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        maxOutputTokens: 8192,
        abortSignal: signal,
      },
    });
  const tryModel = async (model: string, signal: AbortSignal) => {
    try {
      return await call(model, true, signal);
    } catch (err) {
      if ((err as { status?: number })?.status !== 400 || isKeyError(err)) throw err;
      console.warn(`[${tag}] ${model}: retrying without responseSchema:`, (err as Error)?.message);
      return await call(model, false, signal);
    }
  };

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let chars = 0;
      let busy = false;
      const send = (o: object) => controller.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      const result = (r: Result) => send({ type: "result", ...r });
      send({ type: "progress", chars });
      const beat = setInterval(() => send({ type: "progress", chars, busy }), 4_000);
      try {
        const { text, finishReason } = await readGemini({
          tag, deadline, firstWordsMs, start: tryModel,
          onChars: (n: number) => { chars = n; },
          onProgress: () => send({ type: "progress", chars, busy }),
          onBusy: () => { busy = true; send({ type: "progress", chars, busy }); },
        });
        if (!text) {
          console.error(`[${tag}] Empty response. finishReason:`, finishReason);
          return result({ ok: false, error: finishReason === "SAFETY" ? "The AI declined this request. Try rewording it." : "The AI returned an empty response. Please try again." });
        }
        let parsed: unknown;
        try {
          parsed = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
        } catch {
          console.error(`[${tag}] Non-JSON response:`, finishReason, text.slice(0, 500));
          return result({ ok: false, error: "The AI returned an unexpected format. Please try again." });
        }
        result(finish(parsed));
      } catch (err: unknown) {
        const e = err as { status?: number; name?: string; message?: string };
        console.error(`[${tag}] Gemini error:`, e?.status, e?.name, e?.message);
        const tooBusy = isBusyGeminiError(err) || Date.now() >= deadline;
        result({ ok: false, error: tooBusy ? busyMessage ?? "The AI is very busy right now. Try again in a minute." : explainGeminiError(err, what) });
      } finally {
        clearInterval(beat);
        controller.close();
      }
    },
  });
  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" },
  });
}
