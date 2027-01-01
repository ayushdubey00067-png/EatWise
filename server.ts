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
    sugarPer100: {
      type: ['number', 'null'],
      description: 'Total sugar in grams per 100 g or 100 ml ONLY if explicitly printed on the label nutrition table. Return null if not visible or unreadable. Never guess or calculate.',
    },
    sodiumPer100: {
      type: ['number', 'null'],
      description: 'Sodium in milligrams (mg) per 100 g or 100 ml ONLY if explicitly printed on the label nutrition table. Return null if not visible or unreadable. Never guess or estimate.',
    },
    productKind: {
      type: ['string', 'null'],
      enum: ['food', 'drink', null],
      description: 'Set to "food" or "drink" ONLY if clearly identifiable from the label (e.g., "per 100 ml" beverage vs solid snack/food). Return null if unclear. Never guess.',
    },
    mayContain: {
      type: ['string', 'null'],
      description: 'Exact verbatim "May contain ..." or precautionary cross-contact allergen warning text if visible on the label. Return null if not present or unreadable.',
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
    'sugarPer100',
    'sodiumPer100',
    'productKind',
    'mayContain',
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

const LABEL_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'] as const;

async function createLabelInteraction(
  mimeType: string,
  base64Data: string,
  language: 'en' | 'hi' = 'en'
) {
  let lastError: unknown;
  const langInstruction =
    language === 'hi'
      ? ' Return human-facing explanation fields (unreadableReason, productGuess, summary, highlights, healthyAspects, watchOutAspects, bodyHealthEffects.area, bodyHealthEffects.effect, recommendedIntake.frequency, recommendedIntake.portionGuide, recommendedIntake.advice, recommendedIntake.bestFor, recommendedIntake.limitFor, ingredients[].purpose, ingredients[].explanation) in simple, warm, everyday Hindi using Devanagari script. Keep extractedText, mayContain, allergens, and ingredients[].name verbatim as printed on the packet (usually English) so safety checks remain exact. Keep overallLevel as one of the exact English enum values from the schema.'
      : '';

  for (const model of LABEL_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return await ai.interactions.create({
          model,
          system_instruction:
            `You are EatWise's calm, evidence-aware nutrition label educator. Read the uploaded food label photo carefully. Extract the exact visible ingredients list text, explain each ingredient in clear plain language, and provide practical guidance on: (1) how eating this product affects key body health areas (blood sugar/energy, heart/fats, digestion, sodium/hydration), (2) realistic recommended intake frequency and portion size plus who should limit it, (3) what aspects are healthy for the body, and (4) what aspects are less healthy or worth limiting. ALSO extract sugarPer100 (total sugar g per 100 g/ml), sodiumPer100 (sodium mg per 100 g/ml), productKind ("food" or "drink"), and mayContain (exact "may contain" allergen warning text) ONLY when explicitly readable on the photo — return null for anything not visible or unreadable, and NEVER guess or estimate. Stay balanced and educational—never fear-monger, call foods "poison", or give medical diagnoses. If the image is blurry, too dark, or does not contain a food label or ingredients text, set readable to false and explain briefly why.${langInstruction}`,
          input: [
            {
              type: 'image',
              mime_type: mimeType,
              data: base64Data,
            },
            {
              type: 'text',
              text:
                language === 'hi'
                  ? 'Extract the ingredients list from this photo and return every ingredient explanation, body health effects, recommended intake & portion guidance, healthy aspects, less-healthy watch-out aspects in simple Hindi (Devanagari), plus exact verbatim extractedText, mayContain, allergens, ingredients[].name, and nullable sugarPer100, sodiumPer100, productKind in JSON matching the schema. Use null for any value not clearly readable; never guess.'
                  : 'Extract the ingredients list from this photo and return every ingredient explanation, body health effects, recommended intake & portion guidance, healthy aspects, less-healthy watch-out aspects, and exact nullable sugarPer100, sodiumPer100, productKind, and mayContain fields in JSON matching the schema. Use null for any value not clearly readable; never guess.',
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
    imageGenerationConfigured: Boolean(
      (process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN) ||
        process.env.POLLINATIONS_API_KEY
    ),
    pollinationsKeyConfigured: Boolean(process.env.POLLINATIONS_API_KEY?.trim()),
    cloudflareQuotaCoolingDown: Date.now() < cloudflareQuotaResetUntil,
  });
});

app.post('/api/read-label', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'The label reading service is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as
    | { imageBase64?: unknown; mimeType?: unknown; language?: unknown }
    | undefined;
  const rawImage = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const requestedMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  const language: 'en' | 'hi' =
    typeof body?.language === 'string' && body.language.trim().toLowerCase() === 'hi'
      ? 'hi'
      : 'en';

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
    const interaction = await createLabelInteraction(mimeType, base64Data, language);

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

    const parseNullableNumber = (value: unknown, max: number): number | null => {
      if (value === null || value === undefined || value === '') return null;
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0 || n > max) return null;
      return Math.round(n * 100) / 100;
    };

    const sugarPer100 = parseNullableNumber(rawParsed.sugarPer100, 100);
    const sodiumPer100 = parseNullableNumber(rawParsed.sodiumPer100, 20000);
    const productKind =
      rawParsed.productKind === 'food' || rawParsed.productKind === 'drink'
        ? rawParsed.productKind
        : null;
    const mayContain =
      typeof rawParsed.mayContain === 'string' && rawParsed.mayContain.trim().length > 0
        ? rawParsed.mayContain.trim().slice(0, 320)
        : null;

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
      sugarPer100,
      sodiumPer100,
      productKind,
      mayContain,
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

const VALID_VISUAL_KEYS = new Set([
  'chicken_tikka',
  'chicken_soup',
  'steamed_fish',
  'egg_chaat',
  'khichdi_bowl',
  'dalia_bowl',
  'veg_boil_bowl',
  'bhel_chaat',
  'beet_juice',
  'orange_juice',
  'almond_milk',
  'banana_shake',
  'mango_icecream',
  'strawberry_icecream',
  'dark_choc_bites',
  'cocoa_date_balls',
  'veg_poha',
  'veg_noodles',
  'coconut_drink',
  'lemon_cooler',
  'hibiscus_tea',
  'roasted_makhana',
  'roasted_chana',
  'nut_seed_mix',
  'apple_pb',
  'baked_veg_sticks',
  'healthy_kitchen_spread',
  'nonveg_kitchen_spread',
]);

const SUGGEST_DISHES_SCHEMA = {
  type: 'object',
  properties: {
    styleNote: {
      type: 'string',
      description: 'Short 1-sentence note describing the fresh culinary angle used for this batch.',
    },
    dishes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Original, appetizing dish or drink name.' },
          diet: { type: 'string', enum: ['veg', 'non-veg'] },
          type: { type: 'string', enum: ['Meal', 'Snack', 'Drink', 'Dessert'] },
          cuisineStyle: { type: 'string', description: 'Short culinary style label, e.g., "Coastal Indian", "Herb Skillet", "Chilled Café".' },
          tagline: { type: 'string', description: 'Concise 1-sentence appetizing description.' },
          prepTime: { type: 'string', description: 'Prep time, e.g., "10 min".' },
          cookTime: { type: 'string', description: 'Active cook/blend time, e.g., "15 min" or "5 min (no-cook)".' },
          totalTime: { type: 'string', description: 'Total time, e.g., "25 min".' },
          difficulty: { type: 'string', enum: ['Easy', 'Moderate'], description: 'Cooking difficulty level.' },
          servings: { type: 'string', description: 'Serving count, e.g., "2 servings" or "1 tall glass".' },
          visualKey: {
            type: 'string',
            enum: Array.from(VALID_VISUAL_KEYS),
            description: 'Pick the closest matching visual category key from the allowed enum list, choosing distinct keys for each dish.',
          },
          matchedIngredients: {
            type: 'array',
            items: { type: 'string' },
            description: 'Selected user ingredients used in this dish.',
          },
          extraIngredients: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 5 simple everyday pantry additions needed to finish the dish.',
          },
          fullIngredients: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                item: { type: 'string', description: 'Ingredient name.' },
                amount: { type: 'string', description: 'Exact practical home quantity (e.g., "250 g", "1 cup", "1 tbsp", "½ tsp").' },
                note: { type: 'string', description: 'Optional brief prep note (e.g., "finely chopped", "soaked", "chilled"). Empty string if none.' },
              },
              required: ['item', 'amount'],
            },
            description: 'Complete measured ingredient list needed to actually cook this recipe at home (5 to 12 items).',
          },
          steps: {
            type: 'array',
            items: { type: 'string' },
            description: '4 to 6 clear, actionable step-by-step recipe instructions with heat levels and approximate timings.',
          },
          nutrition: {
            type: 'object',
            properties: {
              calories: { type: 'number', description: 'Approximate kcal per serving.' },
              proteinGrams: { type: 'number', description: 'Approximate protein grams per serving.' },
              carbsGrams: { type: 'number', description: 'Approximate carbohydrates grams per serving.' },
              fatGrams: { type: 'number', description: 'Approximate healthy fat grams per serving.' },
              fiberGrams: { type: 'number', description: 'Approximate dietary fiber grams per serving.' },
              sugarGrams: { type: 'number', description: 'Approximate natural/total sugar grams per serving.' },
              keyMicronutrients: {
                type: 'array',
                items: { type: 'string' },
                description: '3 to 5 notable vitamins or minerals (e.g., "Iron", "Vitamin C", "Calcium", "Omega-3", "Potassium").',
              },
            },
            required: [
              'calories',
              'proteinGrams',
              'carbsGrams',
              'fatGrams',
              'fiberGrams',
              'sugarGrams',
              'keyMicronutrients',
            ],
          },
          healthBenefits: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 3 plain-language bullets describing what nutrition and health benefits this dish provides to the body.',
          },
          servingSuggestion: {
            type: 'string',
            description: 'Short practical plating or pairing tip (e.g., "Serve warm with lemon wedges and mint chutney").',
          },
          smartSwapTip: {
            type: 'string',
            description: 'One short practical ingredient swap idea if something is missing.',
          },
          isHealthyMakeover: {
            type: 'boolean',
            description:
              'Set to true when turning a classically unhealthy, refined-flour (maida), deep-fried, sugary, or ultra-processed dish (e.g., Veg Momos, Samosa, Burger, Pizza, Chowmein, Maggi, Fries, Chole Bhature, Cake) into a genuinely healthier homemade recipe.',
          },
          healthierSwaps: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                unhealthy: {
                  type: 'string',
                  description: 'Unhealthy ingredient or cooking method replaced (e.g., "Maida (refined flour)", "Deep-frying", "Mayonnaise dip").',
                },
                healthyAlternative: {
                  type: 'string',
                  description: 'Healthier everyday replacement actually used in this recipe (e.g., "Whole wheat atta & oats flour", "Steaming", "Hung curd garlic-mint dip").',
                },
                reason: {
                  type: 'string',
                  description: 'Short plain-language reason why this swap is healthier (e.g., "Higher fiber, easier digestion, steadier blood sugar").',
                },
              },
              required: ['unhealthy', 'healthyAlternative', 'reason'],
            },
            description:
              '2 to 4 concrete unhealthy-to-healthy ingredient or cooking method swaps made in this recipe. Always populate for unhealthy/junk dish makeovers (e.g., Veg Momos) and whenever swapping common refined/fried/sugary staples.',
          },
          tailoredNote: {
            type: 'string',
            description:
              'When health conditions or allergies are provided, write 1 clear sentence explaining how this recipe was adapted for those needs. Empty string for general recipes.',
          },
          watchOutNote: {
            type: 'string',
            description:
              'When health conditions or allergies are provided, write 1 short practical caution (e.g. portion limit, avoid right with medicine, or verify swap). Empty string if general or none.',
          },
        },
        required: [
          'name',
          'diet',
          'type',
          'cuisineStyle',
          'tagline',
          'prepTime',
          'cookTime',
          'totalTime',
          'difficulty',
          'servings',
          'visualKey',
          'matchedIngredients',
          'extraIngredients',
          'fullIngredients',
          'steps',
          'nutrition',
          'healthBenefits',
          'servingSuggestion',
          'smartSwapTip',
        ],
      },
      description: 'Array of 2 to 3 creative, distinct dishes tailored to the selected ingredients.',
    },
  },
  required: ['styleNote', 'dishes'],
};

