import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const MAX_BASE64_LENGTH = 11 * 1024 * 1024; // ~8 MB binary image

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const LABEL_SCHEMA = {
  type: 'object',
  properties: {
    readable: {
      type: 'boolean',
      description: 'True if an ingredients list or food label text could be read from the photo.',
    },
    unreadableReason: {
      type: 'string',
      description: 'Short plain-language reason if readable is false; empty string otherwise.',
    },
    productGuess: {
      type: 'string',
      description: 'Product name or food type if visible on the label, otherwise "Packaged Food Product".',
    },
    extractedText: {
      type: 'string',
      description: 'Verbatim extracted ingredients text from the label, cleaned of scanning noise.',
    },
    summary: {
      type: 'string',
      description: 'Calm, balanced 1-2 sentence educational summary of the ingredient list without fear-mongering.',
    },
    overallRating: {
      type: 'number',
      description: 'Balanced everyday guide score from 1.0 to 10.0 based on degree of processing, added sugars, refined oils, sodium, and additives.',
    },
    overallLevel: {
      type: 'string',
      enum: ['Balanced Everyday Choice', 'Occasional Treat', 'Limit Frequent Use'],
      description: 'Neutral suitability category matching the rating.',
    },
    allergens: {
      type: 'array',
      items: { type: 'string' },
      description: 'Common allergens detected or declared (e.g., Wheat/Gluten, Milk, Soy, Peanuts, Tree Nuts, Eggs, Sesame). Empty array if none.',
    },
    highlights: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 4 concise factual takeaways from the label (e.g., "Contains added sugar", "Uses palm oil", "Whole grain first ingredient").',
    },
    healthyAspects: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 4 specific things in this food that are beneficial or healthy for the body (if very few exist, state honestly e.g. "Provides quick energy" or "Contains natural spices").',
    },
    watchOutAspects: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 4 specific things that are less healthy or worth limiting (e.g. high sodium, refined flour, palm oil saturated fat, added sugar, flavor enhancers).',
    },
    bodyHealthEffects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          area: {
            type: 'string',
            description: 'Short body system or health area (e.g., "Blood Sugar & Energy", "Heart & Cholesterol", "Digestion & Gut", "Sodium & Blood Pressure").',
          },
          impact: {
            type: 'string',
            enum: ['positive', 'neutral', 'caution'],
            description: 'Whether this product tends to have a positive, neutral, or caution-worthy effect on that area when eaten frequently.',
          },
          effect: {
            type: 'string',
            description: 'Plain-language 1-2 sentence explanation of how eating this food affects that body area.',
          },
        },
        required: ['area', 'impact', 'effect'],
      },
      description: '3 to 4 realistic body health effects based on the extracted ingredients.',
    },
    recommendedIntake: {
      type: 'object',
      properties: {
        frequency: {
          type: 'string',
          description: 'How often a healthy adult can reasonably eat this (e.g., "Daily in normal portions", "1–2 times per week", "Occasional treat only (once a week or less)").',
        },
        portionGuide: {
          type: 'string',
          description: 'Practical single-serving portion recommendation (e.g., "1 small handful (~30g)", "1 standard pack shared or paired with protein/veggies").',
        },
        advice: {
          type: 'string',
          description: '1-2 practical tips to balance this food (e.g., drink extra water, pair with salad/protein, avoid on an empty stomach).',
        },
        bestFor: {
          type: 'array',
          items: { type: 'string' },
          description: '1 to 3 groups or situations where it fits reasonably (e.g., "Occasional snack for active adults").',
        },
        limitFor: {
          type: 'array',
          items: { type: 'string' },
          description: '1 to 3 groups who should limit frequent intake (e.g., "People managing blood pressure", "Those watching added sugar or diabetes").',
        },
      },
      required: ['frequency', 'portionGuide', 'advice', 'bestFor', 'limitFor'],
      description: 'Practical, non-medical everyday intake and portion guidance.',
    },
    ingredients: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Ingredient name exactly or cleanly as written on the label.',
          },
          purpose: {
            type: 'string',
            description: 'Short role in the food (e.g., "Sweetener", "Emulsifier", "Base flour", "Preservative", "Flavouring").',
          },
          explanation: {
            type: 'string',
            description: 'Clear, neutral 1-sentence explanation of what this ingredient is and what to keep in mind.',
          },
          level: {
            type: 'string',
            enum: ['neutral', 'moderate', 'limit'],
            description: '"limit" for frequent-watch additives/high sugars/trans or heavy palm oils/high sodium enhancers; "moderate" for refined ingredients/mild additives; "neutral" for whole foods, spices, water, vitamins, standard ingredients.',
          },
        },
        required: ['name', 'purpose', 'explanation', 'level'],
      },
      description: 'Every distinct ingredient read from the label in order of appearance.',
    },
  },
  required: [
    'readable',
    'unreadableReason',
    'productGuess',
    'extractedText',
    'summary',
    'overallRating',
    'overallLevel',
    'allergens',
    'highlights',
    'healthyAspects',
    'watchOutAspects',
    'bodyHealthEffects',
    'recommendedIntake',
    'ingredients',
  ],
};

