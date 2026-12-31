import type {
  AllergyKey,
  ExtraHealthIssueKey,
  ForYouEvaluation,
  ForYouFinding,
  HealthProfile,
  LabelMetricsForProfile,
  VerdictStatus,
} from '../types/healthProfile';

export const HEALTH_PROFILE_STORAGE_KEY = 'eatwise_health_profile_v1';

export const EMPTY_HEALTH_PROFILE: HealthProfile = {
  diabetes: false,
  highBp: false,
  healthIssues: [],
  allergies: [],
  diet: 'none',
};

export const EXTRA_HEALTH_ISSUE_OPTIONS: Array<{
  key: ExtraHealthIssueKey;
  label: string;
  hi: string;
  shortDesc: string;
  shortDescHi: string;
}> = [
  {
    key: 'cholesterol',
    label: 'High Cholesterol',
    hi: 'हाई कोलेस्ट्रॉल',
    shortDesc: 'Flags trans fats & heavy saturated oils',
    shortDescHi: 'ट्रांस फैट व भारी संतृप्त तेल की जांच',
  },
  {
    key: 'thyroid',
    label: 'Thyroid',
    hi: 'थायरॉइड',
    shortDesc: 'Watches concentrated soy & medicine spacing',
    shortDescHi: 'सोया व दवा के अंतराल का ध्यान',
  },
  {
    key: 'pcos',
    label: 'PCOS',
    hi: 'पीसीओएस (PCOS)',
    shortDesc: 'Checks sugar, maida & refined carbs',
    shortDescHi: 'चीनी, मैदा व रिफाइंड कार्ब्स की जांच',
  },
  {
    key: 'kidney',
    label: 'Kidney Care',
    hi: 'किडनी केयर',
    shortDesc: 'Watches sodium & phosphate additives',
    shortDescHi: 'सोडियम व फॉस्फेट एडिटिव्स की जांच',
  },
  {
    key: 'acidity',
    label: 'Acidity / GERD',
    hi: 'एसिडिटी / गैस',
    shortDesc: 'Notes spicy, acidic or caffeinated cues',
    shortDescHi: 'तीखे, खट्टे व कैफ़ीन तत्वों की जांच',
  },
  {
    key: 'uricAcid',
    label: 'Uric Acid',
    hi: 'यूरिक एसिड',
    shortDesc: 'Flags high-purine & excess fructose items',
    shortDescHi: 'हाई-प्यूरिन व अधिक फ्रक्टोज़ की जांच',
  },
  {
    key: 'anemia',
    label: 'Low Iron',
    hi: 'आयरन की कमी',
    shortDesc: 'Notes tea/coffee blockers & iron cues',
    shortDescHi: 'चाय/कॉफ़ी अवरोधक व आयरन संकेत',
  },
  {
    key: 'weightLoss',
    label: 'Weight Control',
    hi: 'वज़न नियंत्रण',
    shortDesc: 'Watches added sugar, maida & heavy oils',
    shortDescHi: 'चीनी, मैदा व भारी तेल पर नज़र',
  },
];

export const VALID_EXTRA_HEALTH_ISSUES = new Set<ExtraHealthIssueKey>(
  EXTRA_HEALTH_ISSUE_OPTIONS.map((item) => item.key)
);

const TRANS_FAT_RE =
  /\b(trans\s*fat|partially\s+hydrogenated|hydrogenated\s+(?:vegetable\s+)?oil|vanaspati|margarine)\b/i;
const SAT_FAT_OIL_RE =
  /\b(palm\s+oil|palm\s+kernel|palmolein|coconut\s+oil|shortening|butter|ghee|cream|lard|tallow|milk\s+fat)\b/i;
const THYROID_SOY_RE =
  /\b(soy\s+protein|soya\s+protein|soy\s+isolate|soybean|soyabean|soya\s+flour|soy\s+flour|tofu|soya\s+chunks?|soy\s+sauce|soy\s+lecithin|soya\s+lecithin)\b/i;
const REFINED_CARB_RE =
  /\b(maida|refined\s+wheat\s+flour|refined\s+flour|all[\s-]?purpose\s+flour|high[\s-]?fructose\s+corn\s+syrup|hfcs|corn\s+syrup|glucose\s+syrup|invert\s+sugar|maltodextrin|dextrose)\b/i;
const KIDNEY_ADDITIVE_RE =
  /\b(phosphoric\s+acid|sodium\s+phosphate|potassium\s+chloride|potassium\s+phosphate|disodium\s+phosphate|trisodium\s+phosphate|monosodium\s+phosphate|calcium\s+phosphate|e338|e339|e340|e341|e450|e451|e452)\b/i;
const ACIDITY_TRIGGER_RE =
  /\b(red\s+chilli|red\s+chili|chilli\s+powder|chili\s+powder|cayenne|capsaicin|citric\s+acid|vinegar|acetic\s+acid|caffeine|coffee|carbonated|cola|black\s+pepper|garlic\s+powder|tamarind|jalapeno)\b/i;
const HIGH_PURINE_RE =
  /\b(organ\s+meat|liver|kidney|sweetbread|anchov(?:y|ies)|sardines?|mackerel|herring|shellfish|shrimp|prawns?|mussels?|scallops?|yeast\s+extract|beer|high[\s-]?fructose\s+corn\s+syrup|hfcs)\b/i;
const MODERATE_PURINE_RE =
  /\b(beef|pork|mutton|lamb|veal|bacon|sausage|salami|fructose|corn\s+syrup)\b/i;
const IRON_BLOCKER_RE = /\b(black\s+tea|tea\s+extract|green\s+tea|coffee|caffeine|tannin)\b/i;
const WEIGHT_HEAVY_RE =
  /\b(palm\s+oil|palmolein|shortening|vanaspati|maida|refined\s+wheat\s+flour|refined\s+flour|high[\s-]?fructose\s+corn\s+syrup|corn\s+syrup|glucose\s+syrup|liquid\s+glucose|maltodextrin)\b/i;

