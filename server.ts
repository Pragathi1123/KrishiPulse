import "dotenv/config";
import crypto from "crypto";
import express, { NextFunction, Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai"; 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.set("trust proxy", 1);
app.use(express.json({ limit: "12mb" }));

// ---- Basic Security Headers ----
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  next();
});

// ---- Lightweight Per-IP Rate Limiting ----
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const key = `${ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const existing = rateBuckets.get(key);
    if (!existing || now > existing.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (existing.count >= maxRequests) {
      const retrySec = Math.ceil((existing.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(retrySec));
      return res.status(429).json({
        error: `Too many requests. Please wait ${retrySec} seconds and try again.`,
      });
    }
    existing.count += 1;
    return next();
  };
}

// Periodically prune expired buckets
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateBuckets.entries()) {
    if (now > v.resetAt) rateBuckets.delete(k);
  }
}, 60_000).unref();

const aiRateLimit = createRateLimiter(30, 60_000);
const authRateLimit = createRateLimiter(20, 60_000);
const generalRateLimit = createRateLimiter(60, 60_000);

// ---- Server-Side Password Hashing (scrypt + random salt) & In-Memory Sessions ----
interface ServerAccount {
  id: string;
  mobile: string;
  email: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

const serverAccounts = new Map<string, ServerAccount>(); // key: normalized mobile or email
const serverSessions = new Map<string, { accountId: string; expiresAt: number }>();

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, usedSalt, 64).toString("hex");
  return { salt: usedSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function createSession(accountId: string): string {
  const token = crypto.randomBytes(32).toString("base64url");
  serverSessions.set(token, { accountId, expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  return token;
}

function getAuthenticatedAccount(req: Request): ServerAccount | null {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  const sess = serverSessions.get(token);
  if (!sess || Date.now() > sess.expiresAt) {
    if (sess) serverSessions.delete(token);
    return null;
  }
  for (const acc of serverAccounts.values()) {
    if (acc.id === sess.accountId) return acc;
  }
  return null;
}

// Seed the demo farmer server account securely using a hash (no plaintext stored)
(() => {
  const demo = hashPassword("krishi123");
  const acc: ServerAccount = {
    id: "farmer-demo-001",
    mobile: "9845012345",
    email: "basavaraj.kolar@example.in",
    salt: demo.salt,
    passwordHash: demo.hash,
    createdAt: new Date().toISOString(),
  };
  serverAccounts.set(acc.mobile, acc);
  serverAccounts.set(acc.email, acc);
})();

const feedbackInbox: Array<{
  id: string;
  category: string;
  message: string;
  language: string;
  createdAt: string;
}> = [];

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  kn: "Kannada (ಕನ್ನಡ)",
  te: "Telugu (తెలుగు)",
  hi: "Hindi (हिन्दी)",
};

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const ALLOWED_AUDIO_MIMES = new Set(["audio/webm", "audio/mp4", "audio/ogg", "audio/wav", "audio/mpeg"]);

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ---- Auth Endpoints (salted scrypt hashing + Bearer tokens) ----
app.post("/api/auth/register", authRateLimit, (req, res) => {
  const mobile = cleanText(req.body?.mobile, 15).replace(/\D/g, "");
  const email = cleanText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return res.status(400).json({ error: "Please enter a valid 10-digit Indian mobile number starting with 6–9." });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address or leave it blank." });
  }
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: "Password must be between 6 and 128 characters." });
  }
  if (serverAccounts.has(mobile) || (email && serverAccounts.has(email))) {
    return res.status(409).json({ error: "An account with this mobile number or email already exists." });
  }

  const { salt, hash } = hashPassword(password);
  const acc: ServerAccount = {
    id: `farmer-${crypto.randomUUID()}`,
    mobile,
    email,
    salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  serverAccounts.set(mobile, acc);
  if (email) serverAccounts.set(email, acc);
  const token = createSession(acc.id);

  return res.status(201).json({
    accountId: acc.id,
    mobile: acc.mobile,
    email: acc.email,
    token,
  });
});

app.post("/api/auth/login", authRateLimit, (req, res) => {
  const identifier = cleanText(req.body?.identifier, 160).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!identifier || !password) {
    return res.status(400).json({ error: "Please enter your mobile number or email and password." });
  }

  const acc = serverAccounts.get(identifier) || serverAccounts.get(identifier.replace(/\D/g, ""));
  if (!acc || !verifyPassword(password, acc.salt, acc.passwordHash)) {
    return res.status(401).json({ error: "Incorrect mobile/email or password." });
  }

  const token = createSession(acc.id);
  return res.json({
    accountId: acc.id,
    mobile: acc.mobile,
    email: acc.email,
    token,
  });
});

app.post("/api/auth/change-password", authRateLimit, (req, res) => {
  const acc = getAuthenticatedAccount(req);
  if (!acc) {
    return res.status(401).json({ error: "Please sign in again to change your password." });
  }
  const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
  const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
  if (!verifyPassword(currentPassword, acc.salt, acc.passwordHash)) {
    return res.status(403).json({ error: "Current password is incorrect." });
  }
  if (newPassword.length < 6 || newPassword.length > 128) {
    return res.status(400).json({ error: "New password must be between 6 and 128 characters." });
  }
  const { salt, hash } = hashPassword(newPassword);
  acc.salt = salt;
  acc.passwordHash = hash;
  return res.json({ ok: true, message: "Password updated securely." });
});

app.post("/api/auth/delete-account", authRateLimit, (req, res) => {
  const acc = getAuthenticatedAccount(req);
  if (!acc) {
    return res.status(401).json({ error: "Not authenticated." });
  }
  serverAccounts.delete(acc.mobile);
  if (acc.email) serverAccounts.delete(acc.email);
  for (const [token, sess] of serverSessions.entries()) {
    if (sess.accountId === acc.id) serverSessions.delete(token);
  }
  return res.json({ ok: true });
});

app.post("/api/auth/logout", (req, res) => {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    serverSessions.delete(header.slice(7).trim());
  }
  return res.json({ ok: true });
});

// ---- Feedback / Issue Report Endpoint ----
app.post("/api/feedback", generalRateLimit, (req, res) => {
  const allowedCategories = new Set(["Bug", "Price Data", "AI Answer", "Language", "Feature", "Other"]);
  const category = allowedCategories.has(req.body?.category) ? req.body.category : "Other";
  const message = cleanText(req.body?.message, 1000);
  const language = LANGUAGE_NAMES[req.body?.language] ? req.body.language : "en";

  if (message.length < 5) {
    return res.status(400).json({ error: "Please write at least a short description of your feedback or issue." });
  }

  const entry = {
    id: `fb-${Date.now()}`,
    category,
    message,
    language,
    createdAt: new Date().toISOString(),
  };
  feedbackInbox.push(entry);
  if (feedbackInbox.length > 500) feedbackInbox.shift();
  return res.status(201).json({ ok: true, id: entry.id, createdAt: entry.createdAt });
});

// ---- AI Agricultural Chatbot Endpoint ----
app.post("/api/ai/chat", aiRateLimit, async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "AI service key is not configured on the server.",
        code: "MISSING_API_KEY",
      });
    }

    const { message, language = "en", history = [], imageBase64, imageMimeType, farmerContext } = req.body ?? {};
    const safeMessage = cleanText(message, 2500);
    if (!safeMessage && !imageBase64) {
      return res.status(400).json({ error: "Please provide a question or image." });
    }
    if (imageBase64 && (!ALLOWED_IMAGE_MIMES.has(String(imageMimeType).toLowerCase()) || String(imageBase64).length > 8_000_000)) {
      return res.status(400).json({ error: "Please attach a valid JPEG, PNG, or WebP crop image under 6 MB." });
    }

    const langLabel = LANGUAGE_NAMES[language] || "English";
    const contextParts: string[] = [];
    if (farmerContext && typeof farmerContext === "object") {
      const loc = [farmerContext.village, farmerContext.taluk, farmerContext.district, farmerContext.state || "Karnataka"]
        .filter((x) => typeof x === "string" && x.trim())
        .map((x) => cleanText(x, 60))
        .join(", ");
      if (loc) contextParts.push(`Location: ${loc}`);
      if (farmerContext.landArea) contextParts.push(`Land: ${clampNumber(farmerContext.landArea, 0.1, 10000, 1)} ${cleanText(farmerContext.landUnit, 20) || "Acres"}`);
      if (farmerContext.soilType) contextParts.push(`Soil: ${cleanText(farmerContext.soilType, 40)}`);
      if (farmerContext.irrigation) contextParts.push(`Irrigation: ${cleanText(farmerContext.irrigation, 40)}`);
      if (farmerContext.waterAvailability) contextParts.push(`Water: ${cleanText(farmerContext.waterAvailability, 30)}`);
      if (farmerContext.activeCrops) contextParts.push(`Active crops: ${cleanText(farmerContext.activeCrops, 600)}`);
    }
    const contextSummary = contextParts.length > 0 ? contextParts.join(". ") : "Karnataka / Indian rural farmer context.";

    const systemInstruction = `You are KrishiPulse Sahayak, a warm, trustworthy, practical agricultural advisor for rural farmers in Karnataka and India.
