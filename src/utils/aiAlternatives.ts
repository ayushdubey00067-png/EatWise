import type { AlternativeItem, Product } from '../types/product';

const STORAGE_PREFIX = 'eatwise_ai_alts_v2::';
const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

// In-memory cache complements sessionStorage so base64 AI images always survive
// route navigation even if sessionStorage hits browser quota limits.
const memoryCache = new Map<string, AlternativeItem[]>();

function cacheKey(productId: string, language: 'en' | 'hi'): string {
  return `${STORAGE_PREFIX}${productId}::${language}`;
}

export function getCachedAiAlternatives(
  productId: string,
  language: 'en' | 'hi'
): AlternativeItem[] | null {
  const key = cacheKey(productId, language);
  const inMem = memoryCache.get(key);
  if (inMem && inMem.length > 0) return inMem;

  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    const list = parsed as AlternativeItem[];
    memoryCache.set(key, list);
    return list;
  } catch {
    return null;
  }
}

export function getCachedAiAlternativeById(
  productId: string,
  alternativeId: string
): { list: AlternativeItem[]; item: AlternativeItem; language: 'en' | 'hi' } | null {
  for (const lang of ['en', 'hi'] as const) {
    const list = getCachedAiAlternatives(productId, lang);
    if (!list) continue;
    const item = list.find((a) => a.id === alternativeId);
    if (item) return { list, item, language: lang };
  }
  return null;
}

function saveCachedAiAlternatives(
  productId: string,
  language: 'en' | 'hi',
  items: AlternativeItem[]
): void {
  const key = cacheKey(productId, language);
  memoryCache.set(key, items);
  try {
    sessionStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore sessionStorage quota issues; in-memory cache still holds full data + AI photos
  }
}

export function updateCachedAiAlternativeImage(
  productId: string,
  language: 'en' | 'hi',
  alternativeId: string,
  imageUrl: string
): void {
  const existing = getCachedAiAlternatives(productId, language);
  if (!existing) return;
  const updated = existing.map((item) =>
    item.id === alternativeId ? { ...item, image: imageUrl } : item
  );
  saveCachedAiAlternatives(productId, language, updated);
}

function guessArtworkType(
  name: string,
  category: string,
  fallback?: AlternativeItem['artworkType']
): AlternativeItem['artworkType'] {
  const text = `${name} ${category}`.toLowerCase();
  if (/(tea|chai|hibiscus|infusion|चाय|हर्बल)/.test(text)) return 'herbal-iced-tea';
  if (/(coconut|नारियल)/.test(text)) return 'coconut-water';
  if (/(sparkling|soda|fizzy|cooler|soak|शरबत)/.test(text)) return 'sparkling-water';
  if (/(lemon|lime|chaas|buttermilk|lassi|juice|smoothie|shake|drink|water|milk|nimbu|नींबू|छाछ|लस्सी|जूस|पेय)/.test(text))
    return 'lemon-water';
  if (/(makhana|fox ?nut|मखाना)/.test(text)) return 'roasted-makhana';
  if (/(chana|chickpea|sprout|चना|छोले)/.test(text)) return 'roasted-chana';
  if (/(poha|upma|khichdi|dalia|पोहा|उपमा|खिचड़ी|दलिया)/.test(text)) return 'veg-poha';
  if (/(noodle|pasta|vermicelli|seviyan|नूडल|पास्ता|सेवई)/.test(text)) return 'veg-noodles';
  if (/(oat|cookie|biscuit|granola|ओट्स|बिस्कुट)/.test(text)) return 'oats-cookies';
  if (/(banana|peanut|केला|मूंगफली)/.test(text)) return 'banana-peanut';
  if (/(date|almond|fig|ladoo|खजूर|बादाम|लड्डू)/.test(text)) return 'dates-almonds';
  if (/(choc|cocoa|cacao|चॉकलेट|कोको)/.test(text)) return 'dark-chocolate';
  if (/(nut|seed|trail|mix|बादाम|बीज)/.test(text)) return 'trail-mix';
  if (/(cracker|toast|khakhra|roti|wrap|खाखरा|रोटी|टोस्ट)/.test(text)) return 'multigrain-crackers';
  if (/(chip|crisp|baked|चिप्स|बेक्ड)/.test(text)) return 'baked-chips';
  if (/(stick|carrot|cucumber|salad|chaat|veggie|चाट|सलाद)/.test(text)) return 'veg-sticks';
  return fallback ?? 'trail-mix';
}

interface RawAiAlternative {
  id: string;
  name: string;
  category: string;
  servingSize: string;
  shortDescription: string;
  whyBetter: string[];
  nutrition: AlternativeItem['nutrition'];
  recipe: AlternativeItem['recipe'];
}

export async function fetchAiAlternatives(
  product: Product,
  language: 'en' | 'hi',
  extraExcludeNames: string[] = []
): Promise<AlternativeItem[]> {
  // Always exclude predefined alternative names so AI generates genuinely fresh swaps
  const excludeNames = Array.from(
    new Set([
      ...product.alternatives.map((a) => a.name),
      ...extraExcludeNames,
    ])
  ).slice(0, 12);

  const response = await fetch(`${API_BASE}/api/suggest-alternatives`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      category: product.category,
      servingSize: product.servingSize,
      nutrition: product.nutrition,
      primaryLabels: product.primaryLabels,
      ingredients: product.ingredients.map((i) => i.name),
      excludeNames,
      language,
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    alternatives?: RawAiAlternative[];
    error?: string;
  };

  if (!response.ok || !Array.isArray(payload.alternatives) || payload.alternatives.length === 0) {
    throw new Error(
      payload.error ||
        (language === 'hi'
          ? 'इस समय बेहतर विकल्प लोड नहीं हो सके। कृपया दोबारा कोशिश करें।'
          : 'Could not load healthier alternatives right now. Please try again.')
    );
  }

  // Start with image: null so each alternative displays its own freshly AI-generated
  // photo once ready, rather than showing a mismatched photo from a different static item.
  const enriched: AlternativeItem[] = payload.alternatives.slice(0, 3).map((item, idx) => {
    const slot = product.alternatives[idx % product.alternatives.length];
    return {
      ...item,
      artworkType: guessArtworkType(item.name, item.category, slot?.artworkType),
      image: null,
    };
  });

  saveCachedAiAlternatives(product.id, language, enriched);
  return enriched;
}

export async function generateAlternativeImage(
  alternative: AlternativeItem
): Promise<string | null> {
  const maxAttempts = 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(`${API_BASE}/api/generate-alternative-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: alternative.name,
          category: alternative.category,
          servingSize: alternative.servingSize,
          shortDescription: alternative.shortDescription,
          ingredients: alternative.recipe?.ingredients?.slice(0, 6) ?? [],
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          imageDataUrl?: string | null;
          configured?: boolean;
          quotaExceeded?: boolean;
        };
        if (typeof data.imageDataUrl === 'string' && data.imageDataUrl.trim()) {
          return data.imageDataUrl;
        }
        // Fail fast if backend is unconfigured or daily image quota is exhausted
        if (data.configured === false || data.quotaExceeded === true) return null;
      }
    } catch {
      // Retry transient network failure below
    }
    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 750 * attempt));
    }
  }
  return null;
}