export const ALLERGY_OPTIONS: Array<{ key: AllergyKey; label: string; hi: string }> = [
  { key: 'milk', label: 'Milk', hi: 'दूध' },
  { key: 'gluten', label: 'Gluten', hi: 'ग्लूटेन' },
  { key: 'peanut', label: 'Peanut', hi: 'मूंगफली' },
  { key: 'tree nuts', label: 'Tree nuts', hi: 'मेवे (ट्री नट्स)' },
  { key: 'soy', label: 'Soy', hi: 'सोया' },
  { key: 'egg', label: 'Egg', hi: 'अंडा' },
  { key: 'fish', label: 'Fish', hi: 'मछली' },
  { key: 'shellfish', label: 'Shellfish', hi: 'शेलफिश' },
  { key: 'sesame', label: 'Sesame', hi: 'तिल' },
];

const ALLERGY_KEYWORDS: Record<AllergyKey, RegExp> = {
  milk: /\b(milk|dairy|whey|casein|caseinate|lactose|butter|ghee|cream|cheese|paneer|yogurt|yoghurt|curd|skimmed milk|milk solids|buttermilk|milk powder|milk fat|milk protein)\b/i,
  gluten: /\b(gluten|wheat|maida|atta|barley|rye|malt|semolina|sooji|suji|durum|spelt|triticale|farina|bulgur|couscous|seitan|atta flour)\b/i,
  peanut: /\b(peanut|peanuts|groundnut|groundnuts|arachis|monkey nut)\b/i,
  'tree nuts': /\b(tree nut|tree nuts|almond|almonds|cashew|cashews|walnut|walnuts|hazelnut|hazelnuts|pistachio|pistachios|pecan|pecans|macadamia|brazil nut|pine nut|chestnut)\b/i,
  soy: /\b(soy|soya|soybean|soyabean|soy lecithin|soya lecithin|tofu|edamame|miso|tempeh|tvp)\b/i,
  egg: /\b(egg|eggs|egg white|egg yolk|albumen|ovalbumin|whole egg|egg powder|mayonnaise)\b/i,
  fish: /\b(fish|salmon|tuna|sardine|sardines|anchovy|anchovies|mackerel|cod|trout|tilapia|fish sauce|fish oil|surimi|bonito|herring|haddock|bass)\b/i,
  shellfish: /\b(shellfish|shrimp|prawn|prawns|crab|lobster|crayfish|clam|clams|mussel|mussels|oyster|oysters|scallop|scallops|squid|calamari|octopus|krill|crustacean|mollusc|mollusk)\b/i,
  sesame: /\b(sesame|til|tahini|gingelly|benne)\b/i,
};

// Non-dairy compounds and plant substitutes that must NOT trigger a Milk allergy match
const NON_DAIRY_MILK_COMPOUNDS =
  /\b(?:cocoa|cacao|shea|mango|kokum|coconut|peanut|almond|cashew|hazelnut|walnut|pistachio|macadamia|pecan|nut|seed|sunflower|sesame|apple|pumpkin)\s+butter\b|\bcream\s+of\s+tartar\b|\bcoconut\s+cream\b|\b(?:oat|soy|soya|soybean|soyabean|almond|coconut|rice|cashew|hazelnut|hemp|pea|quinoa|plant|plant-based|non-dairy|nondairy)\s+milk\b|\b(?:coconut|soy|soya|almond|oat|vegan|plant-based)\s+(?:yogurt|yoghurt|curd|cheese|butter|cream)\b/gi;

// Negated "free" phrases for each allergen (applied ONLY to direct label text, never "may contain")
const ALLERGY_NEGATIONS: Record<AllergyKey, RegExp> = {
  milk: /\b(?:non[\s-]?dairy|dairy[\s-]?free|milk[\s-]?free|lactose[\s-]?free|casein[\s-]?free|whey[\s-]?free|no\s+(?:milk|dairy|lactose)|without\s+(?:milk|dairy|lactose))\b/gi,
  gluten: /\b(?:gluten[\s-]?free|wheat[\s-]?free|no\s+(?:gluten|wheat)|without\s+(?:gluten|wheat))\b/gi,
  peanut: /\b(?:peanut[\s-]?free|peanuts[\s-]?free|groundnut[\s-]?free|no\s+peanuts?|without\s+peanuts?)\b/gi,
  'tree nuts': /\b(?:(?:tree[\s-]?)?nut[\s-]?free|nuts[\s-]?free|no\s+(?:tree\s+)?nuts|without\s+(?:tree\s+)?nuts)\b/gi,
  soy: /\b(?:soy[\s-]?free|soya[\s-]?free|no\s+soya?|without\s+soya?)\b/gi,
  egg: /\b(?:egg[\s-]?free|eggs[\s-]?free|eggless|no\s+eggs?|without\s+eggs?)\b/gi,
  fish: /\b(?:fish[\s-]?free|no\s+fish|without\s+fish)\b/gi,
  shellfish: /\b(?:shellfish[\s-]?free|no\s+shellfish|without\s+shellfish)\b/gi,
  sesame: /\b(?:sesame[\s-]?free|no\s+sesame|without\s+sesame)\b/gi,
};

// "Free from milk, egg and gluten." clause — stop at punctuation or "ingredients" / "contains"
const FREE_FROM_CLAUSE_RE =
  /\bfree\s+(?:from|of)\s+(?!.*\b(?:may\s+contain|contains)\b)[^.;:\n()]+/gi;

// Handle mixed sentences like "Free from milk; contains soy." by splitting per clause
const FREE_FROM_SINGLE_CLAUSE_RE =
  /\bfree\s+(?:from|of)\s+[^.;:\n()]+?(?=\s*(?:[.;:\n()]|\bingredients?\b|\bmay\s+contain\b|\bcontains\b|$))/gi;

const NON_VEG_NEGATIONS_RE =
  /\b(?:egg[\s-]?free|eggs[\s-]?free|eggless|no\s+eggs?|without\s+eggs?|meat[\s-]?free|fish[\s-]?free|gelatine?[\s-]?free)\b/gi;

const NON_VEG_PATTERN =
  /\b(chicken|turkey|beef|pork|mutton|lamb|veal|bacon|ham|sausage|salami|pepperoni|meat|meat extract|bone broth|fish|salmon|tuna|sardine|sardines|anchovy|anchovies|mackerel|cod|shrimp|prawn|prawns|crab|lobster|shellfish|oyster|mussel|clam|squid|calamari|octopus|gelatin|gelatine|lard|tallow|suet|rennet|carmine|cochineal|e120|egg|eggs|egg white|egg yolk|albumen|egg powder|fish sauce|oyster sauce|surimi)\b/i;