interface SdkErrorLike {
  status?: number;
  statusCode?: number;
  code?: string;
  message?: string;
  data$?: {
    httpMeta?: { response?: { status?: number } };
    error?: { code?: string | number; message?: string; status?: string };
  };
}

function extractErrorDetails(err: unknown): { status: number; code: string; message: string } {
  const e = (err ?? {}) as SdkErrorLike;
  const httpStatus =
    e.statusCode ??
    e.status ??
    e.data$?.httpMeta?.response?.status ??
    (typeof e.data$?.error?.code === 'number' ? e.data$.error.code : 0) ??
    0;
  const code = String(e.data$?.error?.status ?? e.data$?.error?.code ?? e.code ?? '').toUpperCase();
  const message = String(e.data$?.error?.message ?? e.message ?? err ?? '');
  return { status: Number(httpStatus) || 0, code, message };
}

function getFriendlyApiError(err: unknown): { status: number; message: string } {
  const { status, code, message } = extractErrorDetails(err);
  const lower = `${code} ${message}`.toLowerCase();

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message: 'The label reading service is not configured yet. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied')
  ) {
    return {
      status: 403,
      message: 'Unable to authenticate with the label reading service. Please verify your API key in Settings > Secrets.',
    };
  }
  if (
    status === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return {
      status: 429,
      message: 'The label reader hit its free-tier daily limit. Please try again later, or select a billing-enabled API key in Settings > Secrets to increase your quota.',
    };
  }
  if (
    status === 400 &&
    (lower.includes('image') || lower.includes('mime') || lower.includes('unsupported') || lower.includes('decode'))
  ) {
    return {
      status: 400,
      message: 'That photo format could not be processed. Please upload a clear JPG, PNG, or WebP photo.',
    };
  }
  if (status === 400 || status === 404) {
    return {
      status: 502,
      message: 'Could not process that label photo right now. Please try uploading a clear JPG or PNG image.',
    };
  }
  return {
    status: 502,
    message: 'Could not read that label image right now. Please try a clearer, well-lit photo and try again.',
  };
}

function isRetryableError(err: unknown): boolean {
  const { status, code, message } = extractErrorDetails(err);
  if (status === 500 || status === 502 || status === 503 || status === 504) return true;
  const lower = `${code} ${message}`.toLowerCase();
  return (
    lower.includes('unavailable') ||
    lower.includes('deadline_exceeded') ||
    lower.includes('overloaded') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('fetch failed')
  );
}

function isRateLimitError(err: unknown): boolean {
  const { status, code, message } = extractErrorDetails(err);
  const lower = `${code} ${message}`.toLowerCase();
  return (
    status === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit') ||
    lower.includes('quota')
  );
}

const LABEL_MODELS = ['gemini-3.5-flash-lite', 'gemini-helium'] as const;

