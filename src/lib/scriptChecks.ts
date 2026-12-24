// Checks on what the script AI wrote, before the creator sees it: claims nobody gave it (a brand can take a
// creator to task for those), hooks that repeat each other, and scripts that take too long to say.

const NUMBERS = "\\d[\\d,.]*|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|ninety|hundreds?|thousands?|millions?";
const UNITS = "seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|nights?|weeks?|months?|years?|percent|%|times|x|people|customers|reviews|stars?|dollars?|bucks|calories|grams?|ounces?|oz|pounds?|lbs?";
const NUMBER_CLAIM = new RegExp(`(?<![\\w.])(${NUMBERS})(?:\\s+of)?[\\s-]*(${UNITS})(?![a-z])`, "gi");
const PRICE = /\$\s?\d[\d,.]*/g;

const PHRASES = [
  // Running out, deals and deadlines
  /\b(?:before (?:they|it|this|these) )?(?:sells?|selling|sold) out\b/gi,
  /\b(?:selling|going) fast\b/gi,
  /\b(?:almost|nearly) gone\b|\b(?:before|until) (?:they|it)(?:['’]re|['’]s| are| is) (?:all )?gone\b/gi,
  /\bwhile suppl(?:y|ies) lasts?\b|\blimited[- ](?:time|stock|edition|supply|quantit\w+)\b|\blast chance\b|\brunning out\b/gi,
  /\bonly (?:a few|\w+) left\b|\b(?:today|this week) only\b|\bends (?:today|tonight|soon)\b|\bback in stock\b/gi,
  /\bon sale\b|\bdiscount(?:ed|s)?\b|\bhalf off\b|\bprice drop\b|\blowest price\b|\bfree shipping\b/gi,
  // How fast it works
  /\bin (?:just |only |mere |under |about )*(?:a (?:few |couple of )?)?(?:seconds?|minutes?|days?|weeks?)\b|\binstant(?:ly)?\b|\bovernight\b/gi,
  // Proof
  /\bbest[- ]?sell(?:er|ers|ing)\b|\baward[- ]winning\b|\bclinically\b|\bscientifically\b|\bpatented\b|\bcertified\b|\bguaranteed?\b/gi,
  /\b(?:doctor|dermatologist|dentist|expert|trainer|vet)s?[- ](?:recommend(?:ed|s)?|approved|tested)\b|\bfda\b|\bnumber one (?:rated|selling|brand)\b/gi,
  // Things a product is or isn't
  /\bbpa[- ]?free\b|\bdishwasher[- ]safe\b|\bmicrowave[- ]safe\b|\bwaterproof\b|\bleak[- ]?proof\b|\bnon[- ]?toxic\b|\borganic\b|\bvegan\b|\bhypoallergenic\b|\bcruelty[- ]free\b/gi,
];

const WORDS: Record<string, string> = { two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", twelve: "12", fifteen: "15", twenty: "20", thirty: "30", forty: "40", fifty: "50", sixty: "60", ninety: "90" };
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%]+/g, " ").trim();
const amount = (n: string) => WORDS[n.toLowerCase()] ?? n.toLowerCase().replace(/[,.]+$|,/g, "").replace(/s$/, "");
const unit = (u: string) => {
  const x = u.toLowerCase().replace(/s$/, "");
  return ({ sec: "second", min: "minute", hr: "hour", "%": "percent", lb: "pound", ounce: "oz", buck: "dollar", time: "x" } as Record<string, string>)[x] ?? x;
};
const numbersIn = (s: string) => new Set([...s.matchAll(NUMBER_CLAIM)].map((m) => `${amount(m[1])} ${unit(m[2])}`));

/** The claims in `text` that aren't in `source` (everything the creator told us), as they were written. */
export function madeUpClaims(text: string, source: string): string[] {
  const told = numbersIn(source);
  const src = ` ${plain(source)} `;
  const found: string[] = [];
  for (const m of text.matchAll(NUMBER_CLAIM)) if (!told.has(`${amount(m[1])} ${unit(m[2])}`)) found.push(m[0]);
  for (const m of text.matchAll(PRICE)) if (!src.includes(plain(m[0]))) found.push(m[0]);
  for (const re of PHRASES) for (const m of text.matchAll(re)) if (!src.includes(` ${plain(m[0])} `)) found.push(m[0]);
  return [...new Set(found.map((f) => f.trim()))].slice(0, 4);
}