const PLACEHOLDER_ONLY_RE =
  /^(?:n\/a|na|none|nil|null|unknown|illegible|unreadable|blurry|unclear|not\s+(?:readable|clear|visible|available|found|listed)|-+|\?+|\.+)$/i;

const PLACEHOLDER_WORDS_RE =
  /\[[^\]]*(?:illegible|unreadable|blurry|unclear|cut\s*off)[^\]]*\]|\b(?:illegible|unreadable|blurry|unclear|not\s+readable|not\s+visible|ingredients|none|null|unknown|n\/a)\b/gi;

function sanitizeDirectTextForAllergy(text: string, allergy: AllergyKey): string {
  // Remove "free from ..." clauses up to punctuation/contains/ingredients
  let cleaned = text.replace(FREE_FROM_SINGLE_CLAUSE_RE, ' ');
  cleaned = cleaned.replace(FREE_FROM_CLAUSE_RE, (match) => {
    const lower = match.toLowerCase();
    return lower.includes('contain') || lower.includes('ingredient') ? match : ' ';
  });
  cleaned = cleaned.replace(ALLERGY_NEGATIONS[allergy], ' ');
  if (allergy === 'milk') {
    cleaned = cleaned.replace(NON_DAIRY_MILK_COMPOUNDS, ' ');
  }
  return cleaned;
}

function sanitizeDirectTextForVeg(text: string): string {
  return text.replace(FREE_FROM_SINGLE_CLAUSE_RE, ' ').replace(NON_VEG_NEGATIONS_RE, ' ');
}

function hasUsableIngredientText(scan: LabelMetricsForProfile): boolean {
  if (scan.readable === false) return false;
  const validIngredientNames = Array.isArray(scan.ingredients)
    ? scan.ingredients
        .map((i) => (i.name || '').trim())
        .filter((n) => n.length >= 2 && !PLACEHOLDER_ONLY_RE.test(n))
    : [];
  if (validIngredientNames.length > 0) return true;

  const combined = [scan.extractedText || '', ...(Array.isArray(scan.allergens) ? scan.allergens : [])]
    .join(' ')
    .replace(PLACEHOLDER_WORDS_RE, ' ')
    .replace(/[^a-zA-Z\u0900-\u097F]+/g, ' ')
    .trim();
  return combined.length >= 3;
}

const VALID_ALLERGIES = new Set<AllergyKey>(ALLERGY_OPTIONS.map((a) => a.key));

export function loadHealthProfile(): HealthProfile {
  if (typeof window === 'undefined') return { ...EMPTY_HEALTH_PROFILE };
  try {
    const raw = window.localStorage.getItem(HEALTH_PROFILE_STORAGE_KEY);
    if (!raw) return { ...EMPTY_HEALTH_PROFILE };
    const parsed = JSON.parse(raw) as Partial<HealthProfile>;
    const allergies = Array.isArray(parsed.allergies)
      ? parsed.allergies.filter((k): k is AllergyKey => VALID_ALLERGIES.has(k as AllergyKey))
      : [];
    const healthIssues = Array.isArray(parsed.healthIssues)
      ? Array.from(
          new Set(
            parsed.healthIssues.filter((k): k is ExtraHealthIssueKey =>
              VALID_EXTRA_HEALTH_ISSUES.has(k as ExtraHealthIssueKey)
            )
          )
        )
      : [];
    const diet =
      parsed.diet === 'veg' || parsed.diet === 'non-veg' ? parsed.diet : 'none';
    return {
      diabetes: Boolean(parsed.diabetes),
      highBp: Boolean(parsed.highBp),
      healthIssues,
      allergies: Array.from(new Set(allergies)),
      diet,
    };
  } catch {
    return { ...EMPTY_HEALTH_PROFILE };
  }
}

export function saveHealthProfile(profile: HealthProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HEALTH_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota failures
  }
}