Respond primarily in ${langLabel} using clear, simple, everyday language and proper native Unicode script (unless the user writes in another language, in which case match their language politely).
Farmer Context (only rely on what is listed here; never invent missing farm facts): ${contextSummary}
Guidelines:
1. Give practical, step-by-step agricultural guidance grounded in Indian agronomic practices (ICAR, UAS Bengaluru/Dharwad/Raichur, KVK).
2. Be honest about uncertainty. Never claim certainty for plant diseases from text or a single photo alone, and never blindly prescribe banned pesticides or arbitrary chemical dosages. Recommend safe handling, checking product labels, Integrated Pest Management (IPM), and consulting local Krishi Vigyan Kendra (KVK) officers for severe outbreaks.
3. Never guarantee exact future market prices or profits, and do not fabricate government subsidies or news. Explain supply-demand and seasonal factors clearly.
4. Keep responses concise, structured with short scannable bullet points, and easy to listen to when read aloud.`;

    const inputItems: Array<Record<string, unknown>> = [];
    if (Array.isArray(history)) {
      for (const item of history.slice(-8)) {
        const text = cleanText(item?.text, 1500);
        if (!text) continue;
        if (item?.role === "user") {
          inputItems.push({ type: "user_input", content: [{ type: "text", text }] });
        } else if (item?.role === "assistant") {
          inputItems.push({ type: "model_output", content: [{ type: "text", text }] });
        }
      }
    }

    const currentTurnContent: Array<Record<string, unknown>> = [];
    if (imageBase64 && imageMimeType) {
      currentTurnContent.push({
        type: "image",
        mime_type: String(imageMimeType).toLowerCase(),
        data: String(imageBase64),
      });
    }
    currentTurnContent.push({
      type: "text",
      text: safeMessage || "Please examine this crop image and advise cautiously.",
    });

    const inputPayload =
      inputItems.length > 0
        ? [...inputItems, { type: "user_input", content: currentTurnContent }]
        : currentTurnContent;

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: inputPayload as never,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: "low" },
      store: false,
    });

    return res.json({
      reply: interaction.output_text || "I could not generate a response right now. Please try again.",
      language,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to reach AI assistant";
    console.error("AI chat error:", message);
    return res.status(500).json({ error: "Unable to reach the AI assistant right now. Please try again shortly." });
  }
});

// ---- Plant Disease Detection Endpoint ----
app.post("/api/ai/disease-detect", aiRateLimit, async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "AI service key is not configured on the server.",
        code: "MISSING_API_KEY",
      });
    }

    const { imageBase64, imageMimeType, cropName, symptoms, growthStage, soilType, language = "en" } = req.body ?? {};
    const mime = String(imageMimeType || "").toLowerCase();
    if (!imageBase64 || !ALLOWED_IMAGE_MIMES.has(mime)) {
      return res.status(400).json({ error: "Please attach a valid JPEG, PNG, or WebP plant photograph." });
    }
    if (String(imageBase64).length > 8_000_000) {
      return res.status(400).json({ error: "Image is too large. Please choose a photo under 6 MB." });
    }

    const langLabel = LANGUAGE_NAMES[language] || "English";

    const prompt = `Analyze this crop/plant photograph for potential plant diseases, nutrient deficiencies, or pest damage.