const CULINARY_DIRECTIONS = [
  'herb-forward coastal Indian home cooking',
  'warm comforting skillet bowls with roasted spices',
  'fresh Mediterranean-meets-Indian clean fusion',
  'vibrant street-style flavours reimagined lightly at home',
  'crisp quick weekday prep with bright citrus finishes',
  'Ayurvedic-inspired gentle warmth and digestive spices',
  'smoky grill, tawa-char, or pan-seared textures',
  'chilled café-style smoothies, tonics, and layered bowls',
  'high-protein post-workout nourishment with balanced carbs',
  'earthy homestyle comfort with nutty crunchy toppings',
];

function sanitizeStringList(input: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of input) {
    if (typeof item !== 'string') continue;
    const cleaned = item.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

const REGION_DIRECTIVES: Record<string, string> = {
  any: '',
  'north-indian': 'Authentic light North Indian home-style cuisine (warm Punjabi, Awadhi, or Himalayan spices, tawa/kadhai techniques, low oil).',
  'south-indian': 'Authentic light South Indian home-style cuisine (curry leaves, mustard seeds, coconut, tangy tamarind, steamed/tadka balance).',
  coastal: 'Coastal Indian cuisine (Malabar, Goan, Konkan, or Mangalorean style with bright lime, kokum, black pepper, and fresh herbs).',
  'west-indian': 'West Indian / Gujarati & Maharashtrian cuisine (light roasted peanuts, sesame, cumin, sweet-tangy balance, wholesome millets/dals).',
  'east-indian': 'East Indian / Bengali & Odia cuisine (panch phoron, mustard hints, gentle ginger-green chilli warmth, clean light broths).',
  asian: 'Clean healthy Asian home-style cuisine (light ginger-garlic-sesame stir-fry, clear broths, bright citrus/soy balance).',
  mediterranean: 'Fresh Mediterranean cuisine (olive oil, lemon, herbs, garlic, roasted veggies, yogurt dips, bright salads).',
  continental: 'Light healthy Continental / Café cuisine (grilled plates, warm grain bowls, herb dressings, crisp refreshing drinks).',
};

interface DishHealthProfilePayload {
  healthIssues: string[];
  allergies: string[];
  diet: 'none' | 'veg' | 'non-veg';
}

const HEALTH_ISSUE_RECIPE_RULES: Record<string, string> = {
  diabetes: 'Diabetes (keep added sugar zero/minimal, prefer low-GI high-fiber carbs, pair carbs with protein and healthy fats)',
  highBp: 'High BP (strictly low sodium/salt, boost natural flavour with lemon, herbs, roasted cumin, ginger, and garlic)',
  cholesterol: 'High Cholesterol (no trans fats, butter, cream, palm oil, or deep-frying; use minimal heart-healthy oil, oats, fiber, nuts/seeds, or lean proteins)',
  thyroid: 'Thyroid (avoid concentrated/excess soy; cook cruciferous veggies like cabbage/broccoli/cauliflower well rather than raw; keep iodine/selenium-rich balance)',
  pcos: 'PCOS (low-GI, avoid refined flour/maida and added sugar; emphasize protein, fiber, and anti-inflammatory spices like turmeric/cinnamon)',
  kidney: 'Kidney Care (low sodium, avoid heavy phosphate additives and high-potassium excesses like concentrated tomato paste/spinach/banana unless moderate; keep portions sensible and remind to follow doctor guidance)',
  acidity: 'Acidity / GERD (mild, soothing, low-oil, non-spicy; avoid heavy red chilli, excess raw onion/garlic, deep-frying, strong citrus, vinegar, and caffeine)',
  uricAcid: 'Uric Acid / Gout (avoid organ meats, red meat, shellfish, high-purine seafood, beer/yeast extract, and high fructose; keep hydrating and moderate lentils/spinach)',
  anemia: 'Low Iron / Anemia (boost iron-rich ingredients like spinach, dals, chana, amaranth, sesame, or lean meat paired with Vitamin C like lemon/bell pepper; avoid tea/coffee during meals)',
  weightLoss: 'Weight Control (lighter calorie profile, minimal oil/sugar/maida, high protein and fiber for lasting fullness)',
};

function sanitizeHealthProfilePayload(raw: unknown): DishHealthProfilePayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const validAllergies = new Set([
    'milk',
    'gluten',
    'peanut',
    'tree nuts',
    'soy',
    'egg',
    'fish',
    'shellfish',
    'sesame',
  ]);
  const healthIssues = sanitizeStringList(obj.healthIssues, 12, 32).filter((k) =>
    Object.prototype.hasOwnProperty.call(HEALTH_ISSUE_RECIPE_RULES, k)
  );
  const allergies = sanitizeStringList(obj.allergies, 12, 24)
    .map((k) => k.toLowerCase())
    .filter((k) => validAllergies.has(k));
  const diet: 'none' | 'veg' | 'non-veg' =
    obj.diet === 'veg' || obj.diet === 'non-veg' ? obj.diet : 'none';

  if (healthIssues.length === 0 && allergies.length === 0 && diet === 'none') {
    return null;
  }
  return { healthIssues, allergies, diet };
}

function buildHealthTailoringDirective(profile: DishHealthProfilePayload | null): string {
  if (!profile) {
    return 'Audience: GENERAL balanced home recipe. Leave tailoredNote and watchOutNote as empty strings "".';
  }
  const lines: string[] = [
    'IMPORTANT PERSONALIZED HEALTH ADAPTATION (NEVER include any person name; talk only about the health needs):',
  ];
  if (profile.diet === 'veg') {
    lines.push('- STRICT DIET: Must be 100% Vegetarian (no meat, chicken, fish, seafood, or eggs). Replace non-veg items with veg alternatives (e.g., tofu/paneer/chickpeas/mushrooms) if adapting a classic non-veg dish.');
  }
  if (profile.allergies.length > 0) {
    lines.push(`- STRICT ALLERGY EXCLUSION: Completely AVOID these allergens in every ingredient, garnish, oil, and marinade: ${profile.allergies.join(', ')}. Substitute safely (for example, if milk-allergic, NEVER use curd/yogurt/paneer/butter/ghee/cream — swap with tofu, coconut yogurt, or chickpea/oat options).`);
  }
  if (profile.healthIssues.length > 0) {
    lines.push('- HEALTH CONDITION ADJUSTMENTS:');
    for (const issue of profile.healthIssues) {
      lines.push(`  • ${HEALTH_ISSUE_RECIPE_RULES[issue]}`);
    }
  }
  lines.push(
    '- Fill tailoredNote with 1 warm, specific sentence explaining how this recipe was adapted (e.g., "Low-salt, no-sugar recipe using oats and gentle spices for Diabetes & High BP").'
  );
  lines.push(
    '- Fill watchOutNote with 1 brief honest reminder/caution (never claim 100% safe or medical cure; remind to follow doctor advice for serious conditions).'
  );
  return lines.join('\n');
}

