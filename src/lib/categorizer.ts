/**
 * AI Auto-Categorization Engine
 * Hybrid approach: Keyword matching + Historical pattern learning from real DB data
 */
import { db } from '@/db';
import { expenses } from '@/db/schema';
import { isNotNull } from 'drizzle-orm';

// Comprehensive keyword dictionary mapping to categories
const KEYWORD_DICTIONARY: Record<string, string[]> = {
  Food: [
    'restaurant', 'cafe', 'coffee', 'starbucks', 'mcdonalds', 'burger king', 'wendys',
    'pizza', 'lunch', 'dinner', 'breakfast', 'brunch', 'grocery', 'supermarket', 'food',
    'uber eats', 'doordash', 'grubhub', 'delivery', 'takeout', 'takeaway', 'meal',
    'chipotle', 'taco bell', 'subway', 'panera', 'chick-fil-a', 'kfc', 'popeyes',
    'whole foods', 'trader joes', 'kroger', 'safeway', 'publix', 'aldi', 'costco food',
    'bakery', 'deli', 'sushi', 'chinese food', 'thai', 'indian food', 'mexican food',
    'ice cream', 'donut', 'bagel', 'sandwich', 'catering', 'dining', 'eatery', 'bistro',
    'dunkin', 'peets coffee', 'blue bottle', 'juice bar', 'smoothie', 'bubble tea',
    'burger', 'fries', 'chicken wings', 'bbq', 'barbecue', 'buffet',
    'food truck', 'street food', 'snack', 'vending machine', 'convenience store',
  ],
  Transport: [
    'uber', 'lyft', 'gas', 'fuel', 'parking', 'metro', 'subway', 'bus', 'taxi', 'cab',
    'airport', 'flight', 'airline', 'train', 'amtrak', 'greyhound', 'toll', 'highway',
    'car wash', 'oil change', 'tire', 'mechanic', 'auto repair', 'car maintenance',
    'delta', 'american airlines', 'united', 'southwest', 'jetblue', 'spirit', 'frontier',
    'airbnb', 'hotel', 'motel', 'hostel', 'lodging', 'accommodation', 'travel',
    'rental car', 'enterprise', 'hertz', 'avis', 'budget rental', 'national car',
    'bike share', 'scooter', 'lime', 'bird', 'spin', 'transit', 'fare',
    'toll road', 'bridge toll', 'parking garage', 'parking meter', 'valet', 'uber ride',
    'lyft ride', 'rideshare', 'public transit', 'monthly pass', 'transit card',
  ],
  Utilities: [
    'electric', 'electricity', 'water', 'gas bill', 'internet', 'wifi', 'phone bill',
    'rent', 'mortgage', 'insurance', 'utility', 'utilities', 'power bill', 'energy',
    'comcast', 'xfinity', 'verizon', 'at&t', 't-mobile', 'sprint', 'mobile plan',
    'pg&e', 'con edison', 'duke energy', 'dominion', 'southern company', 'nextera',
    'water bill', 'sewer', 'trash', 'garbage', 'waste', 'recycling', 'landscaping',
    'lawn care', 'pest control', 'home maintenance', 'repair', 'plumber', 'electrician',
    'hvac', 'heating', 'cooling', 'air conditioning', 'furnace', 'boiler', 'radiator',
    'property tax', 'hoa', 'homeowners association', 'condo fee', 'strata fee',
    'cable tv', 'satellite', 'dish network', 'directv', 'streaming service',
    'cloud storage', 'google drive', 'dropbox', 'icloud', 'onedrive', 'backup service',
  ],
  Entertainment: [
    'netflix', 'spotify', 'hulu', 'disney+', 'hbo max', 'amazon prime', 'youtube premium',
    'movie', 'cinema', 'theater', 'concert', 'game', 'steam', 'playstation', 'xbox',
    'nintendo', 'epic games', 'twitch', 'youtube', 'tiktok', 'social media',
    'apple tv', 'roku', 'fire stick', 'chromecast', 'smart tv', 'cable', 'satellite tv',
    'book', 'kindle', 'audible', 'ebook', 'magazine', 'newspaper', 'subscription',
    'museum', 'zoo', 'aquarium', 'amusement park', 'theme park', 'six flags', 'disney',
    'bowling', 'mini golf', 'arcade', 'escape room', 'karaoke', 'comedy club',
    'sports event', 'football game', 'basketball game', 'baseball game', 'hockey game',
    'gym membership', 'fitness class', 'yoga', 'pilates', 'crossfit', 'personal trainer',
    'spotify premium', 'apple music', 'pandora', 'soundcloud', 'tidal', 'music streaming',
    'twitch donation', 'patreon', 'substack', 'medium membership',
  ],
  Health: [
    'doctor', 'pharmacy', 'medicine', 'hospital', 'dentist', 'gym', 'fitness', 'health',
    'medical', 'clinic', 'urgent care', 'emergency room', 'er visit', 'specialist',
    'prescription', 'medication', 'drugs', 'cvs', 'walgreens', 'rite aid', 'pharmacy rx',
    'therapy', 'counseling', 'psychologist', 'psychiatrist', 'mental health', 'wellness',
    'optometrist', 'eye doctor', 'glasses', 'contacts', 'lasik', 'dental', 'orthodontist',
    'braces', 'invisalign', 'root canal', 'filling', 'crown', 'dental cleaning',
    'physical therapy', 'chiropractor', 'massage', 'acupuncture', 'alternative medicine',
    'vitamins', 'supplements', 'protein powder', 'health food', 'organic',
    'lab test', 'blood work', 'x-ray', 'mri', 'ct scan', 'ultrasound', 'medical test',
    'health insurance', 'copay', 'deductible', 'medical bill', 'health plan', 'kaiser',
    'blue cross', 'aetna', 'cigna', 'united healthcare', 'humana', 'anthem',
  ],
  Shopping: [
    'amazon', 'walmart', 'target', 'clothing', 'shoes', 'electronics', 'apple store',
    'best buy', 'home depot', 'lowes', 'ikea', 'wayfair', 'overstock', 'newegg',
    'nordstrom', 'macys', 'kohls', 'jcpenney', 'sears', 'burlington', 'tj maxx',
    'marshalls', 'ross', 'old navy', 'gap', 'h&m', 'zara', 'uniqlo', 'forever 21',
    'nike', 'adidas', 'under armour', 'puma', 'reebok', 'new balance', 'converse', 'vans',
    'costco', 'sams club', 'bjs', 'wholesale', 'bulk', 'warehouse', 'ebay', 'etsy',
    'furniture', 'sofa', 'couch', 'bed', 'mattress', 'table', 'chair', 'desk', 'lamp',
    'appliance', 'refrigerator', 'washer', 'dryer', 'dishwasher', 'microwave', 'oven',
    'computer', 'laptop', 'desktop', 'monitor', 'keyboard', 'mouse', 'printer', 'tablet',
    'smartphone', 'iphone', 'android', 'samsung', 'google pixel', 'phone case', 'charger',
    'headphones', 'earbuds', 'airpods', 'speaker', 'camera', 'lens', 'photography',
    'jewelry', 'watch', 'ring', 'necklace', 'bracelet', 'earrings', 'accessories',
    'makeup', 'cosmetics', 'beauty', 'skincare', 'haircare', 'shampoo', 'soap', 'toiletries',
    'pet supplies', 'pet food', 'dog food', 'cat food', 'petco', 'petsmart', 'chewy',
    'office supplies', 'staples', 'office depot', 'paper', 'pens', 'notebook', 'printer ink',
    'gift', 'present', 'birthday', 'christmas', 'holiday', 'valentines', 'mothers day',
    'toys', 'games', 'puzzle', 'board game', 'lego', 'barbie', 'action figure', 'doll',
  ],
};

