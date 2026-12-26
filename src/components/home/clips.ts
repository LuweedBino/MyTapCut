// The little "video clips" on the homepage's tile phones, drawn in code on a 90 x 160 grid.
type Ctx = CanvasRenderingContext2D;
export type Clip = (c: Ctx, t: number) => void;

export function circle(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
}
export function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
export function line(c: Ctx, d: string, width: number, color: string) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = "round";
  c.stroke(new Path2D(d));
}
function oval(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, angle = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, 7);
  c.fill();
}
function shape(c: Ctx, d: string, fill: string) {
  c.fillStyle = fill;
  c.fill(new Path2D(d));
}

function room(c: Ctx) {
  c.fillStyle = "#ff9d5c";
  c.fillRect(0, 0, 90, 160);
  circle(c, 66, 42, 25, "#ffd07a");
  box(c, 6, 16, 26, 36, 2, "#ffe9c9");
  box(c, 9, 19, 20, 30, 1, "#6cc5d9");
  circle(c, 21, 31, 5, "#fff3b0");
  shape(c, "M9 49 L9 41 L16 34 L22 41 L29 37 L29 49Z", "#2f8f8a");
  c.fillStyle = "#d9643a";
  c.fillRect(0, 118, 90, 42);
  box(c, 70, 92, 14, 18, 3, "#7a2e2e");
  for (const [x, y, a] of [[70, 82, -0.6], [77, 76, 0], [84, 82, 0.6]]) oval(c, x, y, 4, 13, "#1f7a5c", a);
}

/** Someone talking to the camera and holding up a product. */
export const creator: Clip = (c, t) => {
  const hair = "#3b1a1a", skin = "#c47a52", shirt = "#2456ff", frames = "#ffe14d";
  const b = Math.sin(t * 3) * 1.2, wave = Math.sin(t * 5) * 2;
  room(c);
  for (const [x, y, r] of [[27, 58, 12], [24, 72, 12], [28, 86, 11], [63, 58, 12], [66, 72, 12], [62, 86, 11], [35, 47, 12], [45, 43, 13], [56, 47, 12]]) circle(c, x, y + b, r, hair);
  shape(c, "M10 162 C10 122 26 110 45 110 C64 110 80 122 80 162Z", shirt);
  box(c, 38, 90 + b, 14, 26, 6, "#a9603f");
  shape(c, "M33 111 Q45 126 57 111 L60 114 Q45 134 30 114Z", "#fff");
  oval(c, 45, 72 + b, 17, 22, skin);
  for (const [x, y, r] of [[33, 52, 8], [41, 48, 9], [50, 48, 9], [58, 53, 8]]) circle(c, x, y + b, r, hair);
  box(c, 28, 65 + b, 15, 11, 5, frames);
  box(c, 47, 65 + b, 15, 11, 5, frames);
  line(c, `M42 ${69 + b} L48 ${69 + b}`, 2, frames);
  box(c, 30, 67 + b, 11, 7, 3.4, "#1c1030");
  box(c, 49, 67 + b, 11, 7, 3.4, "#1c1030");
  line(c, `M32 ${72 + b} L35 ${69 + b}M51 ${72 + b} L54 ${69 + b}`, 1.2, "#ffffff99");
  shape(c, `M37 ${82 + b} Q45 ${92 + b} 53 ${82 + b}Z`, "#fff");
  circle(c, 28, 80 + b, 2.6, "#ff3e8a");
  circle(c, 62, 80 + b, 2.6, "#ff3e8a");
  line(c, `M75 150 Q86 128 ${77 + wave} 108`, 12, shirt);
  circle(c, 77 + wave, 103, 6.5, skin);
  box(c, 72 + wave, 74, 11, 25, 3, "#ff3e8a");
  box(c, 74 + wave, 66, 7, 9, 2, "#fff");
  box(c, 72 + wave, 83, 11, 7, 0, "#fff");
  line(c, "M72 103 L83 102", 3, skin);
};

/** An iced coffee on a pink table. */
export const coffee: Clip = (c, t) => {
  c.fillStyle = "#ffc2d8";
  c.fillRect(0, 0, 90, 160);
  c.fillStyle = "#ff8fb5";
  c.fillRect(0, 122, 90, 38);
  line(c, "M52 26 L47 100", 4, "#e0255a");
  shape(c, "M22 52 L68 52 L61 134 L29 134Z", "#ffffffcc");
  shape(c, "M24 66 L66 66 L60 131 L30 131Z", "#7a3f22");
  shape(c, "M24 66 L66 66 L64 88 Q54 98 45 88 Q34 80 25 90Z", "#f2d6b8");
  for (const [x, y, turn] of [[34, 72, 0.3], [48, 70, -0.2], [56, 78, 0.5], [40, 82, -0.4]]) {
    c.save();
    c.translate(x, y + Math.sin(t * 2 + x));
    c.rotate(turn);
    box(c, -5, -5, 10, 10, 2, "#ffffffb0");
    c.restore();
  }
  box(c, 19, 46, 52, 8, 4, "#fff");
};

/** The same coffee, close up on yellow. */
export const coffeeCloseUp: Clip = (c, t) => {
  c.fillStyle = "#ffc021";
  c.fillRect(0, 0, 90, 160);
  circle(c, 45, 84, 42, "#ffe08a");
  c.save();
  c.translate(45, 84 + Math.sin(t * 3) * 2);
  c.scale(1.12, 1.12);
  c.translate(-45, -90);
  box(c, 19, 46, 52, 8, 4, "#fff");
  shape(c, "M22 52L68 52L61 134L29 134Z", "#fff");
  shape(c, "M24 70L66 70L60 131L30 131Z", "#7a3f22");
  shape(c, "M24 70L66 70L64 90Q54 100 45 90Q34 82 25 92Z", "#f2d6b8");
  for (const [x, y] of [[36, 78], [52, 76], [45, 88]]) box(c, x - 5, y - 5, 10, 10, 2, "#fff");
  c.restore();
};

/** Paints a clip so it fills a w x h box at x, y. */
export function paintClip(c: Ctx, clip: Clip, x: number, y: number, w: number, h: number, t: number) {
  const k = Math.max(w / 90, h / 160);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.translate(x + (w - 90 * k) / 2, y + (h - 160 * k) / 2);
  c.scale(k, k);
  clip(c, t);
  c.restore();
}