async function createDishSuggestionInteraction(
  ingredients: string[],
  dietMode: 'both' | 'veg' | 'non-veg' | 'drink',
  region: string,
  excludeDishes: string[],
  targetCount: number,
  language: 'en' | 'hi',
  healthProfile: DishHealthProfilePayload | null = null
) {
  const shuffled = [...CULINARY_DIRECTIONS].sort(() => Math.random() - 0.5);
  const pickedAngles = shuffled.slice(0, 2).join(' AND ');
  const sessionSalt = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  const dietDirective =
    dietMode === 'veg'
      ? 'ALL suggested dishes MUST be strictly Vegetarian (no meat, chicken, fish, seafood, or eggs).'
      : dietMode === 'non-veg'
        ? 'ALL suggested dishes MUST be Non-Vegetarian (use chicken, fish, seafood, eggs, or lean meat as the protein star).'
        : dietMode === 'drink'
          ? 'ALL suggested creations MUST be nourishing healthy Drinks, smoothies, tonics, lassis, infused waters, lattes, or functional beverages (mark diet accurately).'
          : 'Suggest a varied MIX covering both Vegetarian and Non-Vegetarian options whenever the user selected ingredients allow (or a balanced set including a drink if fruit/beverage ingredients were picked).';

  const regionLine = REGION_DIRECTIVES[region]
    ? `REQUIRED REGIONAL CUISINE: ${REGION_DIRECTIVES[region]} Every single suggested dish must authentically reflect this region.`
    : `Culinary inspiration for this round: ${pickedAngles}.`;

  const exclusionBlock =
    excludeDishes.length > 0
      ? `NEVER repeat or closely imitate any of these already-shown dishes: ${excludeDishes.join(', ')}. Invent genuinely DIFFERENT recipes with distinct cooking methods and names.`
      : 'Invent fresh, creative everyday recipes—not just generic predictable staples.';

  const languageLine =
    language === 'hi'
      ? 'LANGUAGE REQUIREMENT (CRITICAL): Write ALL user-facing text in warm, simple, everyday Hindi using Devanagari script (including styleNote, dish name, cuisineStyle, tagline, prepTime, cookTime, totalTime, servings, matchedIngredients, extraIngredients, every fullIngredients item/amount/note, every step, nutrition.keyMicronutrients, every healthBenefits bullet, every healthierSwaps entry (unhealthy, healthyAlternative, reason), servingSuggestion, and smartSwapTip). Use plain home-kitchen Hindi words that parents and elders easily understand. KEEP ONLY the exact enum/code fields in English: diet ("veg" | "non-veg"), type ("Meal" | "Snack" | "Drink" | "Dessert"), difficulty ("Easy" | "Moderate"), and visualKey.'
      : 'Write all user-facing text in clear, warm, plain English.';

  const effectiveDietMode: 'both' | 'veg' | 'non-veg' | 'drink' =
    healthProfile?.diet === 'veg' && (dietMode === 'non-veg' || dietMode === 'both')
      ? 'veg'
      : dietMode;
  const dietDirectiveEffective =
    healthProfile?.diet === 'veg' && dietMode !== 'drink'
      ? 'ALL suggested dishes MUST be strictly Vegetarian (no meat, chicken, fish, seafood, or eggs) to respect the selected vegetarian profile.'
      : dietDirective;
  const healthDirective = buildHealthTailoringDirective(healthProfile);

  const prompt = [
    `Creative Dish Suggestion Request (variation token: ${sessionSalt}).`,
    `User selected ingredients: ${ingredients.join(', ')}.`,
    `Preference mode: ${effectiveDietMode}. ${dietDirectiveEffective}`,
    `Create exactly ${targetCount} distinct, realistic, appetizing, healthy homemade dishes or drinks using primarily these ingredients (plus minimal basic pantry items).`,
    healthDirective,
    regionLine,
    exclusionBlock,
    languageLine,
    'Make sure each dish uses a DIFFERENT visualKey from the allowed enum list so each card has a distinct visual. STRICT RULE: Vegetarian dishes must NEVER use chicken_tikka, chicken_soup, steamed_fish, egg_chaat, or nonveg_kitchen_spread. Non-vegetarian dishes should use chicken_tikka, chicken_soup, steamed_fish, egg_chaat, or nonveg_kitchen_spread. Drink recipes should use beet_juice, orange_juice, almond_milk, banana_shake, coconut_drink, lemon_cooler, or hibiscus_tea.',
    'HEALTHY COOKING RULE (CRITICAL): Every suggested dish MUST be genuinely healthy—use whole grains/flours instead of maida/refined flour, minimal cold-pressed oil or steaming/grilling/sautéing/baking instead of deep-frying, natural sweetness (dates/fruit/jaggery in tiny amounts) instead of refined white sugar, and zero artificial sauces or mayo. Populate healthierSwaps with 1 to 3 smart healthy upgrades whenever this dish improves on a classic richer/refined version (leave empty only if the dish is already pure whole foods like steamed veggies or fresh juice).',
    'For EVERY dish, include a complete cookable recipe: exact measured fullIngredients (with amounts and short prep notes), prep/cook/total time, difficulty, 4-6 clear step-by-step instructions with heat and timing cues, and a short servingSuggestion.',
    'Give honest, realistic approximate nutrition numbers per serving (calories, proteinGrams, carbsGrams, fatGrams, fiberGrams, sugarGrams, keyMicronutrients) and 2-3 clear plain-language healthBenefits explaining what this nutrition does for the body.',
  ].join('\n');

  const systemInstruction =
    language === 'hi'
      ? 'You are EatWise\'s inventive, nutrition-aware Indian home chef. Respond in warm, natural, simple Hindi (Devanagari) so every family member—including parents and elders—can easily read and cook the recipe. Never repeat previous dish names. Explain what nutrition each dish gives the body clearly and honestly.'
      : 'You are EatWise\'s inventive, nutrition-aware home chef. Every time the user asks, you invent fresh, practical, genuinely varied recipes built around their chosen ingredients—never repeating previous dish names. Explain clearly what nutrition each dish provides to the body in warm, plain, honest language.';

  let lastError: unknown;
  for (const model of LABEL_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return {
          model,
          interaction: await ai.interactions.create({
            model,
            system_instruction: systemInstruction,
            input: prompt,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: SUGGEST_DISHES_SCHEMA,
            },
            store: false,
          }),
        };
      } catch (err) {
        lastError = err;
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

async function createDirectDishRecipeInteraction(
  dishName: string,
  language: 'en' | 'hi',
  healthProfile: DishHealthProfilePayload | null = null
) {
  const languageLine =
    language === 'hi'
      ? 'LANGUAGE REQUIREMENT (CRITICAL): Write ALL user-facing text in warm, simple, everyday Hindi using Devanagari script (including styleNote, dish name, cuisineStyle, tagline, prepTime, cookTime, totalTime, servings, matchedIngredients, extraIngredients, every fullIngredients item/amount/note, every step, nutrition.keyMicronutrients, every healthBenefits bullet, every healthierSwaps entry (unhealthy, healthyAlternative, reason), servingSuggestion, smartSwapTip, tailoredNote, and watchOutNote). Use plain home-kitchen Hindi words that parents and elders easily understand. KEEP ONLY the exact enum/code fields in English: diet ("veg" | "non-veg"), type ("Meal" | "Snack" | "Drink" | "Dessert"), difficulty ("Easy" | "Moderate"), and visualKey.'
      : 'Write all user-facing text in clear, warm, plain English.';
  const healthDirective = buildHealthTailoringDirective(healthProfile);

  const prompt = [
    `Direct Healthy Dish Recipe & Makeover Request.`,
    `The user explicitly asked for the dish: "${dishName}".`,
    healthProfile
      ? `Return EXACTLY 1 dish in the dishes array — specifically a HEALTHY version of "${dishName}" thoughtfully adapted to fit the selected health conditions, allergies, and diet below (mention the adaptation clearly in the tagline and tailoredNote).`
      : `Return EXACTLY 1 dish in the dishes array — specifically a HEALTHY, authentic, home-cookable version of "${dishName}". Do NOT substitute a totally different dish.`,
    `UNHEALTHY DISH MAKEOVER RULE (CRITICAL): If "${dishName}" is classically unhealthy, refined, deep-fried, fast food, or high-sugar (for example: Veg Momos, Samosa, Burger, Pizza, Chowmein/Hakka Noodles, Maggi/Instant Noodles, French Fries, White-sauce Pasta, Chole Bhature, Pav Bhaji, Pakora, Spring Rolls, Cake, Milkshake, etc.):`,
    `  1. Set isHealthyMakeover to true.`,
    `  2. Replace EVERY unhealthy ingredient and cooking method with a genuinely healthy everyday alternative (for example, for Veg Momos: replace maida/refined flour with whole wheat atta, oats flour, or suji wrapper; steam instead of frying; load with fresh cabbage, carrot, beans, spinach, paneer/tofu or soya granules for protein; replace mayo/store sauces with homemade tomato-roasted-garlic or hung curd mint chutney).`,
    `  3. Do NOT put the swapped-out unhealthy ingredient (like maida, deep-fry oil, mayo, heavy cream, white sugar) in fullIngredients or steps — use ONLY the healthier ingredients!`,
    `  4. Fill healthierSwaps with 3 to 4 crisp entries showing { unhealthy, healthyAlternative, reason } matching the exact swaps you used in the recipe.`,
    `If "${dishName}" is already a generally healthy homemade dish (like Dal Khichdi or Palak Paneer), set isHealthyMakeover to false and include 0 to 2 optional light healthierSwaps (e.g., low-oil tadka, whole grain side).`,
    healthDirective,
    `Classify its diet accurately: "veg" if strictly vegetarian (including paneer, dal, vegetables, dairy, milk drinks, veg desserts), or "non-veg" if it contains meat, chicken, fish, seafood, or eggs.`,
    `Classify its type accurately: "Meal", "Snack", "Drink", or "Dessert".`,
    `Pick the closest matching visualKey from the allowed enum list. STRICT RULE: Vegetarian dishes must NEVER use chicken_tikka, chicken_soup, steamed_fish, egg_chaat, or nonveg_kitchen_spread. Non-vegetarian dishes should use chicken_tikka, chicken_soup, steamed_fish, egg_chaat, or nonveg_kitchen_spread. Drink recipes should use beet_juice, orange_juice, almond_milk, banana_shake, coconut_drink, lemon_cooler, or hibiscus_tea.`,
    `Provide a complete cookable recipe: exact measured fullIngredients (8-12 items with amounts and short prep notes), realistic prep/cook/total time, difficulty, servings, 5-7 clear step-by-step instructions with heat and timing cues, and a short servingSuggestion + smartSwapTip.`,
    `Put the main defining ingredients in matchedIngredients and minor pantry/spice items in extraIngredients.`,
    `Give honest, realistic approximate nutrition numbers per serving (calories, proteinGrams, carbsGrams, fatGrams, fiberGrams, sugarGrams, keyMicronutrients) and 3-4 clear plain-language healthBenefits explaining what this nutrition does for the body.`,
    `Write a concise, helpful 1-sentence styleNote introducing this healthier homemade version.`,
    languageLine,
  ].join('\n');

  const systemInstruction =
    language === 'hi'
      ? 'You are EatWise\'s nutrition-aware Indian home chef. When a user names any dish—especially unhealthy/street food like Veg Momos, Pizza, Burger, Samosa, or Noodles—return a genuinely delicious, healthier homemade makeover of that exact dish, replacing maida/deep-frying/refined sugar/mayo with healthy whole ingredients and explaining every swap clearly in warm, simple Hindi (Devanagari).'
      : 'You are EatWise\'s nutrition-aware home chef. When a user names any dish—especially unhealthy/street food like Veg Momos, Pizza, Burger, Samosa, or Noodles—return a genuinely delicious, healthier homemade makeover of that exact dish, replacing maida/deep-frying/refined sugar/mayo with healthy whole ingredients and explaining every swap clearly in plain English.';

  let lastError: unknown;
  for (const model of LABEL_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return {
          model,
          interaction: await ai.interactions.create({
            model,
            system_instruction: systemInstruction,
            input: prompt,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: SUGGEST_DISHES_SCHEMA,
            },
            store: false,
          }),
        };
      } catch (err) {
        lastError = err;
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

app.post('/api/suggest-dishes', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'The dish suggester service is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as
    | {
        ingredients?: unknown;
        dietMode?: unknown;
        region?: unknown;
        excludeDishes?: unknown;
        count?: unknown;
        language?: unknown;
        dishName?: unknown;
        healthProfile?: unknown;
      }
    | undefined;

  const healthProfile = sanitizeHealthProfilePayload(body?.healthProfile);

  const rawDiet = typeof body?.dietMode === 'string' ? body.dietMode.trim().toLowerCase() : 'both';
  const rawDishName =
    typeof body?.dishName === 'string'
      ? body.dishName.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)
      : '';
  const isByNameMode = rawDiet === 'by-name' || rawDishName.length > 0;

  const ingredients = sanitizeStringList(body?.ingredients, 25, 48);
  if (isByNameMode && !rawDishName) {
    res.status(400).json({ error: 'Please enter a dish name (for example, Paneer Tikka).' });
    return;
  }
  if (!isByNameMode && ingredients.length === 0) {
    res.status(400).json({ error: 'Please select or add at least one ingredient first.' });
    return;
  }

  const dietMode: 'both' | 'veg' | 'non-veg' | 'drink' =
    rawDiet === 'veg' || rawDiet === 'non-veg' || rawDiet === 'drink' ? rawDiet : 'both';

  const rawRegion = typeof body?.region === 'string' ? body.region.trim().toLowerCase() : 'any';
  const region = Object.prototype.hasOwnProperty.call(REGION_DIRECTIVES, rawRegion) ? rawRegion : 'any';

  const rawLanguage = typeof body?.language === 'string' ? body.language.trim().toLowerCase() : 'en';
  const language: 'en' | 'hi' = rawLanguage === 'hi' ? 'hi' : 'en';

  const excludeDishes = sanitizeStringList(body?.excludeDishes, 40, 80);
  const requestedCount = Number(body?.count);
  const targetCount = Number.isFinite(requestedCount) ? Math.min(3, Math.max(2, Math.round(requestedCount))) : 3;

  try {
    const { model, interaction } = isByNameMode
      ? await createDirectDishRecipeInteraction(rawDishName, language, healthProfile)
      : await createDishSuggestionInteraction(
          ingredients,
          dietMode,
          region,
          excludeDishes,
          targetCount,
          language,
          healthProfile
        );

    const outputText = interaction?.output_text?.trim();
    if (!outputText) {
      res.status(502).json({ error: 'No dish suggestions were returned. Please try again.' });
      return;
    }

    let rawParsed: Record<string, unknown>;
    try {
      rawParsed = JSON.parse(outputText) as Record<string, unknown>;
    } catch {
      res.status(502).json({ error: 'Could not read the suggested dishes right now. Please try again.' });
      return;
    }

    const rawDishes = Array.isArray(rawParsed.dishes) ? rawParsed.dishes : [];
    const validTypes = new Set(['Meal', 'Snack', 'Drink', 'Dessert']);
    const clampNum = (v: unknown, min: number, max: number, fallback: number) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n * 10) / 10)) : fallback;
    };

    const dishes = rawDishes
      .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object'))
      .slice(0, isByNameMode ? 1 : 3)
      .map((d) => {
        const rawNut =
          d.nutrition && typeof d.nutrition === 'object' ? (d.nutrition as Record<string, unknown>) : {};
        const diet: 'veg' | 'non-veg' = isByNameMode
          ? d.diet === 'non-veg'
            ? 'non-veg'
            : 'veg'
          : dietMode === 'veg'
            ? 'veg'
            : dietMode === 'non-veg'
              ? 'non-veg'
              : d.diet === 'non-veg'
                ? 'non-veg'
                : 'veg';
        const type =
          !isByNameMode && dietMode === 'drink'
            ? 'Drink'
            : typeof d.type === 'string' && validTypes.has(d.type)
              ? d.type
              : 'Meal';
        const NONVEG_KEYS = new Set([
          'chicken_tikka',
          'chicken_soup',
          'steamed_fish',
          'egg_chaat',
          'nonveg_kitchen_spread',
        ]);
        const DRINK_KEYS = new Set([
          'beet_juice',
          'orange_juice',
          'almond_milk',
          'banana_shake',
          'coconut_drink',
          'lemon_cooler',
          'hibiscus_tea',
        ]);
        const rawKey = typeof d.visualKey === 'string' ? d.visualKey.trim() : '';
        let visualKey = VALID_VISUAL_KEYS.has(rawKey) ? rawKey : '';

        if (diet === 'veg' && NONVEG_KEYS.has(visualKey)) {
          visualKey = '';
        }
        if (type === 'Drink' && !DRINK_KEYS.has(visualKey)) {
          visualKey = '';
        }
        if (!visualKey) {
          visualKey =
            diet === 'non-veg'
              ? 'chicken_tikka'
              : type === 'Drink'
                ? 'lemon_cooler'
                : 'khichdi_bowl';
        }

        const fullIngredients = Array.isArray(d.fullIngredients)
          ? d.fullIngredients
              .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === 'object'))
              .slice(0, 14)
              .map((row) => ({
                item: String(row.item ?? '').trim().slice(0, 64),
                amount: String(row.amount ?? 'to taste').trim().slice(0, 36),
                note: typeof row.note === 'string' && row.note.trim() ? row.note.trim().slice(0, 48) : undefined,
              }))
              .filter((row) => row.item.length > 0)
          : [];

        const difficulty = d.difficulty === 'Moderate' ? 'Moderate' : 'Easy';
        const prepTimeStr = String(d.prepTime ?? '10 min').trim().slice(0, 24);
        const cookTimeStr = String(d.cookTime ?? '15 min').trim().slice(0, 30);
        const totalTimeStr = String(d.totalTime ?? prepTimeStr).trim().slice(0, 24);

        const healthierSwaps = Array.isArray(d.healthierSwaps)
          ? d.healthierSwaps
              .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === 'object'))
              .slice(0, 5)
              .map((row) => ({
                unhealthy: String(row.unhealthy ?? '').trim().slice(0, 72),
                healthyAlternative: String(row.healthyAlternative ?? '').trim().slice(0, 96),
                reason: String(row.reason ?? '').trim().slice(0, 160),
              }))
              .filter((row) => row.unhealthy.length > 0 && row.healthyAlternative.length > 0)
          : [];

        return {
          name: String(d.name ?? 'Fresh Kitchen Dish').trim().slice(0, 90),
          diet,
          type,
          cuisineStyle: String(d.cuisineStyle ?? 'Homestyle Fresh').trim().slice(0, 48),
          tagline: String(d.tagline ?? '').trim().slice(0, 220),
          prepTime: prepTimeStr,
          cookTime: cookTimeStr,
          totalTime: totalTimeStr,
          difficulty,
          servings: String(d.servings ?? '2 servings').trim().slice(0, 24),
          visualKey,
          matchedIngredients: sanitizeStringList(d.matchedIngredients, 20, 48),
          extraIngredients: sanitizeStringList(d.extraIngredients, 8, 48),
          fullIngredients,
          steps: sanitizeStringList(d.steps, 7, 320),
          nutrition: {
            calories: Math.round(clampNum(rawNut.calories, 15, 1600, 260)),
            proteinGrams: clampNum(rawNut.proteinGrams, 0, 120, 10),
            carbsGrams: clampNum(rawNut.carbsGrams, 0, 200, 28),
            fatGrams: clampNum(rawNut.fatGrams, 0, 90, 9),
            fiberGrams: clampNum(rawNut.fiberGrams, 0, 50, 5),
            sugarGrams: clampNum(rawNut.sugarGrams, 0, 120, 4),
            keyMicronutrients: sanitizeStringList(rawNut.keyMicronutrients, 6, 32),
          },
          healthBenefits: sanitizeStringList(d.healthBenefits, 4, 220),
          servingSuggestion: String(d.servingSuggestion ?? '').trim().slice(0, 180),
          smartSwapTip: String(d.smartSwapTip ?? '').trim().slice(0, 200),
          isHealthyMakeover: Boolean(d.isHealthyMakeover),
          healthierSwaps: healthierSwaps.length > 0 ? healthierSwaps : undefined,
          tailoredNote:
            typeof d.tailoredNote === 'string' && d.tailoredNote.trim()
              ? d.tailoredNote.trim().slice(0, 240)
              : undefined,
          watchOutNote:
            typeof d.watchOutNote === 'string' && d.watchOutNote.trim()
              ? d.watchOutNote.trim().slice(0, 240)
              : undefined,
        };
      })
      .filter((d) => d.name.length > 0);

    if (dishes.length === 0) {
      res.status(502).json({ error: 'Could not generate dishes for those ingredients. Please try again.' });
      return;
    }

    res.json({
      styleNote: String(rawParsed.styleNote ?? '').trim().slice(0, 240),
      dishes,
      modelUsed: model,
      language,
    });
  } catch (err) {
    const details = extractErrorDetails(err);
    console.warn(`Dish suggester request failed (${details.status || 'network'} ${details.code}): ${details.message}`);
    const { status, message } = getFriendlyApiError(err);
    res.status(status).json({ error: message.replace(/label read(?:er|ing)/gi, 'dish suggestion') });
  }
});