const CATEGORY_WEIGHTS: Record<string, number> = {
  Food: 1.0, Transport: 1.0, Utilities: 1.0,
  Entertainment: 1.0, Health: 1.0, Shopping: 1.0, Other: 0.5,
};

function keywordMatch(note: string): Record<string, number> {
  const noteLower = note.toLowerCase();
  const scores: Record<string, number> = {};

  for (const [category, keywords] of Object.entries(KEYWORD_DICTIONARY)) {
    let matchCount = 0;
    for (const keyword of keywords) {
      if (noteLower.includes(keyword)) {
        matchCount += keyword.split(' ').length;
      }
    }
    if (matchCount > 0) scores[category] = matchCount;
  }
  return scores;
}

async function historicalAnalysis(note: string): Promise<Record<string, number>> {
  const noteLower = note.toLowerCase();
  const words = new Set(noteLower.split(' ').filter(w => w.length > 2));
  if (words.size === 0) return {};

  const allExpenses = await db
    .select({ note: expenses.note, category: expenses.category })
    .from(expenses)
    .where(isNotNull(expenses.note));

  if (allExpenses.length === 0) return {};

  const wordCategoryMap: Record<string, Record<string, number>> = {};
  for (const exp of allExpenses) {
    if (!exp.note) continue;
    const expWords = new Set(exp.note.toLowerCase().split(' ').filter(w => w.length > 2));
    for (const word of expWords) {
      if (!wordCategoryMap[word]) wordCategoryMap[word] = {};
      wordCategoryMap[word][exp.category] = (wordCategoryMap[word][exp.category] || 0) + 1;
    }
  }

  const categoryScores: Record<string, number> = {};
  for (const word of words) {
    if (wordCategoryMap[word]) {
      const wordCats = wordCategoryMap[word];
      const totalForWord = Object.values(wordCats).reduce((a, b) => a + b, 0);
      for (const [cat, count] of Object.entries(wordCats)) {
        const prob = count / totalForWord;
        categoryScores[cat] = (categoryScores[cat] || 0) + prob;
      }
    }
  }

  if (Object.keys(categoryScores).length === 0) return {};
  const maxScore = Math.max(...Object.values(categoryScores));
  if (maxScore === 0) return {};

  const normalized: Record<string, number> = {};
  for (const [cat, score] of Object.entries(categoryScores)) {
    normalized[cat] = score / maxScore;
  }
  return normalized;
}