async function createLabelInteraction(mimeType: string, base64Data: string) {
  let lastError: unknown;

  for (const model of LABEL_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return await ai.interactions.create({
          model,
          system_instruction:
            'You are EatWise\'s calm, evidence-aware nutrition label educator. Read the uploaded food label photo carefully. Extract the exact visible ingredients list text, explain each ingredient in clear plain English, and provide practical guidance on: (1) how eating this product affects key body health areas (blood sugar/energy, heart/fats, digestion, sodium/hydration), (2) realistic recommended intake frequency and portion size plus who should limit it, (3) what aspects are healthy for the body, and (4) what aspects are less healthy or worth limiting. Stay balanced and educational—never fear-monger, call foods "poison", or give medical diagnoses. If the image is blurry, too dark, or does not contain a food label or ingredients text, set readable to false and explain briefly why.',
          input: [
            {
              type: 'image',
              mime_type: mimeType,
              data: base64Data,
            },
            {
              type: 'text',
              text: 'Extract the ingredients list from this photo and return every ingredient explanation, body health effects, recommended intake & portion guidance, healthy aspects, and less-healthy watch-out aspects in JSON matching the schema.',
            },
          ],
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: LABEL_SCHEMA,
          },
          store: false,
        });
      } catch (err) {
        lastError = err;
        // If this model hit its rate limit, immediately move to the next model
        if (isRateLimitError(err)) {
          break;
        }
        if (attempt < 2 && isRetryableError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 650 * attempt));
          continue;
        }
        throw err;
      }
    }
  }

  throw lastError;
}

const app = express();
app.use(express.json({ limit: '12mb' }));