const TRANSLATE_DISHES_SCHEMA = {
  type: 'object',
  properties: {
    styleNote: { type: 'string' },
    dishes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          cuisineStyle: { type: 'string' },
          tagline: { type: 'string' },
          prepTime: { type: 'string' },
          cookTime: { type: 'string' },
          totalTime: { type: 'string' },
          servings: { type: 'string' },
          matchedIngredients: { type: 'array', items: { type: 'string' } },
          extraIngredients: { type: 'array', items: { type: 'string' } },
          fullIngredients: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                item: { type: 'string' },
                amount: { type: 'string' },
                note: { type: 'string' },
              },
              required: ['item', 'amount'],
            },
          },
          steps: { type: 'array', items: { type: 'string' } },
          keyMicronutrients: { type: 'array', items: { type: 'string' } },
          healthBenefits: { type: 'array', items: { type: 'string' } },
          servingSuggestion: { type: 'string' },
          smartSwapTip: { type: 'string' },
          healthierSwaps: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                unhealthy: { type: 'string' },
                healthyAlternative: { type: 'string' },
                reason: { type: 'string' },
              },
              required: ['unhealthy', 'healthyAlternative', 'reason'],
            },
          },
          tailoredNote: { type: 'string' },
          watchOutNote: { type: 'string' },
        },
        required: [
          'name',
          'cuisineStyle',
          'tagline',
          'prepTime',
          'cookTime',
          'totalTime',
          'servings',
          'matchedIngredients',
          'extraIngredients',
          'fullIngredients',
          'steps',
          'keyMicronutrients',
          'healthBenefits',
          'servingSuggestion',
          'smartSwapTip',
        ],
      },
    },
  },
  required: ['styleNote', 'dishes'],
};