export async function predictCategory(
  note: string
): Promise<{ category: string | null; confidence: number }> {
  if (!note || note.trim().length < 3) return { category: null, confidence: 0 };

  const kwScores = keywordMatch(note);
  const histScores = await historicalAnalysis(note);

  const combined: Record<string, number> = {};

  for (const [cat, score] of Object.entries(kwScores)) {
    const w = CATEGORY_WEIGHTS[cat] ?? 1.0;
    combined[cat] = score * 0.6 * w;
  }
  for (const [cat, score] of Object.entries(histScores)) {
    const w = CATEGORY_WEIGHTS[cat] ?? 1.0;
    combined[cat] = (combined[cat] || 0) + score * 0.4 * w;
  }

  if (Object.keys(combined).length === 0) return { category: null, confidence: 0 };

  const best = Object.entries(combined).reduce((a, b) => (b[1] > a[1] ? b : a));
  const confidence = Math.min(best[1] / 2.0, 1.0);

  if (confidence < 0.3) return { category: null, confidence: Math.round(confidence * 100) / 100 };

  return { category: best[0], confidence: Math.round(confidence * 100) / 100 };
}

export async function getSuggestion(
  note: string
): Promise<{ predicted_category: string | null; confidence: number }> {
  const result = await predictCategory(note);
  return { predicted_category: result.category, confidence: result.confidence };
}
