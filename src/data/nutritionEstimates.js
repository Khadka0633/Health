export const NUTRITION_DB = [
  // --- Existing ---
  { keywords: ['chickpeas'], calories: 150, protein: 9 },
  { keywords: ['boiled egg', '1 boiled egg', 'egg (boiled)'], calories: 77, protein: 6 },
  { keywords: ['2 boiled eggs'], calories: 154, protein: 12 },
  { keywords: ['rice'], calories: 200, protein: 4 },
  { keywords: ['moong daal'], calories: 120, protein: 8 },
  { keywords: ['masoor daal'], calories: 140, protein: 9 },
  { keywords: ['kalo daal'], calories: 110, protein: 7 },
  { keywords: ['salad'], calories: 25, protein: 1 },
  { keywords: ['bodi'], calories: 60, protein: 3 },
  { keywords: ['gobi', 'cauliflower'], calories: 60, protein: 1 },
  { keywords: ['bhindi'], calories: 50, protein: 1 },
  { keywords: ['lauka'], calories: 45, protein: 1 },
  { keywords: ['simi'], calories: 60, protein: 3 },
  { keywords: ['palak'], calories: 50, protein: 3 },
  { keywords: ['rajma', 'red beans'], calories: 130, protein: 7 },
  { keywords: ['fried aloo'], calories: 150, protein: 2 },
  { keywords: ['aloo'], calories: 80, protein: 2 },
  { keywords: ['mustard greens', 'rayo ko saag', 'saag'], calories: 50, protein: 3 },
  { keywords: ['chicken gravy', 'chicken (small portion)'], calories: 180, protein: 20 },
  { keywords: ['grilled fish', 'fish (small portion)'], calories: 150, protein: 22 },
  { keywords: ['banana'], calories: 105, protein: 1 },
  { keywords: ['sattu drink'], calories: 110, protein: 6 },
  { keywords: ['roasted chana'], calories: 90, protein: 5 },
  { keywords: ['soaked almonds'], calories: 35, protein: 1 },
  { keywords: ['buttermilk', 'mohi'], calories: 40, protein: 2 },
  { keywords: ['curd'], calories: 60, protein: 3 },
  { keywords: ['papaya'], calories: 55, protein: 1 },
  { keywords: ['apple'], calories: 80, protein: 0 },
  { keywords: ['cucumber'], calories: 15, protein: 1 },
  { keywords: ['guava'], calories: 70, protein: 1 },
  { keywords: ['pomegranate'], calories: 80, protein: 1 },
  { keywords: ['lemon water'], calories: 5, protein: 0 },
  { keywords: ['roti'], calories: 110, protein: 3 },
  { keywords: ['iskus', 'chayote'], calories: 50, protein: 1 },
  { keywords: ['capsicum', 'bell pepper'], calories: 30, protein: 1 },
  { keywords: ['cauliflower-potato'], calories: 0, protein: 0 },

  // --- Pasta ---
  { keywords: ['pasta'], calories: 350, protein: 12 },
  { keywords: ['chicken pasta'], calories: 420, protein: 28 },
  { keywords: ['buff pasta', 'buffalo pasta'], calories: 430, protein: 26 },
  { keywords: ['pork pasta'], calories: 450, protein: 25 },

  // --- Noodles / Chowmein ---
  { keywords: ['noodles'], calories: 300, protein: 8 },
  { keywords: ['chowmein', 'chawmein'], calories: 350, protein: 10 },
  { keywords: ['chicken chowmein', 'chicken chawmein'], calories: 420, protein: 22 },
  { keywords: ['buff chowmein', 'buffalo chowmein', 'buff chawmein', 'buffalo chawmein'], calories: 430, protein: 20 },
  { keywords: ['pork chowmein', 'pork chawmein'], calories: 450, protein: 20 },
  { keywords: ['keema noodles', 'keema chowmein'], calories: 460, protein: 24 },

  // --- Momo ---
  { keywords: ['momo'], calories: 300, protein: 14 },
  { keywords: ['chicken momo'], calories: 300, protein: 18 },
  { keywords: ['buff momo', 'buffalo momo'], calories: 320, protein: 16 },
  { keywords: ['pork momo'], calories: 340, protein: 16 },
  { keywords: ['veg momo'], calories: 240, protein: 8 },
  { keywords: ['fried momo', 'kothey momo'], calories: 380, protein: 16 },

  // --- Meat ---
  { keywords: ['buffalo meat', 'buff meat', 'buff', 'buffalo'], calories: 200, protein: 26 },
  { keywords: ['pork meat', 'pork'], calories: 250, protein: 22 },
  { keywords: ['keema', 'minced meat'], calories: 220, protein: 20 },
  { keywords: ['chicken'], calories: 165, protein: 20 },

  // --- Burger ---
  { keywords: ['burger'], calories: 450, protein: 20 },
  { keywords: ['chicken burger'], calories: 420, protein: 25 },
  { keywords: ['buff burger', 'buffalo burger'], calories: 480, protein: 24 },
  { keywords: ['pork burger'], calories: 500, protein: 23 },

  // --- Pizza ---
  { keywords: ['pizza'], calories: 570, protein: 22 },
  { keywords: ['chicken pizza'], calories: 560, protein: 28 },
  { keywords: ['buff pizza', 'buffalo pizza'], calories: 580, protein: 26 },
  { keywords: ['pork pizza'], calories: 600, protein: 25 },

  // --- Soya ---
  { keywords: ['soya chunks', 'soya', 'soy chunks'], calories: 170, protein: 26 },
  { keywords: ['soya curry'], calories: 200, protein: 22 },
]

export function estimateMeal(text) {
  if (!text || text === '-') return { calories: 0, protein: 0 }
  const lower = text.toLowerCase()
  let calories = 0
  let protein = 0
  const matched = new Set()

  for (const item of NUTRITION_DB) {
    for (const kw of item.keywords) {
      if (lower.includes(kw) && !matched.has(kw)) {
        calories += item.calories
        protein += item.protein
        matched.add(kw)
        break
      }
    }
  }
  return { calories, protein }
}