app.post('/api/translate-dishes', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({ error: 'Translation service is not configured yet.' });
    return;
  }

  const body = req.body as
    | { targetLanguage?: unknown; styleNote?: unknown; dishes?: unknown }
    | undefined;

  const targetLanguage: 'en' | 'hi' =
    typeof body?.targetLanguage === 'string' && body.targetLanguage.trim().toLowerCase() === 'hi'
      ? 'hi'
      : 'en';

  const inputDishes = Array.isArray(body?.dishes) ? body.dishes.slice(0, 3) : [];
  if (inputDishes.length === 0) {
    res.status(400).json({ error: 'No dishes provided to translate.' });
    return;
  }

  const styleNoteIn = typeof body?.styleNote === 'string' ? body.styleNote.trim().slice(0, 260) : '';
  const compactSource = {
    styleNote: styleNoteIn,
    dishes: inputDishes.map((raw) => {
      const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
      const nut = (d.nutrition && typeof d.nutrition === 'object' ? d.nutrition : {}) as Record<string, unknown>;
      return {
        name: String(d.name ?? ''),
        cuisineStyle: String(d.cuisineStyle ?? ''),
        tagline: String(d.tagline ?? ''),
        prepTime: String(d.prepTime ?? ''),
        cookTime: String(d.cookTime ?? ''),
        totalTime: String(d.totalTime ?? ''),
        servings: String(d.servings ?? ''),
        matchedIngredients: Array.isArray(d.matchedIngredients) ? d.matchedIngredients.map(String) : [],
        extraIngredients: Array.isArray(d.extraIngredients) ? d.extraIngredients.map(String) : [],
        fullIngredients: Array.isArray(d.fullIngredients)
          ? d.fullIngredients.map((row) => {
              const r = (row && typeof row === 'object' ? row : {}) as Record<string, unknown>;
              return {
                item: String(r.item ?? ''),
                amount: String(r.amount ?? ''),
                note: String(r.note ?? ''),
              };
            })
          : [],
        steps: Array.isArray(d.steps) ? d.steps.map(String) : [],
        keyMicronutrients: Array.isArray(nut.keyMicronutrients) ? nut.keyMicronutrients.map(String) : [],
        healthBenefits: Array.isArray(d.healthBenefits) ? d.healthBenefits.map(String) : [],
        servingSuggestion: String(d.servingSuggestion ?? ''),
        smartSwapTip: String(d.smartSwapTip ?? ''),
        healthierSwaps: Array.isArray(d.healthierSwaps)
          ? d.healthierSwaps.map((row) => {
              const r = (row && typeof row === 'object' ? row : {}) as Record<string, unknown>;
              return {
                unhealthy: String(r.unhealthy ?? ''),
                healthyAlternative: String(r.healthyAlternative ?? ''),
                reason: String(r.reason ?? ''),
              };
            })
          : [],
        tailoredNote: String(d.tailoredNote ?? ''),
        watchOutNote: String(d.watchOutNote ?? ''),
      };
    }),
  };

  const targetInstruction =
    targetLanguage === 'hi'
      ? 'Translate EVERY text value accurately into warm, simple, everyday Hindi using Devanagari script so parents and elders can easily read and cook each recipe. Keep numbers accurate and preserve exact array lengths and order.'
      : 'Translate EVERY text value accurately into clear, warm, natural plain English. Keep numbers accurate and preserve exact array lengths and order.';

  let lastError: unknown;
  for (const model of LABEL_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const interaction = await ai.interactions.create({
          model,
          system_instruction:
            'You are a careful bilingual Indian home-cooking translator (English ↔ Hindi Devanagari). Preserve exact recipe meaning, measurements, cooking times, order, and array lengths.',
          input: `${targetInstruction}\n\nSource JSON:\n${JSON.stringify(compactSource)}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: TRANSLATE_DISHES_SCHEMA,
          },
          store: false,
        });

        const outputText = interaction?.output_text?.trim();
        if (!outputText) {
          throw new Error('Empty translation response');
        }
        const parsed = JSON.parse(outputText) as {
          styleNote?: string;
          dishes?: Array<Record<string, unknown>>;
        };
        const translatedList = Array.isArray(parsed.dishes) ? parsed.dishes : [];
        const merged = inputDishes.map((origRaw, i) => {
          const orig = (origRaw && typeof origRaw === 'object' ? origRaw : {}) as Record<string, unknown>;
          const tr = (translatedList[i] && typeof translatedList[i] === 'object'
            ? translatedList[i]
            : {}) as Record<string, unknown>;
          const origNut = (orig.nutrition && typeof orig.nutrition === 'object'
            ? orig.nutrition
            : {}) as Record<string, unknown>;

          return {
            ...orig,
            name: String(tr.name ?? orig.name ?? '').trim(),
            cuisineStyle: String(tr.cuisineStyle ?? orig.cuisineStyle ?? '').trim(),
            tagline: String(tr.tagline ?? orig.tagline ?? '').trim(),
            prepTime: String(tr.prepTime ?? orig.prepTime ?? '').trim(),
            cookTime: String(tr.cookTime ?? orig.cookTime ?? '').trim(),
            totalTime: String(tr.totalTime ?? orig.totalTime ?? '').trim(),
            servings: String(tr.servings ?? orig.servings ?? '').trim(),
            matchedIngredients: sanitizeStringList(tr.matchedIngredients, 20, 64),
            extraIngredients: sanitizeStringList(tr.extraIngredients, 8, 64),
            fullIngredients: Array.isArray(tr.fullIngredients)
              ? tr.fullIngredients
                  .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === 'object'))
                  .map((row) => ({
                    item: String(row.item ?? '').trim().slice(0, 80),
                    amount: String(row.amount ?? '').trim().slice(0, 48),
                    note: typeof row.note === 'string' && row.note.trim() ? row.note.trim().slice(0, 64) : undefined,
                  }))
                  .filter((row) => row.item.length > 0)
              : orig.fullIngredients,
            steps: Array.isArray(tr.steps) && tr.steps.length > 0
              ? sanitizeStringList(tr.steps, 7, 360)
              : orig.steps,
            nutrition: {
              ...origNut,
              keyMicronutrients:
                Array.isArray(tr.keyMicronutrients) && tr.keyMicronutrients.length > 0
                  ? sanitizeStringList(tr.keyMicronutrients, 6, 40)
                  : origNut.keyMicronutrients,
            },
            healthBenefits:
              Array.isArray(tr.healthBenefits) && tr.healthBenefits.length > 0
                ? sanitizeStringList(tr.healthBenefits, 4, 240)
                : orig.healthBenefits,
            servingSuggestion: String(tr.servingSuggestion ?? orig.servingSuggestion ?? '').trim().slice(0, 220),
            smartSwapTip: String(tr.smartSwapTip ?? orig.smartSwapTip ?? '').trim().slice(0, 240),
            healthierSwaps:
              Array.isArray(tr.healthierSwaps) && tr.healthierSwaps.length > 0
                ? tr.healthierSwaps
                    .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === 'object'))
                    .map((row) => ({
                      unhealthy: String(row.unhealthy ?? '').trim().slice(0, 90),
                      healthyAlternative: String(row.healthyAlternative ?? '').trim().slice(0, 110),
                      reason: String(row.reason ?? '').trim().slice(0, 180),
                    }))
                    .filter((row) => row.unhealthy.length > 0 && row.healthyAlternative.length > 0)
                : orig.healthierSwaps,
            tailoredNote:
              typeof tr.tailoredNote === 'string' && tr.tailoredNote.trim()
                ? tr.tailoredNote.trim().slice(0, 260)
                : typeof orig.tailoredNote === 'string' && orig.tailoredNote.trim()
                  ? orig.tailoredNote.trim()
                  : undefined,
            watchOutNote:
              typeof tr.watchOutNote === 'string' && tr.watchOutNote.trim()
                ? tr.watchOutNote.trim().slice(0, 260)
                : typeof orig.watchOutNote === 'string' && orig.watchOutNote.trim()
                  ? orig.watchOutNote.trim()
                  : undefined,
          };
        });

        res.json({
          styleNote: String(parsed.styleNote ?? styleNoteIn).trim().slice(0, 260),
          dishes: merged,
          language: targetLanguage,
          modelUsed: model,
        });
        return;
      } catch (err) {
        lastError = err;
        if (isRateLimitError(err)) break;
        if (attempt < 2 && isRetryableError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
          continue;
        }
        break;
      }
    }
  }

  const details = extractErrorDetails(lastError);
  console.warn(`Dish translation failed (${details.status || 'network'} ${details.code}): ${details.message}`);
  const { status, message } = getFriendlyApiError(lastError);
  res.status(status).json({ error: message.replace(/label read(?:er|ing)/gi, 'recipe translation') });
});

const TRANSLATE_LABEL_SCHEMA = {
  type: 'object',
  properties: {
    productGuess: { type: 'string' },
    summary: { type: 'string' },
    highlights: { type: 'array', items: { type: 'string' } },
    healthyAspects: { type: 'array', items: { type: 'string' } },
    watchOutAspects: { type: 'array', items: { type: 'string' } },
    bodyHealthEffects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          area: { type: 'string' },
          effect: { type: 'string' },
        },
        required: ['area', 'effect'],
      },
    },
    recommendedIntake: {
      type: 'object',
      properties: {
        frequency: { type: 'string' },
        portionGuide: { type: 'string' },
        advice: { type: 'string' },
        bestFor: { type: 'array', items: { type: 'string' } },
        limitFor: { type: 'array', items: { type: 'string' } },
      },
      required: ['frequency', 'portionGuide', 'advice', 'bestFor', 'limitFor'],
    },
    ingredients: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          purpose: { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['purpose', 'explanation'],
      },
    },
  },
  required: [
    'productGuess',
    'summary',
    'highlights',
    'healthyAspects',
    'watchOutAspects',
    'bodyHealthEffects',
    'recommendedIntake',
    'ingredients',
  ],
};

app.post('/api/translate-label', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({ error: 'Translation service is not configured yet.' });
    return;
  }

  const body = req.body as { targetLanguage?: unknown; report?: unknown } | undefined;
  const targetLanguage: 'en' | 'hi' =
    typeof body?.targetLanguage === 'string' && body.targetLanguage.trim().toLowerCase() === 'hi'
      ? 'hi'
      : 'en';
  const orig =
    body?.report && typeof body.report === 'object'
      ? (body.report as Record<string, unknown>)
      : null;

  if (!orig) {
    res.status(400).json({ error: 'No label report provided to translate.' });
    return;
  }

  const origIngredients = Array.isArray(orig.ingredients)
    ? orig.ingredients.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    : [];
  const origEffects = Array.isArray(orig.bodyHealthEffects)
    ? orig.bodyHealthEffects.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    : [];
  const origIntake =
    orig.recommendedIntake && typeof orig.recommendedIntake === 'object'
      ? (orig.recommendedIntake as Record<string, unknown>)
      : {};

  const compactSource = {
    productGuess: String(orig.productGuess ?? ''),
    summary: String(orig.summary ?? ''),
    highlights: Array.isArray(orig.highlights) ? orig.highlights.map(String) : [],
    healthyAspects: Array.isArray(orig.healthyAspects) ? orig.healthyAspects.map(String) : [],
    watchOutAspects: Array.isArray(orig.watchOutAspects) ? orig.watchOutAspects.map(String) : [],
    bodyHealthEffects: origEffects.map((e) => ({
      area: String(e.area ?? ''),
      effect: String(e.effect ?? ''),
    })),
    recommendedIntake: {
      frequency: String(origIntake.frequency ?? ''),
      portionGuide: String(origIntake.portionGuide ?? ''),
      advice: String(origIntake.advice ?? ''),
      bestFor: Array.isArray(origIntake.bestFor) ? origIntake.bestFor.map(String) : [],
      limitFor: Array.isArray(origIntake.limitFor) ? origIntake.limitFor.map(String) : [],
    },
    ingredients: origIngredients.map((i) => ({
      name: String(i.name ?? ''),
      purpose: String(i.purpose ?? ''),
      explanation: String(i.explanation ?? ''),
    })),
  };

  const targetInstruction =
    targetLanguage === 'hi'
      ? 'Translate productGuess, summary, highlights, healthyAspects, watchOutAspects, bodyHealthEffects (area, effect), recommendedIntake (frequency, portionGuide, advice, bestFor, limitFor), and ingredients (purpose, explanation) into simple, warm, everyday Hindi using Devanagari script. Preserve exact numbers, order, and array lengths. Return ONLY the schema fields (do not rename ingredients[].name).'
      : 'Translate productGuess, summary, highlights, healthyAspects, watchOutAspects, bodyHealthEffects (area, effect), recommendedIntake (frequency, portionGuide, advice, bestFor, limitFor), and ingredients (purpose, explanation) into clear, calm, natural plain English. Preserve exact numbers, order, and array lengths.';

  let lastError: unknown;
  for (const model of LABEL_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const interaction = await ai.interactions.create({
          model,
          system_instruction:
            'You are a careful bilingual food-label educator translator (English ↔ Hindi Devanagari). Preserve exact nutrition facts, numbers, order, and array lengths. Never exaggerate or add medical claims.',
          input: `${targetInstruction}\n\nSource JSON:\n${JSON.stringify(compactSource)}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: TRANSLATE_LABEL_SCHEMA,
          },
          store: false,
        });

        const outputText = interaction?.output_text?.trim();
        if (!outputText) {
          throw new Error('Empty label translation response');
        }
        const tr = JSON.parse(outputText) as Record<string, unknown>;
        const trEffects = Array.isArray(tr.bodyHealthEffects)
          ? (tr.bodyHealthEffects as Array<Record<string, unknown>>)
          : [];
        const trIngredients = Array.isArray(tr.ingredients)
          ? (tr.ingredients as Array<Record<string, unknown>>)
          : [];
        const trIntake =
          tr.recommendedIntake && typeof tr.recommendedIntake === 'object'
            ? (tr.recommendedIntake as Record<string, unknown>)
            : {};

        res.json({
          ...orig,
          productGuess: String(tr.productGuess ?? orig.productGuess ?? '').trim(),
          summary: String(tr.summary ?? orig.summary ?? '').trim(),
          highlights:
            Array.isArray(tr.highlights) && tr.highlights.length > 0
              ? tr.highlights.map((s) => String(s).trim()).filter(Boolean)
              : orig.highlights,
          healthyAspects:
            Array.isArray(tr.healthyAspects) && tr.healthyAspects.length > 0
              ? tr.healthyAspects.map((s) => String(s).trim()).filter(Boolean)
              : orig.healthyAspects,
          watchOutAspects:
            Array.isArray(tr.watchOutAspects) && tr.watchOutAspects.length > 0
              ? tr.watchOutAspects.map((s) => String(s).trim()).filter(Boolean)
              : orig.watchOutAspects,
          bodyHealthEffects: origEffects.map((e, i) => ({
            ...e,
            area: String(trEffects[i]?.area ?? e.area ?? '').trim(),
            effect: String(trEffects[i]?.effect ?? e.effect ?? '').trim(),
          })),
          recommendedIntake: {
            ...origIntake,
            frequency: String(trIntake.frequency ?? origIntake.frequency ?? '').trim(),
            portionGuide: String(trIntake.portionGuide ?? origIntake.portionGuide ?? '').trim(),
            advice: String(trIntake.advice ?? origIntake.advice ?? '').trim(),
            bestFor: Array.isArray(trIntake.bestFor)
              ? trIntake.bestFor.map((s) => String(s).trim()).filter(Boolean)
              : origIntake.bestFor,
            limitFor: Array.isArray(trIntake.limitFor)
              ? trIntake.limitFor.map((s) => String(s).trim()).filter(Boolean)
              : origIntake.limitFor,
          },
          ingredients: origIngredients.map((ing, i) => ({
            ...ing,
            purpose: String(trIngredients[i]?.purpose ?? ing.purpose ?? '').trim(),
            explanation: String(trIngredients[i]?.explanation ?? ing.explanation ?? '').trim(),
          })),
          language: targetLanguage,
        });
        return;
      } catch (err) {
        lastError = err;
        if (isRateLimitError(err)) break;
        if (attempt < 2 && isRetryableError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
          continue;
        }
        break;
      }
    }
  }

  const details = extractErrorDetails(lastError);
  console.warn(`Label translation failed (${details.status || 'network'} ${details.code}): ${details.message}`);
  const { status, message } = getFriendlyApiError(lastError);
  res.status(status).json({ error: message });
});