Selected Crop: ${cleanText(cropName, 80) || "Not specified"}
Growth Stage: ${cleanText(growthStage, 80) || "Not specified"}
Soil Condition: ${cleanText(soilType, 60) || "Not specified"}
Farmer's Reported Symptoms: ${cleanText(symptoms, 600) || "None provided"}

Respond in ${langLabel} for all text fields in the JSON output.
IMPORTANT SAFETY RULES:
- Never claim 100% certainty. If the image is blurry, too dark, not a plant, or symptoms are ambiguous, set confidenceLevel to "Low", confidenceScore below 50, and set needsBetterPhoto to true with clear guidance on what photo to retake.
- Do NOT prescribe specific commercial chemical pesticides or dosages blindly based solely on an image. Focus on immediate non-chemical precautions, sanitation, cultural/IPM prevention, and advise confirming locally approved treatments with an agricultural officer or KVK and applying strictly per label instructions.
- Always include a clear preliminary-assessment disclaimer.`;

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: [
        { type: "image", mime_type: mime, data: String(imageBase64) },
        { type: "text", text: prompt },
      ],
      system_instruction:
        "You are an Indian agricultural plant pathology assistant. Output strictly valid JSON matching the requested schema.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            cropIdentification: { type: "string" },
            possibleCondition: { type: "string" },
            confidenceScore: { type: "number" },
            confidenceLevel: { type: "string", enum: ["High", "Moderate", "Low"] },
            needsBetterPhoto: { type: "boolean" },
            photoRetakeTip: { type: "string" },
            visibleSymptoms: { type: "array", items: { type: "string" } },
            possibleCauses: { type: "array", items: { type: "string" } },
            immediatePrecautions: { type: "array", items: { type: "string" } },
            preventionMethods: { type: "array", items: { type: "string" } },
            treatmentGuidance: { type: "string" },
            fertilizerAndPestNotes: { type: "string" },
            whenToContactExpert: { type: "string" },
            disclaimer: { type: "string" },
          },
          required: [
            "cropIdentification",
            "possibleCondition",
            "confidenceScore",
            "confidenceLevel",
            "needsBetterPhoto",
            "photoRetakeTip",
            "visibleSymptoms",
            "possibleCauses",
            "immediatePrecautions",
            "preventionMethods",
            "treatmentGuidance",
            "fertilizerAndPestNotes",
            "whenToContactExpert",
            "disclaimer",
          ],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return res.status(502).json({ error: "Empty analysis returned by AI." });
    }
    const parsed = JSON.parse(raw);
    return res.json({
      ...parsed,
      analyzedAt: new Date().toISOString(),
      source: "Preliminary Vision Agronomic Assessment",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to analyze crop image";
    console.error("Disease detect error:", message);
    return res.status(500).json({ error: "Unable to analyze the image right now. Please try again." });
  }
});

// ---- Voice Transcription Endpoint ----
app.post("/api/ai/transcribe", aiRateLimit, async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: "AI transcription unavailable without API key." });
    }
    const { audioBase64, mimeType = "audio/webm", language = "en" } = req.body ?? {};
    const safeMime = String(mimeType).split(";")[0].toLowerCase();
    if (!audioBase64 || !ALLOWED_AUDIO_MIMES.has(safeMime)) {
      return res.status(400).json({ error: "Please provide a valid audio recording." });
    }
    if (String(audioBase64).length > 8_000_000) {
      return res.status(400).json({ error: "Recording is too long. Please keep voice notes under 60 seconds." });
    }
    const langLabel = LANGUAGE_NAMES[language] || "English";
    const interaction = await audioAi.interactions.create({
      model: "gemini-3.5-transcribe",
      input: [
        { type: "audio", data: String(audioBase64), mime_type: safeMime },
        {
          type: "text",
          text: `Transcribe this farmer's spoken question accurately in ${langLabel} (or the spoken Indian language). Return only the transcribed text.`,
        },
      ],
      store: false,
    });
    return res.json({ text: (interaction.output_text || "").trim() });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Transcription failed";
    console.error("Transcribe error:", message);
    return res.status(500).json({ error: "Could not transcribe voice note. Please try typing or speaking again." });
  }
});

