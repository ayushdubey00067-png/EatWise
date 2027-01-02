import productsData from '../data/products.json';
import { NATURAL_FOODS } from '../data/naturalFoods';
import { PRODUCT_CATEGORY_HI, PRODUCTS_HI } from '../data/translations/productsHi';
import type { Product } from '../types/product';
import type { HealthConditionKey, IntakeTier, UnifiedIntakeItem } from '../types/naturalFood';

const allProducts = productsData as Product[];

export interface HealthConditionOption {
  key: HealthConditionKey;
  en: string;
  hi: string;
}

export const HEALTH_CONDITION_OPTIONS: HealthConditionOption[] = [
  { key: 'general', en: 'General Health', hi: 'सामान्य सेहत' },
  { key: 'diabetes', en: 'Diabetes', hi: 'डायबिटीज' },
  { key: 'highBp', en: 'High BP', hi: 'हाई बीपी' },
  { key: 'cholesterol', en: 'Cholesterol', hi: 'कोलेस्ट्रॉल' },
  { key: 'thyroid', en: 'Thyroid', hi: 'थायरॉइड' },
  { key: 'pcos', en: 'PCOS', hi: 'पीसीओएस' },
  { key: 'kidney', en: 'Kidney', hi: 'किडनी' },
  { key: 'acidity', en: 'Acidity', hi: 'एसिडिटी' },
  { key: 'uricAcid', en: 'Uric Acid', hi: 'यूरिक एसिड' },
  { key: 'anemia', en: 'Anemia', hi: 'एनीमिया' },
  { key: 'weightLoss', en: 'Weight Loss', hi: 'वज़न प्रबंधन' },
];