const CLOUDFLARE_IMAGE_MODEL = '@cf/black-forest-labs/flux-1-schnell';
const GENERATED_IMAGE_CACHE = new Map<string, string>();
const MAX_IMAGE_CACHE_ENTRIES = 120;
let cloudflareQuotaResetUntil = 0;

function getCachedFoodImage(key: string): string | null {
  const norm = key.trim().toLowerCase();
  if (!norm) return null;
  const hit = GENERATED_IMAGE_CACHE.get(norm);
  if (!hit) return null;
  // Refresh LRU ordering
  GENERATED_IMAGE_CACHE.delete(norm);
  GENERATED_IMAGE_CACHE.set(norm, hit);
  return hit;
}

function setCachedFoodImage(key: string, dataUrl: string): void {
  const norm = key.trim().toLowerCase();
  if (!norm || !dataUrl) return;
  if (GENERATED_IMAGE_CACHE.has(norm)) GENERATED_IMAGE_CACHE.delete(norm);
  GENERATED_IMAGE_CACHE.set(norm, dataUrl);
  if (GENERATED_IMAGE_CACHE.size > MAX_IMAGE_CACHE_ENTRIES) {
    const oldestKey = GENERATED_IMAGE_CACHE.keys().next().value;
    if (oldestKey) GENERATED_IMAGE_CACHE.delete(oldestKey);
  }
}