export function deleteHealthProfile(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(HEALTH_PROFILE_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function hasActiveHealthProfile(profile: HealthProfile): boolean {
  return (
    profile.diabetes ||
    profile.highBp ||
    (profile.healthIssues?.length ?? 0) > 0 ||
    profile.allergies.length > 0 ||
    profile.diet !== 'none'
  );
}

export function countActiveProfileItems(profile: HealthProfile): number {
  return (
    (profile.diabetes ? 1 : 0) +
    (profile.highBp ? 1 : 0) +
    (profile.healthIssues?.length ?? 0) +
    profile.allergies.length +
    (profile.diet !== 'none' ? 1 : 0)
  );
}

export function getExtraHealthIssueLabel(
  key: ExtraHealthIssueKey,
  language: 'en' | 'hi' = 'en'
): string {
  const found = EXTRA_HEALTH_ISSUE_OPTIONS.find((item) => item.key === key);
  if (!found) return key;
  return language === 'hi' ? found.hi : found.label;
}

function getAllergyLabel(key: AllergyKey, language: 'en' | 'hi' = 'en'): string {
  const found = ALLERGY_OPTIONS.find((a) => a.key === key);
  if (!found) return key;
  return language === 'hi' ? found.hi : found.label;
}

export function evaluateLabelForProfile(
  profile: HealthProfile,
  scan: LabelMetricsForProfile,
  language: 'en' | 'hi' = 'en'
): ForYouEvaluation {
  const hi = language === 'hi';
  const findings: ForYouFinding[] = [];

  const ingredientNames = Array.isArray(scan.ingredients)
    ? scan.ingredients.map((i) => i.name).join(', ')
    : '';
  const declaredAllergens = Array.isArray(scan.allergens)
    ? scan.allergens.join(', ')
    : '';
  const directText = [scan.extractedText || '', ingredientNames, declaredAllergens]
    .filter(Boolean)
    .join(' | ');
  const isReadable = scan.readable !== false;
  const mayContainText = isReadable ? (scan.mayContain ?? '').trim() : '';
  const hasIngredientText = hasUsableIngredientText(scan);

  const kind =
    isReadable && (scan.productKind === 'food' || scan.productKind === 'drink')
      ? scan.productKind
      : null;
  const sugar =
    isReadable &&
    typeof scan.sugarPer100 === 'number' &&
    Number.isFinite(scan.sugarPer100) &&
    scan.sugarPer100 >= 0
      ? scan.sugarPer100
      : null;
  const sodium =
    isReadable &&
    typeof scan.sodiumPer100 === 'number' &&
    Number.isFinite(scan.sodiumPer100) &&
    scan.sodiumPer100 >= 0
      ? scan.sodiumPer100
      : null;

  // 1. Diabetes (sugar per 100 g/ml)
  if (profile.diabetes) {
    const label = hi ? 'डायबिटीज (चीनी)' : 'Diabetes (Sugar)';
    if (sugar === null || kind === null) {
      findings.push({
        id: 'diabetes',
        label,
        status: 'cannot-judge',
        reason: hi
          ? 'अंदाज़ा नहीं लग सका, पैकेट जांचें — प्रति 100 ग्रा./मि.ली. चीनी या खाद्य/पेय प्रकार स्पष्ट नहीं पढ़े गए।'
          : 'Cannot judge, check the packet — sugar per 100 g/ml or food/drink type was not clearly readable.',
      });
    } else if (kind === 'drink') {
      if (sugar > 11.25) {
        findings.push({
          id: 'diabetes',
          label,
          status: 'avoid',
          reason: hi
            ? `पेय के लिए चीनी ज़्यादा है (${sugar} ग्रा./100 मि.ली., सीमा >11.25 ग्रा.)।`
            : `High sugar for a drink (${sugar} g/100 ml, limit >11.25 g).`,
        });
      } else if (sugar > 2.5) {
        findings.push({
          id: 'diabetes',
          label,
          status: 'occasionally',
          reason: hi
            ? `पेय के लिए मध्यम चीनी है (${sugar} ग्रा./100 मि.ली., 2.5 ग्रा. से ऊपर)।`
            : `Moderate sugar for a drink (${sugar} g/100 ml, above 2.5 g).`,
        });
      } else {
        findings.push({
          id: 'diabetes',
          label,
          status: 'no-concern',
          reason: hi
            ? `चीनी ${sugar} ग्रा./100 मि.ली. (≤2.5 ग्रा.) है — पैकेट पर कुल कार्ब्स ज़रूर जांचें।`
            : `Sugar is ${sugar} g/100 ml (≤2.5 g) — verify total carbs on the packet.`,
        });
      }
    } else {
      if (sugar > 22.5) {
        findings.push({
          id: 'diabetes',
          label,
          status: 'avoid',
          reason: hi
            ? `खाद्य पदार्थ के लिए चीनी ज़्यादा है (${sugar} ग्रा./100 ग्रा., सीमा >22.5 ग्रा.)।`
            : `High sugar for a food (${sugar} g/100 g, limit >22.5 g).`,
        });
      } else if (sugar > 5) {
        findings.push({
          id: 'diabetes',
          label,
          status: 'occasionally',
          reason: hi
            ? `खाद्य पदार्थ के लिए मध्यम चीनी है (${sugar} ग्रा./100 ग्रा., 5 ग्रा. से ऊपर)।`
            : `Moderate sugar for a food (${sugar} g/100 g, above 5 g).`,
        });
      } else {
        findings.push({
          id: 'diabetes',
          label,
          status: 'no-concern',
          reason: hi
            ? `चीनी ${sugar} ग्रा./100 ग्रा. (≤5 ग्रा.) है — पैकेट पर कुल कार्ब्स ज़रूर जांचें।`
            : `Sugar is ${sugar} g/100 g (≤5 g) — verify total carbs on the packet.`,
        });
      }
    }
  }

  // 2. High BP (sodium per 100 g/ml)
  if (profile.highBp) {
    const label = hi ? 'हाई बीपी (सोडियम)' : 'High BP (Sodium)';
    if (sodium === null || kind === null) {
      findings.push({
        id: 'high-bp',
        label,
        status: 'cannot-judge',
        reason: hi
          ? 'अंदाज़ा नहीं लग सका, पैकेट जांचें — प्रति 100 ग्रा./मि.ली. सोडियम या खाद्य/पेय प्रकार स्पष्ट नहीं पढ़े गए।'
          : 'Cannot judge, check the packet — sodium per 100 g/ml or food/drink type was not clearly readable.',
      });
    } else if (kind === 'drink') {
      if (sodium > 300) {
        findings.push({
          id: 'high-bp',
          label,
          status: 'avoid',
          reason: hi
            ? `पेय के लिए सोडियम ज़्यादा है (${sodium} मि.ग्रा./100 मि.ली., सीमा >300 मि.ग्रा.)।`
            : `High sodium for a drink (${sodium} mg/100 ml, limit >300 mg).`,
        });
      } else if (sodium > 120) {
        findings.push({
          id: 'high-bp',
          label,
          status: 'occasionally',
          reason: hi
            ? `पेय के लिए मध्यम सोडियम है (${sodium} मि.ग्रा./100 मि.ली., 120 मि.ग्रा. से ऊपर)।`
            : `Moderate sodium for a drink (${sodium} mg/100 ml, above 120 mg).`,
        });
      } else {
        findings.push({
          id: 'high-bp',
          label,
          status: 'no-concern',
          reason: hi
            ? `सोडियम ${sodium} मि.ग्रा./100 मि.ली. (≤120 मि.ग्रा.) है — पैकेट पर सर्विंग साइज़ जांचें।`
            : `Sodium is ${sodium} mg/100 ml (≤120 mg) — verify serving size on the packet.`,
        });
      }
    } else {
      if (sodium > 600) {
        findings.push({
          id: 'high-bp',
          label,
          status: 'avoid',
          reason: hi
            ? `खाद्य पदार्थ के लिए सोडियम ज़्यादा है (${sodium} मि.ग्रा./100 ग्रा., सीमा >600 मि.ग्रा.)।`
            : `High sodium for a food (${sodium} mg/100 g, limit >600 mg).`,
        });
      } else if (sodium > 120) {
        findings.push({
          id: 'high-bp',
          label,
          status: 'occasionally',
          reason: hi
            ? `खाद्य पदार्थ के लिए मध्यम सोडियम है (${sodium} मि.ग्रा./100 ग्रा., 120 मि.ग्रा. से ऊपर)।`
            : `Moderate sodium for a food (${sodium} mg/100 g, above 120 mg).`,
        });
      } else {
        findings.push({
          id: 'high-bp',
          label,
          status: 'no-concern',
          reason: hi
            ? `सोडियम ${sodium} मि.ग्रा./100 ग्रा. (≤120 मि.ग्रा.) है — पैकेट पर सर्विंग साइज़ जांचें।`
            : `Sodium is ${sodium} mg/100 g (≤120 mg) — verify serving size on the packet.`,
        });
      }
    }
  }

  // 3. Allergies (ingredients, declared allergens, and "may contain" text)
  if (profile.allergies.length > 0) {
    if (!hasIngredientText && !mayContainText) {
      findings.push({
        id: 'allergies',
        label: hi ? 'एलर्जी' : 'Allergies',
        status: 'cannot-judge',
        reason: hi
          ? 'अंदाज़ा नहीं लग सका, पैकेट जांचें — सामग्री और एलर्जी टेक्स्ट स्पष्ट नहीं पढ़े गए।'
          : 'Cannot judge, check the packet — ingredients and allergen text were not clearly readable.',
      });
    } else {
      const directMatches: string[] = [];
      const mayContainMatches: string[] = [];

      for (const allergy of profile.allergies) {
        const pattern = ALLERGY_KEYWORDS[allergy];
        const sanitizedDirect = sanitizeDirectTextForAllergy(directText, allergy);
        const directHit = sanitizedDirect.match(pattern);
        if (directHit) {
          directMatches.push(`${getAllergyLabel(allergy, language)} (“${directHit[0]}”)`);
          continue;
        }
        const mayHit = mayContainText ? mayContainText.match(pattern) : null;
        if (mayHit) {
          mayContainMatches.push(`${getAllergyLabel(allergy, language)} (“${mayHit[0]}”)`);
        }
      }

      if (directMatches.length > 0 && mayContainMatches.length > 0) {
        findings.push({
          id: 'allergies-both',
          label: hi ? 'एलर्जी (सामग्री और May contain)' : 'Allergies (Ingredients & “May contain”)',
          status: 'avoid',
          reason: hi
            ? `सामग्री में मिला: ${directMatches.join(', ')}। “May contain” में भी मिला: ${mayContainMatches.join(', ')}।`
            : `Matched in ingredients: ${directMatches.join(', ')}. Also in “May contain”: ${mayContainMatches.join(', ')}.`,
        });
      } else if (directMatches.length > 0) {
        findings.push({
          id: 'allergies-direct',
          label: hi ? 'एलर्जी (सामग्री)' : 'Allergies (Ingredients)',
          status: 'avoid',
          reason: hi
            ? `सामग्री / घोषित एलर्जेन में मिला: ${directMatches.join(', ')}।`
            : `Matched in ingredients / declared allergens: ${directMatches.join(', ')}.`,
        });
      } else if (mayContainMatches.length > 0) {
        findings.push({
          id: 'allergies-may',
          label: hi ? 'एलर्जी (“May contain”)' : 'Allergies (“May contain”)',
          status: 'avoid',
          reason: hi
            ? `“May contain” चेतावनी में मिला: ${mayContainMatches.join(', ')}।`
            : `Matched in “May contain” text: ${mayContainMatches.join(', ')}.`,
        });
      } else {
        findings.push({
          id: 'allergies',
          label: hi ? 'एलर्जी' : 'Allergies',
          status: 'no-concern',
          reason: hi
            ? 'पढ़े गए टेक्स्ट में चुनी गई एलर्जी के शब्द नहीं मिले — हमेशा असली पैकेट जांचें।'
            : 'No selected allergen words were spotted in the readable text — always verify the packet.',
        });
      }
    }
  }

  // 4. Veg / Non-Veg preference
  if (profile.diet === 'veg') {
    if (!hasIngredientText) {
      findings.push({
        id: 'diet-veg',
        label: hi ? 'शाकाहारी जांच' : 'Vegetarian Check',
        status: 'cannot-judge',
        reason: hi
          ? 'अंदाज़ा नहीं लग सका, पैकेट जांचें — सामग्री का टेक्स्ट स्पष्ट नहीं पढ़ा गया।'
          : 'Cannot judge, check the packet — ingredients text was not clearly readable.',
      });
    } else {
      const sanitizedVeg = sanitizeDirectTextForVeg(directText);
      const hit = sanitizedVeg.match(NON_VEG_PATTERN);
      if (hit) {
        findings.push({
          id: 'diet-veg',
          label: hi ? 'शाकाहारी जांच' : 'Vegetarian Check',
          status: 'avoid',
          reason: hi
            ? `मांसाहारी सामग्री मिली: “${hit[0]}”।`
            : `Non-veg ingredient spotted: “${hit[0]}”.`,
        });
      } else {
        findings.push({
          id: 'diet-veg',
          label: hi ? 'शाकाहारी जांच' : 'Vegetarian Check',
          status: 'no-concern',
          reason: hi
            ? 'कोई मांसाहारी शब्द नहीं मिला — पैकेट पर हरा शाकाहारी चिह्न ज़रूर जांचें।'
            : 'No non-veg ingredient words were spotted — check the veg symbol on the packet.',
        });
      }
    }
  } else if (profile.diet === 'non-veg') {
    if (!hasIngredientText) {
      findings.push({
        id: 'diet-nonveg',
        label: hi ? 'खान-पान की पसंद' : 'Diet Preference',
        status: 'cannot-judge',
        reason: hi
          ? 'अंदाज़ा नहीं लग सका, पैकेट जांचें — लेबल टेक्स्ट स्पष्ट नहीं पढ़ा गया।'
          : 'Cannot judge, check the packet — label text was not clearly readable.',
      });
    } else {
      findings.push({
        id: 'diet-nonveg',
        label: hi ? 'खान-पान की पसंद' : 'Diet Preference',
        status: 'no-concern',
        reason: hi
          ? 'शाकाहारी और मांसाहारी दोनों तरह की सामग्री आपकी चुनी हुई सेटिंग के अनुकूल हैं।'
          : 'Both vegetarian and non-vegetarian ingredients fit your selected diet setting.',
      });
    }
  }

  // 5. Additional Health Checks (Cholesterol, Thyroid, PCOS, Kidney, Acidity, Uric Acid, Low Iron, Weight Control)
  const extraIssues = Array.isArray(profile.healthIssues) ? profile.healthIssues : [];
  for (const issue of extraIssues) {
    if (issue === 'cholesterol') {
      const label = hi ? 'हाई कोलेस्ट्रॉल' : 'High Cholesterol';
      if (!hasIngredientText) {
        findings.push({
          id: 'issue-cholesterol',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'अंदाज़ा नहीं लग सका — तेल व वसा की जानकारी साफ़ नहीं पढ़ी गई।'
            : 'Cannot judge, check the packet — oil and fat ingredients were not clearly readable.',
        });
      } else {
        const transHit = directText.match(TRANS_FAT_RE);
        const satHit = directText.match(SAT_FAT_OIL_RE);
        if (transHit) {
          findings.push({
            id: 'issue-cholesterol',
            label,
            status: 'avoid',
            reason: hi
              ? `हाइड्रोजनेटेड/ट्रांस फैट संकेत मिला: “${transHit[0]}”।`
              : `Hydrogenated / trans-fat ingredient spotted: “${transHit[0]}”.`,
          });
        } else if (satHit) {
          findings.push({
            id: 'issue-cholesterol',
            label,
            status: 'occasionally',
            reason: hi
              ? `भारी वसा/तेल मिला: “${satHit[0]}” — मात्रा कम और कभी-कभार रखें।`
              : `Saturated-fat source spotted: “${satHit[0]}” — keep portions small and occasional.`,
          });
        } else {
          findings.push({
            id: 'issue-cholesterol',
            label,
            status: 'no-concern',
            reason: hi
              ? 'पढ़े गए टेक्स्ट में ट्रांस फैट या पाम तेल नहीं मिला — पैकेट पर संतृप्त वसा जांचें।'
              : 'No trans-fat or heavy saturated-oil words spotted — verify saturated fat on the packet.',
          });
        }
      }
    } else if (issue === 'thyroid') {
      const label = hi ? 'थायरॉइड' : 'Thyroid';
      if (!hasIngredientText) {
        findings.push({
          id: 'issue-thyroid',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'अंदाज़ा नहीं लग सका — सामग्री सूची साफ़ नहीं पढ़ी गई।'
            : 'Cannot judge, check the packet — ingredients list was not clearly readable.',
        });
      } else {
        const soyHit = directText.match(THYROID_SOY_RE);
        if (soyHit) {
          findings.push({
            id: 'issue-thyroid',
            label,
            status: 'occasionally',
            reason: hi
              ? `सोया सामग्री मिली: “${soyHit[0]}” — थायरॉइड की दवा के तुरंत बाद लेने से बचें।`
              : `Soy ingredient spotted: “${soyHit[0]}” — avoid right around thyroid medicine timing.`,
          });
        } else {
          findings.push({
            id: 'issue-thyroid',
            label,
            status: 'no-concern',
            reason: hi
              ? 'सामग्री में सोया स्रोत नहीं मिला — पैकेट जांचते रहें।'
              : 'No soy-based trigger words were spotted — continue double-checking the packet.',
          });
        }
      }
    } else if (issue === 'pcos') {
      const label = hi ? 'पीसीओएस (PCOS)' : 'PCOS';
      const highSugar =
        sugar !== null && kind !== null && (kind === 'drink' ? sugar > 11.25 : sugar > 22.5);
      const modSugar =
        sugar !== null && kind !== null && (kind === 'drink' ? sugar > 2.5 : sugar > 5);
      const refinedHit = hasIngredientText ? directText.match(REFINED_CARB_RE) : null;
      if (sugar === null && !hasIngredientText) {
        findings.push({
          id: 'issue-pcos',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'अंदाज़ा नहीं लग सका — चीनी या सामग्री सूची साफ़ नहीं पढ़ी गई।'
            : 'Cannot judge, check the packet — sugar value and ingredients were not clearly readable.',
        });
      } else if (highSugar) {
        findings.push({
          id: 'issue-pcos',
          label,
          status: 'avoid',
          reason: hi
            ? `चीनी का स्तर ज़्यादा है (${sugar} ग्रा./100 ${kind === 'drink' ? 'मि.ली.' : 'ग्रा.'})।`
            : `High sugar level (${sugar} g/100 ${kind === 'drink' ? 'ml' : 'g'}).`,
        });
      } else if (modSugar || refinedHit) {
        findings.push({
          id: 'issue-pcos',
          label,
          status: 'occasionally',
          reason: hi
            ? refinedHit
              ? `रिफाइंड कार्ब/सिरप मिला: “${refinedHit[0]}”${modSugar ? ` और चीनी ${sugar} ग्रा.` : ''}।`
              : `मध्यम चीनी स्तर (${sugar} ग्रा.) — प्रोटीन व फाइबर के साथ कभी-कभार लें।`
            : refinedHit
              ? `Refined carb/syrup spotted: “${refinedHit[0]}”${modSugar ? ` and sugar is ${sugar} g` : ''}.`
              : `Moderate sugar (${sugar} g) — keep occasional and pair with protein/fiber.`,
        });
      } else if (sugar === null || kind === null) {
        findings.push({
          id: 'issue-pcos',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'रिफाइंड कार्ब नहीं मिले, लेकिन चीनी की मात्रा साफ़ नहीं पढ़ी गई — पैकेट जांचें।'
            : 'No refined-carb words spotted, but sugar per 100 g/ml was unreadable — check the packet.',
        });
      } else {
        findings.push({
          id: 'issue-pcos',
          label,
          status: 'no-concern',
          reason: hi
            ? `चीनी कम (${sugar} ग्रा.) है और मुख्य रिफाइंड कार्ब नहीं मिले — कुल कार्ब्स भी देखें।`
            : `Low sugar (${sugar} g) and no refined-carb triggers spotted — also check total carbs.`,
        });
      }
    } else if (issue === 'kidney') {
      const label = hi ? 'किडनी केयर' : 'Kidney Care';
      const highSodium =
        sodium !== null && kind !== null && (kind === 'drink' ? sodium > 300 : sodium > 600);
      const modSodium =
        sodium !== null && kind !== null && (kind === 'drink' ? sodium > 120 : sodium > 120);
      const additiveHit = hasIngredientText ? directText.match(KIDNEY_ADDITIVE_RE) : null;
      if (sodium === null && !hasIngredientText) {
        findings.push({
          id: 'issue-kidney',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'अंदाज़ा नहीं लग सका — सोडियम व सामग्री साफ़ नहीं पढ़ी गई।'
            : 'Cannot judge, check the packet — sodium and ingredients were not clearly readable.',
        });
      } else if (additiveHit || highSodium) {
        findings.push({
          id: 'issue-kidney',
          label,
          status: 'avoid',
          reason: hi
            ? additiveHit
              ? `फॉस्फेट/पोटेशियम एडिटिव मिला: “${additiveHit[0]}”${highSodium ? ` और सोडियम ज़्यादा (${sodium} मि.ग्रा.)` : ''}।`
              : `सोडियम ज़्यादा है (${sodium} मि.ग्रा./100 ${kind === 'drink' ? 'मि.ली.' : 'ग्रा.'})।`
            : additiveHit
              ? `Phosphate/potassium additive spotted: “${additiveHit[0]}”${highSodium ? ` and high sodium (${sodium} mg)` : ''}.`
              : `High sodium for kidney care (${sodium} mg/100 ${kind === 'drink' ? 'ml' : 'g'}).`,
        });
      } else if (modSodium) {
        findings.push({
          id: 'issue-kidney',
          label,
          status: 'occasionally',
          reason: hi
            ? `मध्यम सोडियम है (${sodium} मि.ग्रा.) — डॉक्टर की बताई सीमा में ही लें।`
            : `Moderate sodium (${sodium} mg) — keep portions within your doctor’s guidance.`,
        });
      } else if (sodium === null || kind === null) {
        findings.push({
          id: 'issue-kidney',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'फॉस्फेट एडिटिव नहीं मिले, लेकिन सोडियम साफ़ नहीं पढ़ा गया — पैकेट जांचें।'
            : 'No phosphate additives spotted, but sodium per 100 g/ml was unreadable — check the packet.',
        });
      } else {
        findings.push({
          id: 'issue-kidney',
          label,
          status: 'no-concern',
          reason: hi
            ? `कम सोडियम (${sodium} मि.ग्रा.) और कोई फॉस्फेट एडिटिव नहीं दिखा — पैकेट जांचें।`
            : `Low sodium (${sodium} mg) and no phosphate additives spotted — verify the packet.`,
        });
      }
    } else if (issue === 'acidity') {
      const label = hi ? 'एसिडिटी / गैस' : 'Acidity / GERD';
      if (!hasIngredientText) {
        findings.push({
          id: 'issue-acidity',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'अंदाज़ा नहीं लग सका — सामग्री सूची साफ़ नहीं पढ़ी गई।'
            : 'Cannot judge, check the packet — ingredients text was not clearly readable.',
        });
      } else {
        const hit = directText.match(ACIDITY_TRIGGER_RE);
        if (hit) {
          findings.push({
            id: 'issue-acidity',
            label,
            status: 'occasionally',
            reason: hi
              ? `एसिडिटी बढ़ाने वाला तत्व मिल सकता है: “${hit[0]}” — खाली पेट लेने से बचें।`
              : `Possible acidity trigger spotted: “${hit[0]}” — avoid on an empty stomach.`,
          });
        } else {
          findings.push({
            id: 'issue-acidity',
            label,
            status: 'no-concern',
            reason: hi
              ? 'पढ़े गए टेक्स्ट में सामान्य तीखे/एसिडिक ट्रिगर नहीं मिले।'
              : 'No common spicy, acidic, or caffeinated triggers spotted in the readable text.',
          });
        }
      }
    } else if (issue === 'uricAcid') {
      const label = hi ? 'यूरिक एसिड' : 'Uric Acid';
      if (!hasIngredientText && sugar === null) {
        findings.push({
          id: 'issue-uric-acid',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'अंदाज़ा नहीं लग सका — सामग्री और चीनी की जानकारी साफ़ नहीं पढ़ी गई।'
            : 'Cannot judge, check the packet — ingredients and sugar text were not clearly readable.',
        });
      } else {
        const highHit = hasIngredientText ? directText.match(HIGH_PURINE_RE) : null;
        const modHit = hasIngredientText ? directText.match(MODERATE_PURINE_RE) : null;
        const highSugar =
          sugar !== null && kind !== null && (kind === 'drink' ? sugar > 11.25 : sugar > 22.5);
        if (highHit) {
          findings.push({
            id: 'issue-uric-acid',
            label,
            status: 'avoid',
            reason: hi
              ? `हाई-प्यूरिन या HFCS तत्व मिला: “${highHit[0]}”।`
              : `High-purine or HFCS ingredient spotted: “${highHit[0]}”.`,
          });
        } else if (modHit || highSugar) {
          findings.push({
            id: 'issue-uric-acid',
            label,
            status: 'occasionally',
            reason: hi
              ? modHit
                ? `मध्यम जोखिम तत्व मिला: “${modHit[0]}” — मात्रा सीमित रखें।`
                : `चीनी काफ़ी ज़्यादा है (${sugar} ग्रा.) — पानी ज़्यादा पिएं और कम लें।`
              : modHit
                ? `Moderate-risk trigger spotted: “${modHit[0]}” — keep portions limited.`
                : `High sugar (${sugar} g) — limit frequent intake and stay hydrated.`,
          });
        } else {
          findings.push({
            id: 'issue-uric-acid',
            label,
            status: 'no-concern',
            reason: hi
              ? 'पढ़े गए टेक्स्ट में हाई-प्यूरिन या HFCS शब्द नहीं मिले।'
              : 'No high-purine or HFCS trigger words spotted in the readable text.',
          });
        }
      }
    } else if (issue === 'anemia') {
      const label = hi ? 'आयरन की कमी' : 'Low Iron';
      if (!hasIngredientText) {
        findings.push({
          id: 'issue-anemia',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'अंदाज़ा नहीं लग सका — सामग्री सूची साफ़ नहीं पढ़ी गई।'
            : 'Cannot judge, check the packet — ingredients text was not clearly readable.',
        });
      } else {
        const blocker = directText.match(IRON_BLOCKER_RE);
        if (blocker) {
          findings.push({
            id: 'issue-anemia',
            label,
            status: 'occasionally',
            reason: hi
              ? `आयरन अवशोषण कम करने वाला तत्व मिला: “${blocker[0]}” — आयरन-युक्त खाने के साथ न लें।`
              : `Iron-absorption blocker spotted: “${blocker[0]}” — avoid right alongside iron-rich meals.`,
          });
        } else {
          findings.push({
            id: 'issue-anemia',
            label,
            status: 'no-concern',
            reason: hi
              ? 'चाय/कॉफ़ी अवरोधक नहीं मिले — पैकेट पर आयरन % भी जांच सकते हैं।'
              : 'No tea/coffee blockers spotted — check % Iron on the packet if available.',
          });
        }
      }
    } else if (issue === 'weightLoss') {
      const label = hi ? 'वज़न नियंत्रण' : 'Weight Control';
      const highSugar =
        sugar !== null && kind !== null && (kind === 'drink' ? sugar > 11.25 : sugar > 22.5);
      const modSugar =
        sugar !== null && kind !== null && (kind === 'drink' ? sugar > 2.5 : sugar > 5);
      const heavyHit = hasIngredientText ? directText.match(WEIGHT_HEAVY_RE) : null;
      if (sugar === null && !hasIngredientText) {
        findings.push({
          id: 'issue-weight',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'अंदाज़ा नहीं लग सका — चीनी व सामग्री साफ़ नहीं पढ़ी गई।'
            : 'Cannot judge, check the packet — sugar and ingredients were not clearly readable.',
        });
      } else if (highSugar) {
        findings.push({
          id: 'issue-weight',
          label,
          status: 'avoid',
          reason: hi
            ? `चीनी काफ़ी ज़्यादा है (${sugar} ग्रा./100 ${kind === 'drink' ? 'मि.ली.' : 'ग्रा.'})।`
            : `High sugar (${sugar} g/100 ${kind === 'drink' ? 'ml' : 'g'}).`,
        });
      } else if (modSugar || heavyHit) {
        findings.push({
          id: 'issue-weight',
          label,
          status: 'occasionally',
          reason: hi
            ? heavyHit
              ? `कैलोरी-घन / रिफाइंड तत्व मिला: “${heavyHit[0]}”${modSugar ? ` व चीनी ${sugar} ग्रा.` : ''}।`
              : `मध्यम चीनी (${sugar} ग्रा.) — छोटी मात्रा में कभी-कभार लें।`
            : heavyHit
              ? `Calorie-dense / refined ingredient spotted: “${heavyHit[0]}”${modSugar ? ` and sugar ${sugar} g` : ''}.`
              : `Moderate sugar (${sugar} g) — keep portions small and occasional.`,
        });
      } else if (sugar === null || kind === null) {
        findings.push({
          id: 'issue-weight',
          label,
          status: 'cannot-judge',
          reason: hi
            ? 'चीनी प्रति 100 ग्रा./मि.ली. साफ़ नहीं पढ़ी गई — पैकेट पर कैलोरी व चीनी जांचें।'
            : 'Sugar per 100 g/ml was unreadable — check calories and sugar on the packet.',
        });
      } else {
        findings.push({
          id: 'issue-weight',
          label,
          status: 'no-concern',
          reason: hi
            ? `कम चीनी (${sugar} ग्रा.) है और मुख्य भारी तेल/मैदा नहीं मिले — कैलोरी प्रति सर्विंग जांचें।`
            : `Low sugar (${sugar} g) and no refined/heavy-oil cues spotted — verify calories per serving.`,
        });
      }
    }
  }

  // Overall verdict (strict priority: avoid > cannot-judge > occasionally > no-concern)
  let overall: VerdictStatus = 'no-concern';
  if (findings.some((f) => f.status === 'avoid')) {
    overall = 'avoid';
  } else if (findings.some((f) => f.status === 'cannot-judge')) {
    overall = 'cannot-judge';
  } else if (findings.some((f) => f.status === 'occasionally')) {
    overall = 'occasionally';
  }

  const headline =
    overall === 'avoid'
      ? hi
        ? 'बचें'
        : 'Avoid'
      : overall === 'occasionally'
        ? hi
          ? 'कभी-कभार'
          : 'Occasionally'
        : overall === 'cannot-judge'
          ? hi
            ? 'अंदाज़ा नहीं लग सका, पैकेट जांचें'
            : 'Cannot judge, check the packet'
          : hi
            ? 'कोई चिंता नहीं मिली'
            : 'No concern found';

  const summary =
    overall === 'avoid'
      ? hi
        ? 'पढ़े गए लेबल की एक या अधिक चीज़ें आपकी सेव की गई हेल्थ प्रोफ़ाइल के अनुसार “बचें” नियम को सक्रिय करती हैं।'
        : 'One or more items from your readable label trigger an Avoid rule for your saved Health Profile.'
      : overall === 'occasionally'
        ? hi
          ? 'आपकी प्रोफ़ाइल के अनुसार चीनी या सोडियम मध्यम स्तर पर है — मात्रा कम और कभी-कभार रखें।'
          : 'Sugar or sodium is in the moderate range for your profile — keep portions small and occasional.'
        : overall === 'cannot-judge'
          ? hi
            ? 'आपकी प्रोफ़ाइल के लिए ज़रूरी कुछ पोषण अंक या टेक्स्ट फ़ोटो में साफ़ नहीं पढ़े जा सके।'
            : 'Some nutrition numbers or text needed for your profile were not clearly readable on the photo.'
          : hi
            ? 'पढ़े गए टेक्स्ट और आपकी सेटिंग्स के आधार पर कोई चेतावनी नहीं मिली — हमेशा असली पैकेट भी जांचें।'
            : 'Based on the readable text and your selected settings, no rule warning was triggered — always double-check the physical packet.';

  return {
    overall,
    headline,
    summary,
    findings,
  };
}