function classifyPackagedProduct(
  product: Product,
  condition: HealthConditionKey,
  isHindi: boolean
): { tier: IntakeTier; whyToTake: string; howOften: string; riskIfTaken: string; saferSwap: string } {
  const { sugar, sodium, saturatedFat, protein, calories } = product.nutrition;
  const hiProd = PRODUCTS_HI[product.id];
  const lowerName = product.name.toLowerCase();
  const isCaffeinated =
    lowerName.includes('sting') ||
    lowerName.includes('red bull') ||
    lowerName.includes('nescafé') ||
    lowerName.includes('nescafe') ||
    lowerName.includes('coca-cola') ||
    lowerName.includes('pepsi');
  const isCoffee = lowerName.includes('nescafé') || lowerName.includes('nescafe');
  const isCheese = lowerName.includes('cheese');
  const isChyawanprash = lowerName.includes('chyawanprash');
  const saferSwap = product.alternatives[0]?.name ?? (isHindi ? 'ताज़ा घर का बना विकल्प' : 'Fresh homemade swap');

  const t = (en: string, hi: string) => (isHindi ? hi : en);

  if (condition === 'diabetes') {
    if (isCoffee) {
      return {
        tier: 'someday',
        whyToTake: t('Zero sugar black coffee offers quick alertness & antioxidants.', 'बिना चीनी काली कॉफ़ी में शुगर शून्य है और एंटीऑक्सीडेंट्स मिलते हैं।'),
        howOften: t('1 cup/day max (no sugar)', 'दिन में ज़्यादा से ज़्यादा 1 कप (बिना चीनी)'),
        riskIfTaken: t('Adding milk sugar or drinking on empty stomach raises acidity/cortisol.', 'चीनी मिलाने से शुगर बढ़ती है और खाली पेट एसिडिटी।'),
        saferSwap,
      };
    }
    if (isCheese) {
      return {
        tier: 'someday',
        whyToTake: t('0g sugar & 5g protein per cube fits occasionally in low-carb meals.', 'शून्य शुगर व 5g प्रोटीन — कभी-कभी कम कार्ब खाने में ठीक।'),
        howOften: t('1–2× / week (1 cube)', 'हफ्ते में 1–2 बार (1 क्यूब)'),
        riskIfTaken: t('High sodium (300 mg) & saturated fat add heart risk in diabetes.', 'हाई सोडियम व सैचुरेटेड फैट दिल पर दबाव डालते हैं।'),
        saferSwap,
      };
    }
    if (sugar >= 12) {
      return {
        tier: 'never',
        whyToTake: t('No real nutritional reason when managing blood sugar.', 'शुगर प्रबंधन के दौरान कोई ज़रूरी पोषण नहीं देता।'),
        howOften: t('Avoid (0× / week)', 'बचें (हफ्ते में 0 बार)'),
        riskIfTaken: t(`${sugar}g fast sugar spikes blood glucose sharply and strains insulin control.`, `${sugar}g तेज़ शुगर ब्लड ग्लूकोज़ को अचानक बढ़ाती है।`),
        saferSwap,
      };
    }
    if (sugar >= 6 || product.nutrition.carbohydrates >= 30) {
      return {
        tier: 'someday',
        whyToTake: t(isChyawanprash ? 'Amla & herbs — only if doctor approves tiny dose.' : 'Quick refined carbs only occasionally with veggies/protein.', isChyawanprash ? 'आंवला व हर्ब्स — सिर्फ़ डॉक्टर से पूछकर थोड़ी मात्रा।' : 'कभी-कभी सब्ज़ी या प्रोटीन के साथ।'),
        howOften: t('Max 1× / week (half portion)', 'हफ्ते में अधिकतम 1 बार (आधी मात्रा)'),
        riskIfTaken: t('Rapid refined carbs/sugar can push post-meal glucose above target.', 'जल्दी पचने वाले कार्ब/शुगर से पोस्ट-मील शुगर बढ़ सकती है।'),
        saferSwap,
      };
    }
  }

  if (condition === 'highBp') {
    if (sodium >= 400 || isCaffeinated && sugar >= 15) {
      return {
        tier: 'never',
        whyToTake: t('Best skipped — offers high salt/stimulants with little nutrition.', 'अधिक नमक या कैफीन के कारण छोड़ना बेहतर।'),
        howOften: t('Avoid (0× / week)', 'बचें (हफ्ते में 0 बार)'),
        riskIfTaken: t(sodium >= 400 ? `${sodium} mg sodium pulls extra fluid into blood vessels, raising BP.` : 'High caffeine + sugar can trigger BP spikes & rapid heartbeat.', sodium >= 400 ? `${sodium} mg सोडियम ब्लड प्रेशर बढ़ाता है।` : 'तेज़ कैफीन व शुगर से BP व धड़कन बढ़ सकती है।'),
        saferSwap,
      };
    }
    if (sodium >= 200 || isCheese || isCoffee) {
      return {
        tier: 'someday',
        whyToTake: t(isCoffee ? 'Zero sodium black coffee in moderation.' : 'Modest protein/flavor when rest of meal is unsalted.', isCoffee ? 'शून्य सोडियम, सीमित मात्रा में।' : 'बाकी खाने में नमक कम रखकर ही लें।'),
        howOften: t('1–2× / week (watch daily salt)', 'हफ्ते में 1–2 बार'),
        riskIfTaken: t('Stacks sodium/caffeine quickly across meals and nudges BP upward.', 'अन्य नमक वाली चीज़ों के साथ मिलकर BP बढ़ा सकता है।'),
        saferSwap,
      };
    }
  }

  if (condition === 'cholesterol') {
    if (saturatedFat >= 4.5 || isCheese) {
      return {
        tier: 'never',
        whyToTake: t('Skip heavy saturated-fat packaged items for heart lipids.', 'दिल व कोलेस्ट्रॉल की सुरक्षा के लिए बचें।'),
        howOften: t('Avoid (0× / week)', 'बचें (हफ्ते में 0 बार)'),
        riskIfTaken: t(`${saturatedFat}g saturated fat pushes LDL ("bad") cholesterol higher.`, `${saturatedFat}g सैचुरेटेड फैट LDL कोलेस्ट्रॉल बढ़ा सकता है।`),
        saferSwap,
      };
    }
    if (sugar >= 15 || saturatedFat >= 2) {
      return {
        tier: 'someday',
        whyToTake: t('Occasional treat only alongside high-fiber oats, fruit & greens.', 'केवल कभी-कभी फाइबर युक्त खाने के साथ।'),
        howOften: t('1× / week max', 'हफ्ते में 1 बार अधिकतम'),
        riskIfTaken: t('Refined palm oil or excess free sugars elevate triglycerides & LDL.', 'पाम ऑयल व ज़्यादा शुगर ट्राइग्लिसराइड्स बढ़ा सकते हैं।'),
        saferSwap,
      };
    }
  }

  if (condition === 'kidney') {
    if (sodium >= 300 || isCheese || lowerName.includes('sting') || lowerName.includes('red bull') || lowerName.includes('cola') || lowerName.includes('pepsi')) {
      return {
        tier: 'never',
        whyToTake: t('Avoid high-sodium, phosphate & stimulant packaged products.', 'उच्च सोडियम व फॉस्फेट वाले पैक आइटम से बचें।'),
        howOften: t('Avoid (0× / week)', 'बचें (हफ्ते में 0 बार)'),
        riskIfTaken: t('Emulsifying phosphates, high sodium & dark cola acids strain kidney filtration.', 'सोडियम, फॉस्फेट व कोला एसिड किडनी पर भारी दबाव डालते हैं।'),
        saferSwap,
      };
    }
    return {
      tier: 'someday',
      whyToTake: t('Only small occasional portions if sodium & sugar fit doctor guidance.', 'डॉक्टर की सलाह अनुसार बहुत सीमित मात्रा।'),
      howOften: t('1× / week or less', 'हफ्ते में 1 बार या उससे कम'),
      riskIfTaken: t('Frequent processed foods raise salt & fluid retention load.', 'बार-बार पैक फूड लेने से नमक व पानी का भार बढ़ता है।'),
      saferSwap,
    };
  }

  if (condition === 'acidity') {
    if (isCaffeinated || lowerName.includes('cola') || lowerName.includes('pepsi') || lowerName.includes('masala') || lowerName.includes('curry') || lowerName.includes('kurkure')) {
      return {
        tier: 'never',
        whyToTake: t('Avoid strong acid, fizz, caffeine & spicy fried irritants.', 'गैस, कैफीन और तेज़ मिर्च-तेल से बचें।'),
        howOften: t('Avoid (0× / week)', 'बचें (हफ्ते में 0 बार)'),
        riskIfTaken: t('Relaxes stomach valve and triggers heartburn, sour burps & reflux.', 'सीने में जलन, खट्टी डकार और एसिड रिफ्लक्स बढ़ता है।'),
        saferSwap,
      };
    }
    return {
      tier: 'someday',
      whyToTake: t('Keep mild and never on an empty stomach.', 'खाली पेट न लें, हल्का रखें।'),
      howOften: t('1–2× / week max', 'हफ्ते में 1–2 बार'),
      riskIfTaken: t('Excess sugar or fried fat slows stomach emptying.', 'ज़्यादा तेल/चीनी पाचन धीमा करती है।'),
      saferSwap,
    };
  }

  if (condition === 'pcos' || condition === 'weightLoss') {
    if (sugar >= 16 || calories >= 250) {
      return {
        tier: 'never',
        whyToTake: t('Empty liquid sugar/fried calories stall weight & insulin goals.', 'बिना फाइबर शुगर/तली कैलोरी वज़न व इंसुलिन संतुलन बिगाड़ती हैं।'),
        howOften: t('Avoid (0× / week)', 'बचें (हफ्ते में 0 बार)'),
        riskIfTaken: t('Spikes hunger & insulin within an hour without keeping you full.', 'जल्दी भूख बढ़ती है और इंसुलिन स्पाइक होता है।'),
        saferSwap,
      };
    }
    if (isCoffee) {
      return {
        tier: 'everyday',
        whyToTake: t('Black coffee has 2 kcal, zero sugar & clean antioxidants.', 'ब्लैक कॉफ़ी में सिर्फ़ 2 kcal और शून्य शुगर है।'),
        howOften: t('1 cup/day (no sugar/cream)', 'रोज़ 1 कप (बिना चीनी/क्रीम)'),
        riskIfTaken: t('Skip late-evening cups that hurt sleep & cravings.', 'शाम के बाद न पिएँ — नींद खराब होती है।'),
        saferSwap,
      };
    }
    return {
      tier: 'someday',
      whyToTake: t('Enjoy mindfully within daily calories alongside protein & fiber.', 'प्रोटीन व फाइबर के साथ सीमित मात्रा।'),
      howOften: t('1–2× / week', 'हफ्ते में 1–2 बार'),
      riskIfTaken: t('Easy to overeat beyond single serving size.', 'एक बार में ज़्यादा कैलोरी चली जाती हैं।'),
      saferSwap,
    };
  }

  if (condition === 'thyroid' || condition === 'uricAcid' || condition === 'anemia') {
    if (condition === 'anemia' && (isCoffee || lowerName.includes('sting') || lowerName.includes('red bull'))) {
      return {
        tier: 'never',
        whyToTake: t('Keep coffee/energy drinks away from iron-rich meals.', 'आयरन वाले खाने के पास कॉफ़ी/एनर्जी ड्रिंक न लें।'),
        howOften: t('Avoid around meals (0× with food)', 'खाने के साथ बिल्कुल बचें'),
        riskIfTaken: t('Polyphenols/caffeine can sharply cut plant-iron absorption.', 'कैफीन आयरन अवशोषण को काफी कम कर देता है।'),
        saferSwap,
      };
    }
    if (condition === 'uricAcid' && sugar >= 20) {
      return {
        tier: 'never',
        whyToTake: t('High-fructose sugary drinks worsen uric acid buildup.', 'ज़्यादा मीठी ड्रिंक्स यूरिक एसिड बढ़ाती हैं।'),
        howOften: t('Avoid (0× / week)', 'बचें (हफ्ते में 0 बार)'),
        riskIfTaken: t('Heavy sugar load directly increases uric acid production.', 'अधिक शुगर यूरिक एसिड बढ़ने को तेज़ करती है।'),
        saferSwap,
      };
    }
    if (product.bodySafety.level === 'Limit Frequent Use') {
      return {
        tier: 'never',
        whyToTake: t('Offers little micronutrient value compared to whole foods.', 'पूरे फलों व घर के खाने की तुलना में बेहद कम पोषण।'),
        howOften: t('Avoid (0× / week)', 'बचें (हफ्ते में 0 बार)'),
        riskIfTaken: t(isHindi && hiProd ? hiProd.bodySafety.summary : product.bodySafety.summary, isHindi && hiProd ? hiProd.bodySafety.summary : product.bodySafety.summary),
        saferSwap,
      };
    }
  }

  // General default mapping based on existing EatWise product safety & nutrition
  if (isCoffee) {
    return {
      tier: 'everyday',
      whyToTake: t('100% pure coffee — 2 kcal & 0g sugar black with antioxidants.', '100% शुद्ध कॉफ़ी — बिना चीनी 2 kcal और एंटीऑक्सीडेंट्स।'),
      howOften: t('1–2 cups / day (black, before 4 PM)', 'रोज़ 1–2 कप (शाम 4 बजे से पहले)'),
      riskIfTaken: t('Excess cups or added sugar/cream add jitteriness & calories.', 'ज़्यादा कॉफ़ी या चीनी से नींद व एसिडिटी प्रभावित।'),
      saferSwap,
    };
  }
  if (product.bodySafety.level === 'Limit Frequent Use') {
    return {
      tier: 'never',
      whyToTake: t('Best treated as a rare exception — low fiber, heavy sugar/caffeine.', 'बहुत कम फाइबर व ज़्यादा शुगर/कैफीन — नियमित न लें।'),
      howOften: t('Avoid regular intake (0× / week)', 'नियमित सेवन से बचें (0 बार/हफ्ता)'),
      riskIfTaken: t(
        isHindi && hiProd
          ? hiProd.bodySafety.summary
          : `${sugar}g sugar & ${sodium}mg sodium per serving — frequent use drives energy crashes & metabolic strain.`,
        isHindi && hiProd
          ? hiProd.bodySafety.summary
          : `${sugar}g शुगर व ${sodium}mg सोडियम — बार-बार लेने से शुगर/ऊर्जा में उतार-चढ़ाव।`
      ),
      saferSwap,
    };
  }

  return {
    tier: 'someday',
    whyToTake: t(
      protein >= 4
        ? `Offers ${protein}g protein in a small bite — balance the rest of the meal.`
        : 'Enjoyable occasional treat when paired with fresh fruit, salad or protein.',
      protein >= 4
        ? `एक हिस्से में ${protein}g प्रोटीन — बाकी खाने में नमक संतुलित रखें।`
        : 'कभी-कभी फल, सलाद या प्रोटीन के साथ लें।'
    ),
    howOften: t(
      product.bodySafety.ratingOutOf10 >= 5 ? '1–2× / week' : 'Once every 1–2 weeks',
      product.bodySafety.ratingOutOf10 >= 5 ? 'हफ्ते में 1–2 बार' : '1–2 हफ्ते में 1 बार'
    ),
    riskIfTaken: t(
      `Watch ${sugar >= 10 ? `${sugar}g sugar` : sodium >= 250 ? `${sodium}mg sodium` : 'refined oil & low fiber'} if eaten daily.`,
      `रोज़ खाने पर ${sugar >= 10 ? `${sugar}g शुगर` : sodium >= 250 ? `${sodium}mg सोडियम` : 'रिफाइंड तेल व कम फाइबर'} बढ़ता है।`
    ),
    saferSwap,
  };
}