async function generatePollinationsFoodImage(prompt: string): Promise<string | null> {
  const apiKey = process.env.POLLINATIONS_API_KEY?.trim();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 22000);
  try {
    const encoded = encodeURIComponent(prompt.slice(0, 480));
    // Use official authenticated gen.pollinations.ai endpoint when POLLINATIONS_API_KEY is set
    // (supports nologo=true cleanly with no watermark and no 45s anonymous cooldown).
    const url = apiKey
      ? `https://gen.pollinations.ai/image/${encoded}?model=flux&width=768&height=576&nologo=true`
      : `https://image.pollinations.ai/prompt/${encoded}?width=768&height=576&nologo=true&model=flux`;
    const headers: Record<string, string> = { 'User-Agent': 'EatWise/1.0' };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    const response = await fetch(url, { headers, signal: controller.signal });
    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`Pollinations fallback failed (${response.status}): ${errText.slice(0, 200)}`);
      return null;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) return null;
    const buf = Buffer.from(await response.arrayBuffer());
    if (buf.length < 1500) return null;
    const mime = contentType.split(';')[0].trim() || 'image/jpeg';
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch (err) {
    console.warn('Pollinations fallback error:', err instanceof Error ? err.message : String(err));
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

interface GeneratedImageResult {
  imageDataUrl: string | null;
  quotaExceeded: boolean;
  provider: 'cache' | 'cloudflare' | 'pollinations' | null;
}

async function generateFoodImageWithFallback(
  cacheKey: string,
  prompt: string,
  fallbackPrompt?: string
): Promise<GeneratedImageResult> {
  const cached = getCachedFoodImage(cacheKey);
  if (cached) {
    return { imageDataUrl: cached, quotaExceeded: false, provider: 'cache' };
  }

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  let quotaExceeded = false;

  if (accountId && apiToken) {
    if (Date.now() < cloudflareQuotaResetUntil) {
      quotaExceeded = true;
    } else {
      const cfResult = await generateCloudflareFoodImage(prompt, fallbackPrompt);
      if (cfResult.imageDataUrl) {
        setCachedFoodImage(cacheKey, cfResult.imageDataUrl);
        return { imageDataUrl: cfResult.imageDataUrl, quotaExceeded: false, provider: 'cloudflare' };
      }
      quotaExceeded = cfResult.quotaExceeded;
    }
  }

  // Try free Pollinations fallback (instant single-image generation when Cloudflare quota is exhausted)
  const polyUrl = await generatePollinationsFoodImage(fallbackPrompt || prompt);
  if (polyUrl) {
    setCachedFoodImage(cacheKey, polyUrl);
    return { imageDataUrl: polyUrl, quotaExceeded: false, provider: 'pollinations' };
  }

  return { imageDataUrl: null, quotaExceeded, provider: null };
}

async function generateCloudflareFoodImage(
  prompt: string,
  fallbackPrompt?: string
): Promise<{ imageDataUrl: string | null; quotaExceeded: boolean }> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!accountId || !apiToken) return { imageDataUrl: null, quotaExceeded: false };

  const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${CLOUDFLARE_IMAGE_MODEL}`;
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const activePrompt = attempt === maxAttempts && fallbackPrompt ? fallbackPrompt : prompt;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: activePrompt,
          steps: 3,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        console.warn(
          `Cloudflare image generation failed (attempt ${attempt}/${maxAttempts}, status ${response.status}): ${errText.slice(0, 240)}`
        );
        const isDailyQuota =
          response.status === 429 &&
          /daily free allocation|10,000 neurons|code":\s*4006/i.test(errText);
        if (isDailyQuota) {
          // Pause Cloudflare calls for 15 min so subsequent cards jump straight to fallback
          cloudflareQuotaResetUntil = Date.now() + 15 * 60 * 1000;
          return { imageDataUrl: null, quotaExceeded: true };
        }
        // Auth errors won't recover on retry
        if (response.status === 401 || response.status === 403) {
          return { imageDataUrl: null, quotaExceeded: false };
        }
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 650 * attempt));
          continue;
        }
        return { imageDataUrl: null, quotaExceeded: false };
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await response.json()) as { result?: { image?: string } };
        const b64 = data?.result?.image?.trim();
        if (b64 && b64.length > 100) {
          const mime = b64.startsWith('iVBOR') ? 'image/png' : 'image/jpeg';
          return { imageDataUrl: `data:${mime};base64,${b64}`, quotaExceeded: false };
        }
        console.warn(`Cloudflare image generation returned empty JSON image (attempt ${attempt}/${maxAttempts})`);
      } else {
        const buf = Buffer.from(await response.arrayBuffer());
        if (buf.length > 100) {
          const mime = contentType.split(';')[0].trim() || 'image/png';
          return { imageDataUrl: `data:${mime};base64,${buf.toString('base64')}`, quotaExceeded: false };
        }
        console.warn(`Cloudflare image generation returned empty binary image (attempt ${attempt}/${maxAttempts})`);
      }

      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 650 * attempt));
      }
    } catch (err) {
      console.warn(
        `Cloudflare image generation error (attempt ${attempt}/${maxAttempts}):`,
        err instanceof Error ? err.message : String(err)
      );
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 650 * attempt));
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  return { imageDataUrl: null, quotaExceeded: false };
}

app.post('/api/generate-dish-image', async (req, res) => {
  const hasAnyProvider = Boolean(
    (process.env.CLOUDFLARE_ACCOUNT_ID?.trim() && process.env.CLOUDFLARE_API_TOKEN?.trim()) ||
      process.env.POLLINATIONS_API_KEY?.trim()
  );

  const body = req.body as
    | {
        name?: unknown;
        diet?: unknown;
        type?: unknown;
        cuisineStyle?: unknown;
        tagline?: unknown;
        matchedIngredients?: unknown;
      }
    | undefined;

  const name = typeof body?.name === 'string' ? body.name.replace(/\s+/g, ' ').trim().slice(0, 100) : '';
  if (!name) {
    res.status(400).json({ error: 'Dish name is required to generate an image.' });
    return;
  }

  const diet = body?.diet === 'non-veg' ? 'non-vegetarian' : 'vegetarian';
  const type = typeof body?.type === 'string' ? body.type.trim().slice(0, 24) : 'Meal';
  const cuisineStyle =
    typeof body?.cuisineStyle === 'string' ? body.cuisineStyle.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
  const tagline =
    typeof body?.tagline === 'string' ? body.tagline.replace(/\s+/g, ' ').trim().slice(0, 180) : '';
  const ingredients = sanitizeStringList(body?.matchedIngredients, 8, 40).join(', ');

  const prompt = [
    `Professional editorial food photography of "${name}", a fresh homemade ${diet} ${cuisineStyle || 'healthy'} ${type.toLowerCase()}.`,
    ingredients ? `Visibly featuring ${ingredients}.` : '',
    tagline ? `Appearance cues: ${tagline}.` : '',
    'Served cleanly in minimalist matte ceramic tableware on a warm natural stone or wood table, soft sunlit daylight, shallow depth of field, vibrant natural colors, appetizing restaurant-quality plating, realistic textures, no text, no watermark, no labels, no logos, no hands.',
  ]
    .filter(Boolean)
    .join(' ');

  const fallbackPrompt = `Editorial food photography of ${name}, homemade ${diet} ${type.toLowerCase()}, minimalist ceramic tableware, natural daylight, appetizing, no text, no watermark.`;

  const result = await generateFoodImageWithFallback(`dish:${name}`, prompt, fallbackPrompt);
  res.json({
    imageDataUrl: result.imageDataUrl,
    configured: hasAnyProvider,
    quotaExceeded: result.quotaExceeded,
    provider: result.provider,
  });
});

app.post('/api/generate-alternative-image', async (req, res) => {
  const hasAnyProvider = Boolean(
    (process.env.CLOUDFLARE_ACCOUNT_ID?.trim() && process.env.CLOUDFLARE_API_TOKEN?.trim()) ||
      process.env.POLLINATIONS_API_KEY?.trim()
  );

  const body = req.body as
    | {
        name?: unknown;
        category?: unknown;
        servingSize?: unknown;
        shortDescription?: unknown;
        ingredients?: unknown;
      }
    | undefined;

  const name = typeof body?.name === 'string' ? body.name.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
  if (!name) {
    res.status(400).json({ error: 'Alternative name is required to generate an image.' });
    return;
  }

  const category =
    typeof body?.category === 'string' ? body.category.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
  const servingSize =
    typeof body?.servingSize === 'string' ? body.servingSize.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
  const shortDescription =
    typeof body?.shortDescription === 'string'
      ? body.shortDescription.replace(/\s+/g, ' ').trim().slice(0, 180)
      : '';
  const ingredients = sanitizeStringList(body?.ingredients, 6, 48).join(', ');

  const prompt = [
    `Studio editorial food photography of ONLY "${name}"${category ? ` (${category})` : ''}.`,
    shortDescription ? `Exact visual subject: ${shortDescription}.` : '',
    ingredients ? `Key visible ingredients: ${ingredients}.` : '',
    servingSize ? `Portion cue: ${servingSize}.` : '',
    'Make the main food or drink accurately match the exact dish name above. Served cleanly in minimalist matte ceramic bowl, plate, or clear glass on a soft warm natural stone or light wooden surface, bright sunlit daylight, shallow depth of field, vibrant natural colors, crisp appetizing textures, clean unbranded presentation, no packaged wrappers, no brand logos, no text, no watermark, no labels, no hands.',
  ]
    .filter(Boolean)
    .join(' ');

  const fallbackPrompt = `Studio food photography of ${name}, served cleanly in a minimalist matte ceramic bowl, plate, or clear glass on warm natural stone, bright sunlit daylight, appetizing realistic texture, no text, no watermark, no logos.`;

  const result = await generateFoodImageWithFallback(`alt:${name}`, prompt, fallbackPrompt);
  res.json({
    imageDataUrl: result.imageDataUrl,
    configured: hasAnyProvider,
    quotaExceeded: result.quotaExceeded,
    provider: result.provider,
  });
});

const ALTERNATIVES_SCHEMA = {
  type: 'object',
  properties: {
    alternatives: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Short, appetizing name of the healthier everyday swap (e.g., "Spiced Cucumber Buttermilk", "Roasted Peanut & Jaggery Chikki Bite").',
          },
          category: {
            type: 'string',
            description: 'Short 2-3 word category label (e.g., "Homemade Cooler", "Whole-Grain Snack", "High-Protein Swap").',
          },
          servingSize: {
            type: 'string',
            description: 'Realistic single serving size (e.g., "1 tall glass (250 ml)" or "1 small bowl (40 g)").',
          },
          shortDescription: {
            type: 'string',
            description: 'Crisp 1-sentence plain-language description of this healthier swap.',
          },
          whyBetter: {
            type: 'array',
            items: { type: 'string' },
            description: 'Exactly 3 short, specific reasons why this is better than the packaged product.',
          },
          nutrition: {
            type: 'object',
            properties: {
              calories: { type: 'number' },
              totalFat: { type: 'number' },
              saturatedFat: { type: 'number' },
              carbohydrates: { type: 'number' },
              sugar: { type: 'number' },
              protein: { type: 'number' },
              sodium: { type: 'number' },
            },
            required: ['calories', 'totalFat', 'saturatedFat', 'carbohydrates', 'sugar', 'protein', 'sodium'],
          },
          recipe: {
            type: 'object',
            properties: {
              prepTime: { type: 'string', description: 'e.g., "5 mins"' },
              cookTime: { type: 'string', description: 'e.g., "0 mins" or "8 mins"' },
              servings: { type: 'string', description: 'e.g., "1 serving" or "2 glasses"' },
              ingredients: {
                type: 'array',
                items: { type: 'string' },
                description: '3 to 6 simple, easy-to-find ingredients with quantities.',
              },
              steps: {
                type: 'array',
                items: { type: 'string' },
                description: '3 to 4 clear, short preparation steps.',
              },
              tip: {
                type: 'string',
                description: 'One short practical kitchen or nutrition tip.',
              },
            },
            required: ['prepTime', 'cookTime', 'servings', 'ingredients', 'steps', 'tip'],
          },
        },
        required: ['name', 'category', 'servingSize', 'shortDescription', 'whyBetter', 'nutrition', 'recipe'],
      },
      description: 'Exactly 3 distinct, realistic healthier everyday swaps for this packaged product.',
    },
  },
  required: ['alternatives'],
};

app.post('/api/suggest-alternatives', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
    return;
  }

  const {
    productId,
    name,
    brand,
    category,
    servingSize,
    nutrition,
    primaryLabels,
    ingredients,
    excludeNames,
    language = 'en',
  } = req.body ?? {};

  const safeName = String(name ?? '').trim().slice(0, 120);
  const safeId = String(productId ?? 'item').trim().replace(/[^a-z0-9-]/gi, '').slice(0, 48) || 'item';
  const safeBrand = String(brand ?? '').trim().slice(0, 80);
  const safeCategory = String(category ?? '').trim().slice(0, 60);
  const safeServing = String(servingSize ?? '').trim().slice(0, 80);
  const targetLanguage: 'en' | 'hi' = language === 'hi' ? 'hi' : 'en';

  if (!safeName) {
    res.status(400).json({ error: 'Product name is required.' });
    return;
  }

  const safeLabels = Array.isArray(primaryLabels)
    ? primaryLabels.map((l) => String(l).trim()).filter(Boolean).slice(0, 6)
    : [];
  const safeIngredients = Array.isArray(ingredients)
    ? ingredients.map((i) => String(i).trim()).filter(Boolean).slice(0, 12)
    : [];
  const safeExclude = Array.isArray(excludeNames)
    ? excludeNames.map((n) => String(n).trim()).filter(Boolean).slice(0, 12)
    : [];

  const n = nutrition && typeof nutrition === 'object' ? (nutrition as Record<string, unknown>) : {};
  const nutritionSummary = `Calories: ${Number(n.calories) || 0} kcal, Total Fat: ${Number(n.totalFat) || 0} g, Saturated Fat: ${Number(n.saturatedFat) || 0} g, Carbs: ${Number(n.carbohydrates) || 0} g, Sugar: ${Number(n.sugar) || 0} g, Protein: ${Number(n.protein) || 0} g, Sodium: ${Number(n.sodium) || 0} mg`;

  const langRule =
    targetLanguage === 'hi'
      ? 'Write ALL text fields (name, category, servingSize, shortDescription, whyBetter, recipe prepTime/cookTime/servings/ingredients/steps/tip) in natural, simple everyday Hindi (Devanagari script). Keep numbers in Arabic digits (0-9).'
      : 'Write ALL text fields in clear, friendly, plain English.';

  const excludeRule =
    safeExclude.length > 0
      ? `IMPORTANT: Do NOT suggest any of these previously shown items or close variations: ${safeExclude.join(', ')}. Generate 3 genuinely fresh, creative, everyday alternatives.`
      : 'Generate 3 genuinely fresh, practical everyday alternatives.';

  const prompt = [
    `Suggest exactly 3 healthier, realistic everyday swaps for this packaged product:`,
    `Product: ${safeName}${safeBrand ? ` by ${safeBrand}` : ''}`,
    `Category: ${safeCategory || 'Packaged food'}`,
    `Serving size: ${safeServing || '1 standard serving'}`,
    `Nutrition per serving: ${nutritionSummary}`,
    safeLabels.length ? `Key watch-outs: ${safeLabels.join(', ')}` : '',
    safeIngredients.length ? `Main ingredients: ${safeIngredients.join(', ')}` : '',
    excludeRule,
    `Each swap MUST be:`,
    `- Practical to make or find easily at home in India (e.g., fresh homemade snacks, whole-food drinks, protein-rich bites, roasted seeds/legumes, fresh fruit bowls, low-sugar spreads, savory chaats).`,
    `- Clearly better on the product's main watch-outs (lower free sugar, lower sodium, less refined oil/saturated fat, or higher fiber/protein) with realistic nutrition estimates per serving (numbers only, non-negative).`,
    `- Same general eating occasion or craving (e.g., swap a fizzy drink with a refreshing drink; swap a salty snack with a crunchy savory snack; swap jam with a fruity spread/breakfast bite; swap cheese with a savory protein/calcium bite).`,
    `- Honest and balanced — never claim anything is "100% safe" or cures diseases.`,
    langRule,
  ]
    .filter(Boolean)
    .join('\n');

  const systemInstruction =
    'You are EatWise, a practical Indian and global nutrition guide. Return strictly valid JSON matching the requested schema with exactly 3 realistic, honest, delicious healthier everyday swaps and quick homemade recipes. No fear-mongering, no medical claims.';

  let lastError: unknown;
  for (const model of LABEL_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const interaction = await ai.interactions.create({
          model,
          input: prompt,
          system_instruction: systemInstruction,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: ALTERNATIVES_SCHEMA,
          },
          store: false,
        });

        const raw = interaction.output_text?.trim() || '';
        const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleaned) as { alternatives?: Array<Record<string, unknown>> };
        const list = Array.isArray(parsed.alternatives) ? parsed.alternatives.slice(0, 3) : [];

        if (list.length === 0) {
          throw new Error('No alternatives returned by model.');
        }

        const stamp = Date.now().toString(36);
        const normalized = list.map((item, idx) => {
          const nu = (item.nutrition ?? {}) as Record<string, unknown>;
          const rc = (item.recipe ?? {}) as Record<string, unknown>;
          const slug = String(item.name ?? `swap-${idx + 1}`)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 28) || `swap-${idx + 1}`;
          return {
            id: `ai-${safeId}-${idx + 1}-${stamp}-${slug}`,
            name: String(item.name ?? `Healthy Swap ${idx + 1}`).trim(),
            category: String(item.category ?? 'Healthy Swap').trim(),
            servingSize: String(item.servingSize ?? '1 serving').trim(),
            shortDescription: String(item.shortDescription ?? '').trim(),
            whyBetter: Array.isArray(item.whyBetter)
              ? item.whyBetter.map((s) => String(s).trim()).filter(Boolean).slice(0, 4)
              : [],
            nutrition: {
              calories: Math.max(0, Math.round(Number(nu.calories) || 0)),
              totalFat: Math.max(0, Number((Number(nu.totalFat) || 0).toFixed(1))),
              saturatedFat: Math.max(0, Number((Number(nu.saturatedFat) || 0).toFixed(1))),
              carbohydrates: Math.max(0, Number((Number(nu.carbohydrates) || 0).toFixed(1))),
              sugar: Math.max(0, Number((Number(nu.sugar) || 0).toFixed(1))),
              protein: Math.max(0, Number((Number(nu.protein) || 0).toFixed(1))),
              sodium: Math.max(0, Math.round(Number(nu.sodium) || 0)),
            },
            recipe: {
              prepTime: String(rc.prepTime ?? '5 mins').trim(),
              cookTime: String(rc.cookTime ?? '0 mins').trim(),
              servings: String(rc.servings ?? '1 serving').trim(),
              ingredients: Array.isArray(rc.ingredients)
                ? rc.ingredients.map((s) => String(s).trim()).filter(Boolean).slice(0, 10)
                : [],
              steps: Array.isArray(rc.steps)
                ? rc.steps.map((s) => String(s).trim()).filter(Boolean).slice(0, 8)
                : [],
              tip: String(rc.tip ?? '').trim(),
            },
          };
        });

        res.json({
          alternatives: normalized,
          language: targetLanguage,
          generatedAt: new Date().toISOString(),
        });
        return;
      } catch (err) {
        lastError = err;
        if (isRateLimitError(err)) break;
        if (attempt < 2 && isRetryableError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
          continue;
        }
        break;
      }
    }
  }

  const details = extractErrorDetails(lastError);
  console.warn(`AI alternatives failed (${details.status || 'network'} ${details.code}): ${details.message}`);
  const { status, message } = getFriendlyApiError(lastError);
  res.status(status).json({ error: message });
});

app.get('/EatWise_Complete_Summary.docx', (_req, res) => {
  const candidates = [
    path.resolve(__dirname, 'public', 'EatWise_Complete_Summary.docx'),
    path.resolve(__dirname, 'dist', 'EatWise_Complete_Summary.docx'),
  ];
  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) {
    res.status(404).send('Summary document not found.');
    return;
  }
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="EatWise_Complete_Summary.docx"'
  );
  res.sendFile(filePath);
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
