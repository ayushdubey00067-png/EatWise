import type {
  AllergyKey,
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
  allergies: [],
  diet: 'none',
};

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
    const diet =
      parsed.diet === 'veg' || parsed.diet === 'non-veg' ? parsed.diet : 'none';
    return {
      diabetes: Boolean(parsed.diabetes),
      highBp: Boolean(parsed.highBp),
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
    profile.allergies.length > 0 ||
    profile.diet !== 'none'
  );
}

export function countActiveProfileItems(profile: HealthProfile): number {
  return (
    (profile.diabetes ? 1 : 0) +
    (profile.highBp ? 1 : 0) +
    profile.allergies.length +
    (profile.diet !== 'none' ? 1 : 0)
  );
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