function sameLine(a: string, b: string) {
  const x = new Set(plain(a).split(" "));
  const y = new Set(plain(b).split(" "));
  const both = [...x].filter((w) => y.has(w)).length;
  const short = Math.min(x.size, y.size);
  return both / (x.size + y.size - both) >= 0.6 || (short >= 4 && both / short >= 0.8);
}

/** Up to `max` lines that differ from `taken` and from each other; ones with made-up claims only if nothing else is left. */
export function freshLines<T>(list: T[], textOf: (item: T) => string, taken: string[], source: string, max = 3): T[] {
  const out: T[] = [];
  for (const item of list) {
    const text = textOf(item);
    if (text && ![...taken, ...out.map(textOf)].some((t) => sameLine(t, text))) out.push(item);
  }
  const honest = out.filter((item) => !madeUpClaims(textOf(item), source).length);
  return (honest.length ? honest : out).slice(0, max);
}

// How long a line takes to say. The same sums as sayTime() and fitSecs() in vendor/tapshop-studio/video-agent.js,
// which set the scene lengths the creator sees: keep them in step.
function syllables(word: string) {
  const w = word.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!w) return 0;
  if (/^\d+$/.test(w)) return Math.min(6, 1 + w.length);
  const groups = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g) ?? [];
  return Math.max(1, groups.length);
}
export function sceneSeconds(line: string) {
  const t = line.trim();
  if (!t) return 0;
  const beats = t.split(/\s+/).reduce((n, w) => n + syllables(w), 0);
  const commas = (t.match(/[,;:—–]/g) ?? []).length;
  const stops = Math.max(0, (t.match(/[.!?]+(\s|$)/g) ?? []).length - 1);
  return Math.min(60, Math.max(1.5, Math.ceil((beats / 4.8 + commas * 0.25 + stops * 0.35 + 0.6) * 2) / 2));
}
export const spokenSeconds = (lines: string[]) => lines.reduce((n, l) => n + sceneSeconds(l), 0);
export const countWords = (lines: string[]) => lines.join(" ").split(/\s+/).filter(Boolean).length;
/** About how many spoken words fit in a video this long, pauses included. */
export const wordBudget = (seconds: number) => Math.round(seconds * 2.5);
export const isTooLong = (lines: string[], seconds: number) => spokenSeconds(lines) > seconds * 1.12;

const CART = /\b(?:(in|inside|from)\s+)?(?:(?:the|that|this|your|my|an?)\s+)?(?:(?:little|tiny|small|big|bright)\s+)*(?:orange|yellow)[\s-]+(?:shopping\s+)?(?:cart|basket)\b(?:\s+(?:icon|button|link)\b)?/gi;
/** Scripts say "the link", never "the orange cart": swaps it when the AI writes it anyway. */
export const noCart = (text: string) =>
  text.replace(CART, (m, inside?: string) => {
    const to = inside ? "at the link" : "the link";
    return m === m.toUpperCase() ? to.toUpperCase() : /^[A-Z]/.test(m) ? to[0].toUpperCase() + to.slice(1) : to;
  });

/** How a script asks people to buy. Both script prompts share it. */
export const CTA_RULE = `When you tell people where to buy, say it's linked ("tap the link to grab yours", "it's linked right here"). Never mention an orange cart, a yellow basket or any other cart or basket icon, even if the current script does.`;

/** The rule both script prompts share. */
export const HONEST_RULE = `Never invent facts. If it isn't in the product details or the request, don't say it: no made-up numbers, times or speed ("ten seconds", "in seconds", "instantly"), prices, discounts, stock or deadlines ("before they sell out", "today only"), awards, certifications, reviews, materials or features (e.g. "dishwasher safe").`;
