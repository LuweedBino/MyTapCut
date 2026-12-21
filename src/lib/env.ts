export const env = {
  // On Vercel, defaults to the project's production domain.
  appUrl: (
    process.env.APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  authSecret: process.env.AUTH_SECRET ?? "",
  // Google Gemini key for the editor's AI helper (script writing, Build My Video, B-roll story parts).
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  // Optional: a Gemini model id to try before the built-in list.
  geminiModel: process.env.GEMINI_MODEL ?? "",
  s3: {
    bucket: process.env.S3_BUCKET ?? "",
    region: process.env.S3_REGION ?? "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
  },
};
