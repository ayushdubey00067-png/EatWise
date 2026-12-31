import type { CuisineRegion, IngredientGroupKey, SuggesterDietMode } from '../../types/dishSuggester';

export const MODE_OPTIONS_HI: Record<SuggesterDietMode, { label: string; short: string }> = {
  both: { label: 'वेज और नॉन-वेज', short: 'दोनों' },
  veg: { label: 'शाकाहारी (वेज)', short: 'वेज' },
  'non-veg': { label: 'मांसाहारी (नॉन-वेज)', short: 'नॉन-वेज' },
  drink: { label: 'ड्रिंक्स और स्मूदी', short: 'ड्रिंक्स' },
  'by-name': { label: 'नाम से खोजें', short: 'नाम से' },
};

export const REGION_LABEL_HI: Record<CuisineRegion, string> = {
  any: 'कोई भी क्षेत्र',
  'north-indian': 'उत्तर भारतीय',
  'south-indian': 'दक्षिण भारतीय',
  coastal: 'कोस्टल / तटीय',
  'west-indian': 'पश्चिम / गुजराती',
  'east-indian': 'पूर्व / बंगाली',
  asian: 'एशियन',
  mediterranean: 'मेडिटेरेनियन',
  continental: 'हेल्दी कैफ़े',
};

export const GROUP_LABEL_HI: Record<IngredientGroupKey, { label: string; shortLabel: string }> = {
  vegetables: { label: 'सब्ज़ियाँ और हरी पत्तियाँ', shortLabel: 'सब्ज़ियाँ' },
  'veg-proteins': { label: 'वेज प्रोटीन और डेयरी', shortLabel: 'वेज प्रोटीन' },
  'non-veg-proteins': { label: 'नॉन-वेज प्रोटीन', shortLabel: 'नॉन-वेज' },
  'drinks-fruits': { label: 'फल और ड्रिंक सामग्री', shortLabel: 'फल व ड्रिंक्स' },
  'grains-pantry': { label: 'अनाज और रसोई मसाले', shortLabel: 'अनाज व मसाले' },
};

export const PRESET_LABEL_HI: Record<string, string> = {
  'High-Protein Veg Bowl': 'हाई-प्रोटीन वेज बाउल',
  'Lean Non-Veg Dinner': 'हल्का नॉन-वेज डिनर',
  'Fresh Energy Drink': 'ताज़ा एनर्जी ड्रिंक',
  'Quick Egg & Oats Combo': 'झटपट अंडा व ओट्स',
};

export const DISH_TYPE_HI: Record<string, string> = {
  Meal: 'भोजन',
  Snack: 'नाश्ता',
  Drink: 'ड्रिंक',
  Dessert: 'मिठाई',
};

export const DIFFICULTY_HI: Record<string, string> = {
  Easy: 'आसान',
  Moderate: 'मध्यम',
};

export const LOADING_MESSAGES_HI: string[] = [
  'स्वाद और सेहतमंद विकल्प मिलाए जा रहे हैं...',
  'आपकी रेसिपी के लिए सही मात्रा तय की जा रही है...',
  'पोषण और शरीर को मिलने वाले फायदे गिने जा रहे हैं...',
  'आपके लिए बिल्कुल नई डिश तैयार हो रही है...',
];

