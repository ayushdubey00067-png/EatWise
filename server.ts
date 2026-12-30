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

const LABEL_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'] as const;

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
    imageGenerationConfigured: Boolean(
      process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN
    ),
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

async function createDishSuggestionInteraction(
  ingredients: string[],
  dietMode: 'both' | 'veg' | 'non-veg' | 'drink',
  region: string,
  excludeDishes: string[],
  targetCount: number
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

  const prompt = [
    `Creative Dish Suggestion Request (variation token: ${sessionSalt}).`,
    `User selected ingredients: ${ingredients.join(', ')}.`,
    `Preference mode: ${dietMode}. ${dietDirective}`,
    `Create exactly ${targetCount} distinct, realistic, appetizing, healthy homemade dishes or drinks using primarily these ingredients (plus minimal basic pantry items).`,
    regionLine,
    exclusionBlock,
    'Make sure each dish uses a DIFFERENT visualKey from the allowed enum list so each card has a distinct visual. STRICT RULE: Vegetarian dishes must NEVER use chicken_tikka, chicken_soup, steamed_fish, egg_chaat, or nonveg_kitchen_spread. Non-vegetarian dishes should use chicken_tikka, chicken_soup, steamed_fish, egg_chaat, or nonveg_kitchen_spread. Drink recipes should use beet_juice, orange_juice, almond_milk, banana_shake, coconut_drink, lemon_cooler, or hibiscus_tea.',
    'For EVERY dish, include a complete cookable recipe: exact measured fullIngredients (with amounts and short prep notes), prep/cook/total time, difficulty, 4-6 clear step-by-step instructions with heat and timing cues, and a short servingSuggestion.',
    'Give honest, realistic approximate nutrition numbers per serving (calories, proteinGrams, carbsGrams, fatGrams, fiberGrams, sugarGrams, keyMicronutrients) and 2-3 clear plain-language healthBenefits explaining what this nutrition does for the body.',
  ].join('\n');

  let lastError: unknown;
  for (const model of LABEL_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return {
          model,
          interaction: await ai.interactions.create({
            model,
            system_instruction:
              'You are EatWise\'s inventive, nutrition-aware home chef. Every time the user asks, you invent fresh, practical, genuinely varied recipes built around their chosen ingredients—never repeating previous dish names. Explain clearly what nutrition each dish provides to the body in warm, plain, honest language.',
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
    | { ingredients?: unknown; dietMode?: unknown; region?: unknown; excludeDishes?: unknown; count?: unknown }
    | undefined;

  const ingredients = sanitizeStringList(body?.ingredients, 25, 48);
  if (ingredients.length === 0) {
    res.status(400).json({ error: 'Please select or add at least one ingredient first.' });
    return;
  }

  const rawDiet = typeof body?.dietMode === 'string' ? body.dietMode.trim().toLowerCase() : 'both';
  const dietMode: 'both' | 'veg' | 'non-veg' | 'drink' =
    rawDiet === 'veg' || rawDiet === 'non-veg' || rawDiet === 'drink' ? rawDiet : 'both';

  const rawRegion = typeof body?.region === 'string' ? body.region.trim().toLowerCase() : 'any';
  const region = Object.prototype.hasOwnProperty.call(REGION_DIRECTIVES, rawRegion) ? rawRegion : 'any';

  const excludeDishes = sanitizeStringList(body?.excludeDishes, 40, 80);
  const requestedCount = Number(body?.count);
  const targetCount = Number.isFinite(requestedCount) ? Math.min(3, Math.max(2, Math.round(requestedCount))) : 3;

  try {
    const { model, interaction } = await createDishSuggestionInteraction(
      ingredients,
      dietMode,
      region,
      excludeDishes,
      targetCount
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
      .slice(0, 3)
      .map((d) => {
        const rawNut =
          d.nutrition && typeof d.nutrition === 'object' ? (d.nutrition as Record<string, unknown>) : {};
        const diet: 'veg' | 'non-veg' =
          dietMode === 'veg'
            ? 'veg'
            : dietMode === 'non-veg'
              ? 'non-veg'
              : d.diet === 'non-veg'
                ? 'non-veg'
                : 'veg';
        const type =
          dietMode === 'drink'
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
        };
      })
      .filter((d) => d.name.length > 0);

    if (dishes.length === 0) {
      res.status(502).json({ error: 'Could not generate dishes for those ingredients. Please try again.' });
      return;
    }

    res.json({
      styleNote: String(rawParsed.styleNote ?? '').trim().slice(0, 180),
      dishes,
      modelUsed: model,
    });
  } catch (err) {
    const details = extractErrorDetails(err);
    console.warn(`Dish suggester request failed (${details.status || 'network'} ${details.code}): ${details.message}`);
    const { status, message } = getFriendlyApiError(err);
    res.status(status).json({ error: message.replace(/label read(?:er|ing)/gi, 'dish suggestion') });
  }
});

const CLOUDFLARE_IMAGE_MODEL = '@cf/black-forest-labs/flux-1-schnell';

async function generateCloudflareDishImage(prompt: string): Promise<string | null> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!accountId || !apiToken) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 22000);
  try {
    const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${CLOUDFLARE_IMAGE_MODEL}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        steps: 4,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`Cloudflare image generation failed (${response.status}): ${errText.slice(0, 240)}`);
      return null;
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = (await response.json()) as { result?: { image?: string } };
      const b64 = data?.result?.image?.trim();
      if (!b64) return null;
      const mime = b64.startsWith('iVBOR') ? 'image/png' : 'image/jpeg';
      return `data:${mime};base64,${b64}`;
    }

    const buf = Buffer.from(await response.arrayBuffer());
    if (buf.length < 100) return null;
    const mime = contentType.split(';')[0].trim() || 'image/png';
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch (err) {
    console.warn('Cloudflare image generation error:', err instanceof Error ? err.message : String(err));
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

app.post('/api/generate-dish-image', async (req, res) => {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!accountId || !apiToken) {
    res.json({ imageDataUrl: null, configured: false });
    return;
  }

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

  const imageDataUrl = await generateCloudflareDishImage(prompt);
  res.json({ imageDataUrl, configured: true });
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
