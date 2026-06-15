// Fixed elements
export const FIXED_BREAKFAST = 'Chickpeas (boiled) + 1 boiled egg'

export const OFFICE_MEAL = {
  Sunday: 'Rice, daal, salad + aloo-bhindi (okra) tarkari',
  Monday: 'Rice, daal, salad + saag, red beans (rajma), aloo tarkari',
  Tuesday: 'Rice, daal, salad + aloo-gobi tarkari',
  Wednesday: 'Rice, daal, salad + aloo-lauka tarkari',
  Thursday: 'Rice, daal, salad + fried aloo',
  Friday: 'Rice, daal, salad + chicken gravy'
}

export const SATURDAY_HOME_MEAL = {
  1: 'Rice, daal, salad + bodi tarkari',
  2: 'Rice, daal, salad + cauliflower-potato tarkari',
  3: 'Rice, daal, salad + mustard greens (rayo ko saag)',
  4: 'Rice, daal, salad + aloo-bhindi (okra) tarkari'
}

const PRE_BOXING = [
  'Banana',
  'Sattu drink (roasted gram flour + water + lemon + salt)',
  'Roasted chana (small handful)',
  'Banana + 2-3 soaked almonds',
  'Sattu drink'
]

const POST_BOXING = [
  'Buttermilk (mohi) + roasted chana',
  '2 boiled eggs',
  'Curd + papaya',
  'Buttermilk + roasted chana',
  'Curd + apple'
]

const DINNER = {
  1: {
    Sunday:    'Rice, moong daal, bodi tarkari',
    Monday:    'Rice, masoor daal, bhindi-aloo tarkari',
    Tuesday:   'Rice, kalo daal (small portion), simi-aloo tarkari + chicken (small portion)',
    Wednesday: 'Rice, moong daal, mustard greens (rayo ko saag)',
    Thursday:  'Rice, masoor daal, lauka tarkari + grilled fish (small portion)',
    Friday:    'Rice, moong daal, aloo-palak + side salad',
    Saturday:  'Light dinner: 1-2 roti or 1/2 cup rice, moong daal, saag + cucumber-tomato salad'
  },
  2: {
    Sunday:    'Rice, masoor daal, cauliflower-potato tarkari',
    Monday:    'Rice, moong daal, simi-aloo tarkari + grilled fish (small portion)',
    Tuesday:   'Rice, masoor daal, bhindi-aloo tarkari',
    Wednesday: 'Rice, kalo daal (small portion), iskus tarkari',
    Thursday:  'Rice, moong daal, aloo-palak + chicken (small portion)',
    Friday:    'Rice, masoor daal, bodi tarkari + side salad',
    Saturday:  'Light dinner: 1-2 roti or 1/2 cup rice, masoor daal, saag + cucumber-tomato salad'
  },
  3: {
    Sunday:    'Rice, moong daal, iskus tarkari',
    Monday:    'Rice, masoor daal, mustard greens (rayo ko saag) + chicken (small portion)',
    Tuesday:   'Rice, moong daal, bhindi-aloo tarkari',
    Wednesday: 'Rice, masoor daal, simi-aloo tarkari',
    Thursday:  'Rice, kalo daal (small portion), bodi tarkari + grilled fish (small portion)',
    Friday:    'Rice, moong daal, cauliflower-potato tarkari + side salad',
    Saturday:  'Light dinner: 1-2 roti or 1/2 cup rice, masoor daal, cauliflower (light) + cucumber-tomato salad'
  },
  4: {
    Sunday:    'Rice, masoor daal, aloo-palak',
    Monday:    'Rice, moong daal, bhindi-aloo tarkari + grilled fish (small portion)',
    Tuesday:   'Rice, masoor daal, iskus tarkari',
    Wednesday: 'Rice, moong daal, simi-aloo tarkari + chicken (small portion)',
    Thursday:  'Rice, kalo daal (small portion), cauliflower-potato tarkari',
    Friday:    'Rice, masoor daal, bodi tarkari + side salad',
    Saturday:  'Light dinner: 1-2 roti or 1/2 cup rice, moong daal, lauka (light) + cucumber-tomato salad'
  }
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Build full 4-week structure
export function getDietPlan() {
  const weeks = []
  for (let week = 1; week <= 4; week++) {
    const days = DAYS.map((day, idx) => {
      const isSaturday = day === 'Saturday'
      return {
        day,
        isSaturday,
        slots: isSaturday
          ? [
              { key: 'mainMeal', label: '10-11 AM (Home, main meal)', value: SATURDAY_HOME_MEAL[week] },
              { key: 'snack', label: 'Through day (if hungry)', value: 'Light: cucumber, fruit (apple/guava/pomegranate), lemon water' },
              { key: 'training', label: '5-6:30 PM', value: 'Rest day - no training' },
              { key: 'recovery', label: 'Post-training', value: '-' },
              { key: 'dinner', label: '8-9 PM (Dinner)', value: DINNER[week][day] }
            ]
          : [
              { key: 'breakfast', label: '7:30-8:00 AM', value: FIXED_BREAKFAST },
              { key: 'office', label: '9:40 AM (Office)', value: OFFICE_MEAL[day] },
              { key: 'preBoxing', label: '3:30 PM (Pre-boxing)', value: PRE_BOXING[(idx + week - 1) % PRE_BOXING.length] },
              { key: 'training', label: '5-6:30 PM', value: 'Boxing' },
              { key: 'recovery', label: '6:30 PM (Recovery)', value: POST_BOXING[(idx + week - 1) % POST_BOXING.length] },
              { key: 'dinner', label: '8-9 PM (Dinner)', value: DINNER[week][day] }
            ]
      }
    })
    weeks.push({ week, days })
  }
  return weeks
}

// General notes/tips shown on the diet page
export const DIET_NOTES = [
  'Breakfast (chickpeas + 1 boiled egg) is fixed Mon-Fri - no variation.',
  'Office meal (9:40 AM, Mon-Fri) is fixed: daal-bhaat-salad daily, only tarkari varies.',
  'Saturday: first meal is home daal-bhaat-tarkari at ~10-11 AM (varies by week). No boxing on Saturday.',
  'Kalo daal appears max once per week due to higher purine content.',
  'Chicken/fish appear 1-2x/week in dinner, rotating across weeks.',
  'No farsi anywhere in the plan.',
  'Daily hydration target: 3-3.5 L water; lemon water supports uric acid management.',
  'Limit fried snacks, sugary drinks, alcohol, and red/organ meats.',
  'Daily moderate chickpeas is generally fine for uric acid - recheck levels after a few weeks; reduce if joint pain/swelling occurs.'
]