export const INGREDIENT_HI: Record<string, string> = {
  // Vegetables & Greens
  Spinach: 'पालक',
  Tomato: 'टमाटर',
  Onion: 'प्याज',
  Broccoli: 'ब्रोकोली',
  'Bell Pepper': 'शिमला मिर्च',
  Carrot: 'गाजर',
  Beetroot: 'चुकंदर',
  Cucumber: 'खीरा',
  Mushroom: 'मशरूम',
  Potato: 'आलू',
  'Sweet Potato': 'शकरकंद',
  Cauliflower: 'फूलगोभी',
  'Green Peas': 'हरी मटर',
  Zucchini: 'ज़ुकीनी',
  Corn: 'मकई (स्वीट कॉर्न)',
  Cabbage: 'पत्तागोभी',
  Avocado: 'एवोकाडो',
  'Bottle Gourd': 'लौकी',
  Ginger: 'अदरक',
  Garlic: 'लहसुन',
  'Green Chilli': 'हरी मिर्च',
  Coriander: 'हरा धनिया',

  // Veg Proteins & Dairy
  Paneer: 'पनीर',
  Tofu: 'टोफू',
  'Moong Dal': 'मूंग दाल',
  'Masoor Dal': 'मसूर दाल',
  'Chickpeas (Chana)': 'छोले / काबुली चना',
  Rajma: 'राजमा',
  'Soya Chunks': 'सोया चंक्स',
  Sprouts: 'अंकुरित दाल (स्प्राउट्स)',
  'Greek Yogurt': 'ग्रीक योगर्ट',
  'Curd (Dahi)': 'दही',
  Milk: 'दूध',
  Peanuts: 'मूंगफली',
  Almonds: 'बादाम',
  Walnuts: 'अखरोट',
  Cashews: 'काजू',
  'Chia Seeds': 'चिया सीड्स',
  'Pumpkin Seeds': 'कद्दू के बीज',
  'Flax Seeds': 'अलसी के बीज',
  'Roasted Makhana': 'भुना मखाना',
  Besan: 'बेसन',

  // Non-Veg Proteins
  'Chicken Breast': 'चिकन ब्रेस्ट',
  'Chicken Thigh': 'चिकन थाई',
  'Whole Eggs': 'साबुत अंडे',
  'Egg Whites': 'अंडे का सफेद भाग',
  'White Fish Fillet': 'व्हाइट फ़िश फिले',
  Salmon: 'सैल्मन मछली',
  Prawns: 'झींगा (प्रॉन्स)',
  Tuna: 'ट्यूना मछली',
  'Lean Mutton': 'कम चर्बी वाला मटन',
  Turkey: 'टर्की',
  Sardines: 'सार्डिन मछली',
  'Chicken Mince': 'चिकन कीमा',

  // Fruits & Drink Ingredients
  Banana: 'केला',
  Mango: 'आम',
  Apple: 'सेब',
  Orange: 'संतरा',
  Pomegranate: 'अनार',
  Strawberry: 'स्ट्रॉबेरी',
  Blueberry: 'ब्लूबेरी',
  Watermelon: 'तरबूज',
  Pineapple: 'अनानास',
  'Lemon / Lime': 'नींबू',
  'Mint Leaves': 'पुदीना पत्ती',
  'Coconut Water': 'नारियल पानी',
  'Almond Milk': 'बादाम दूध',
  'Oat Milk': 'ओट मिल्क',
  'Coconut Milk': 'नारियल दूध',
  'Buttermilk (Chaas)': 'छाछ',
  'Green Tea': 'ग्रीन टी',
  'Coffee / Espresso': 'कॉफ़ी / एस्प्रेसो',
  Matcha: 'माचा टी',
  'Hibiscus Tea': 'गुड़हल चाय',
  Dates: 'खजूर',
  Honey: 'शहद',
  Jaggery: 'गुड़',
  'Cocoa Powder': 'कोको पाउडर',
  'Sabja (Basil Seeds)': 'सब्ज़ा के बीज',
  'Rose Water': 'गुलाब जल',
  Turmeric: 'हल्दी',
  Cardamom: 'इलायची',
  Cinnamon: 'दालचीनी',
  'Fennel (Saunf)': 'सौंफ',

  // Grains & Pantry Staples
  Oats: 'ओट्स',
  Quinoa: 'क्विनोआ',
  'Brown Rice': 'ब्राउन राइस',
  'Basmati Rice': 'बासमती चावल',
  Poha: 'पोहा',
  Dalia: 'दलिया',
  'Ragi Flour': 'रागी आटा',
  'Whole Wheat Atta': 'गेहूँ का आटा',
  'Multigrain Bread': 'मल्टीग्रेन ब्रेड',
  'Puffed Rice (Murmura)': 'मुरमुरा',
  'Millet (Bajra)': 'बाजरा',
  Sattu: 'सत्तू',
  'Dark Chocolate': 'डार्क चॉकलेट',
  'Peanut Butter': 'पीनट बटर',
  'Olive Oil': 'ऑलिव ऑयल',
  'Desi Ghee': 'देसी घी',
  'Cumin (Jeera)': 'जीरा',
  'Black Pepper': 'काली मिर्च',
  'Chaat Masala': 'चाट मसाला',
  'Garam Masala': 'गरम मसाला',
  'Sesame Seeds': 'तिल',
  Tamarind: 'इमली',
  'Soy Sauce': 'सोया सॉस',
  'Mustard Seeds': 'राई / सरसों के दाने',
};

export function getIngredientDisplayName(item: string, isHindi: boolean): string {
  if (!isHindi) return item;
  return INGREDIENT_HI[item] || item;
}