const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGIN || '')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean)
);

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin?.replace(/\/$/, '');
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.use((err: { type?: string; status?: number }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err && (err.type === 'entity.too.large' || err.status === 413)) {
    res.status(413).json({ error: 'Photo is too large to upload. Please choose a smaller image under 8 MB.' });
    return;
  }
  if (err && err.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid upload request. Please try selecting your photo again.' });
    return;
  }
  next(err);
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    configured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/read-label', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'The label reading service is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as { imageBase64?: unknown; mimeType?: unknown } | undefined;
  const rawImage = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const requestedMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';

  if (!rawImage) {
    res.status(400).json({ error: 'Please upload a photo of an ingredients label first.' });
    return;
  }

  let mimeType = requestedMime || 'image/jpeg';
  let base64Data = rawImage;

  const dataUrlMatch = /^data:([^;]+);base64,(.+)$/s.exec(rawImage);
  if (dataUrlMatch) {
    mimeType = dataUrlMatch[1].trim().toLowerCase();
    base64Data = dataUrlMatch[2].trim();
  }
  base64Data = base64Data.replace(/\s+/g, '');

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    res.status(400).json({ error: 'Unsupported image format. Please upload a JPG, PNG, WebP, or HEIC photo.' });
    return;
  }

  if (base64Data.length < 100 || base64Data.length > MAX_BASE64_LENGTH) {
    res.status(400).json({ error: 'Image file is invalid or exceeds the 8 MB limit. Please upload a smaller photo.' });
    return;
  }

  try {
    const interaction = await createLabelInteraction(mimeType, base64Data);

    const outputText = interaction?.output_text?.trim();
    if (!outputText) {
      res.status(502).json({ error: 'No analysis was returned for that photo. Please try a clearer image.' });
      return;
    }

    let rawParsed: Record<string, unknown>;
    try {
      rawParsed = JSON.parse(outputText) as Record<string, unknown>;
    } catch {
      res.status(502).json({ error: 'Could not parse the extracted label details. Please try again with a clearer photo.' });
      return;
    }

    const ratingNum = Number(rawParsed.overallRating);
    const clampedRating = Number.isFinite(ratingNum)
      ? Math.max(1, Math.min(10, Number(ratingNum.toFixed(1))))
      : 5;

    const validLevels = new Set(['Balanced Everyday Choice', 'Occasional Treat', 'Limit Frequent Use']);
    const overallLevel =
      typeof rawParsed.overallLevel === 'string' && validLevels.has(rawParsed.overallLevel)
        ? rawParsed.overallLevel
        : clampedRating >= 7
          ? 'Balanced Everyday Choice'
          : clampedRating >= 4
            ? 'Occasional Treat'
            : 'Limit Frequent Use';

    const ingredientsList = Array.isArray(rawParsed.ingredients)
      ? rawParsed.ingredients
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item) => ({
            name: String(item.name ?? '').trim(),
            purpose: String(item.purpose ?? 'Food ingredient').trim(),
            explanation: String(item.explanation ?? '').trim(),
            level:
              item.level === 'limit' || item.level === 'moderate' || item.level === 'neutral'
                ? item.level
                : 'neutral',
          }))
          .filter((item) => item.name.length > 0)
      : [];

    const bodyHealthEffects = Array.isArray(rawParsed.bodyHealthEffects)
      ? rawParsed.bodyHealthEffects
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item) => ({
            area: String(item.area ?? 'General Health').trim(),
            impact:
              item.impact === 'positive' || item.impact === 'neutral' || item.impact === 'caution'
                ? item.impact
                : 'neutral',
            effect: String(item.effect ?? '').trim(),
          }))
          .filter((item) => item.area.length > 0 && item.effect.length > 0)
      : [];

    const rawIntake =
      rawParsed.recommendedIntake && typeof rawParsed.recommendedIntake === 'object'
        ? (rawParsed.recommendedIntake as Record<string, unknown>)
        : {};

    const recommendedIntake = {
      frequency: String(rawIntake.frequency ?? (clampedRating >= 7 ? 'Suitable for regular everyday meals' : clampedRating >= 4 ? 'Best enjoyed occasionally (1–2 times per week)' : 'Limit to an occasional small treat')).trim(),
      portionGuide: String(rawIntake.portionGuide ?? 'Stick to one standard serving as listed on the pack.').trim(),
      advice: String(rawIntake.advice ?? 'Pair with fresh vegetables, fruit, water, or a source of protein to balance the meal.').trim(),
      bestFor: Array.isArray(rawIntake.bestFor)
        ? rawIntake.bestFor.map((v) => String(v).trim()).filter(Boolean)
        : [],
      limitFor: Array.isArray(rawIntake.limitFor)
        ? rawIntake.limitFor.map((v) => String(v).trim()).filter(Boolean)
        : [],
    };

    res.json({
      readable: Boolean(rawParsed.readable),
      unreadableReason: String(rawParsed.unreadableReason ?? ''),
      productGuess: String(rawParsed.productGuess ?? 'Packaged Food Product').trim() || 'Packaged Food Product',
      extractedText: String(rawParsed.extractedText ?? '').trim(),
      summary: String(rawParsed.summary ?? '').trim(),
      overallRating: clampedRating,
      overallLevel,
      allergens: Array.isArray(rawParsed.allergens)
        ? rawParsed.allergens.map((a) => String(a).trim()).filter(Boolean)
        : [],
      highlights: Array.isArray(rawParsed.highlights)
        ? rawParsed.highlights.map((h) => String(h).trim()).filter(Boolean)
        : [],
      healthyAspects: Array.isArray(rawParsed.healthyAspects)
        ? rawParsed.healthyAspects.map((h) => String(h).trim()).filter(Boolean)
        : [],
      watchOutAspects: Array.isArray(rawParsed.watchOutAspects)
        ? rawParsed.watchOutAspects.map((h) => String(h).trim()).filter(Boolean)
        : [],
      bodyHealthEffects,
      recommendedIntake,
      ingredients: ingredientsList,
    });
  } catch (err) {
    const details = extractErrorDetails(err);
    console.warn(`Label reader request failed (${details.status || 'network'} ${details.code}): ${details.message}`);
    const { status, message } = getFriendlyApiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('App build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EatWise server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