export function buildUnifiedIntakeItems(
  source: 'packaged' | 'natural' | 'combined',
  condition: HealthConditionKey,
  isHindi: boolean
): UnifiedIntakeItem[] {
  const items: UnifiedIntakeItem[] = [];

  if (source === 'natural' || source === 'combined') {
    for (const food of NATURAL_FOODS) {
      const condRule = condition !== 'general' ? food.conditionGuide[condition] : undefined;
      const tier = condRule?.tier ?? food.defaultTier;
      const otherNaturalSwap =
        NATURAL_FOODS.find((f) => f.id !== food.id && f.defaultTier === 'everyday')?.name ??
        'Apple';
      items.push({
        id: `nat-${food.id}`,
        source: 'natural',
        name: food.name,
        nameHi: food.nameHi,
        category: food.category,
        categoryHi: food.category === 'Vegetables' ? 'सब्ज़ियाँ' : 'फल',
        image: food.image,
        linkTo: `/natural/${food.id}`,
        tier,
        whyToTake: condRule
          ? isHindi
            ? condRule.reason.hi
            : condRule.reason.en
          : isHindi
            ? food.whyToTake.hi
            : food.whyToTake.en,
        howOften: condRule
          ? isHindi
            ? condRule.howOften.hi
            : condRule.howOften.en
          : isHindi
            ? food.defaultHowOften.hi
            : food.defaultHowOften.en,
        riskIfTaken: condRule
          ? isHindi
            ? condRule.riskIfTaken.hi
            : condRule.riskIfTaken.en
          : isHindi
            ? food.cautionIfOverdone.hi
            : food.cautionIfOverdone.en,
        saferSwap:
          tier === 'never'
            ? isHindi
              ? `बेहतर विकल्प: ${otherNaturalSwap}`
              : `Try instead: ${otherNaturalSwap}`
            : '',
        metaLine: `${food.quickNutrients.calories} kcal · ${food.quickNutrients.fiber}g fiber`,
      });
    }
  }

  if (source === 'packaged' || source === 'combined') {
    for (const p of allProducts) {
      const info = classifyPackagedProduct(p, condition, isHindi);
      items.push({
        id: `pkg-${p.id}`,
        source: 'packaged',
        name: p.name,
        nameHi: p.name,
        category: p.category,
        categoryHi: PRODUCT_CATEGORY_HI[p.category] ?? p.category,
        image: p.image,
        linkTo: `/product/${p.id}`,
        tier: info.tier,
        whyToTake: info.whyToTake,
        howOften: info.howOften,
        riskIfTaken: info.riskIfTaken,
        saferSwap: info.saferSwap,
        metaLine: `${p.nutrition.calories} kcal · ${p.nutrition.sugar}g sugar`,
      });
    }
  }

  return items;
}