// ---- Text-to-Speech Endpoint ----
app.post("/api/ai/tts", aiRateLimit, async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: "TTS unavailable without API key." });
    }
    const { text, language = "en" } = req.body ?? {};
    const clippedText = cleanText(text, 750);
    if (!clippedText) {
      return res.status(400).json({ error: "Text is required." });
    }
    const langCodeMap: Record<string, string> = {
      en: "en-IN",
      kn: "kn-IN",
      te: "te-IN",
      hi: "hi-IN",
    };

    const interaction = await audioAi.interactions.create({
      model: "gemini-3.8-flash-lite-tts",
      input: [
        {
          type: "text",
          text: clippedText,
          annotations: [
            {
              type: "speech_metadata",
              style: "Warm, calm, clear rural agricultural advisor speaking slowly and clearly",
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [{ language: langCodeMap[language] || "en-IN", voice: "Kore" }],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      return res.status(502).json({ error: "No audio returned." });
    }
    return res.json({ audioBase64: audio.data, mimeType: audio.mime_type || "audio/wav" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "TTS failed";
    console.error("TTS error:", message);
    return res.status(500).json({ error: "Audio playback unavailable right now." });
  }
});

// ---- Real Weather Proxy (Open-Meteo - No API key needed) ----
app.get("/api/weather", generalRateLimit, async (req, res) => {
  try {
    const lat = clampNumber(req.query.lat, -90, 90, 12.9716);
    const lon = clampNumber(req.query.lon, -180, 180, 77.5946);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=7`;

    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({ error: "Weather provider returned an error." });
    }
    const data = await response.json();
    return res.json({
      source: "Open-Meteo Live Forecast API",
      fetchedAt: new Date().toISOString(),
      latitude: lat,
      longitude: lon,
      current: data.current,
      daily: data.daily,
    });
  } catch {
    return res.status(503).json({ error: "Unable to reach weather service right now." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KrishiPulse server running at http://localhost:${PORT}`);
  });
}

startServer();
