/** Built-in workout and diet plan generators. No external AI service is needed. */

const GOALS: Record<string, string> = {
  fat_loss: "Fat Loss",
  muscle_gain: "Muscle Gain",
  strength: "Strength",
  general_fitness: "General Fitness",
  endurance: "Endurance",
};

export function goalLabel(goal: string): string {
  return GOALS[goal] || "General Fitness";
}

export function normalizeGoal(goal: string): string {
  return GOALS[goal] ? goal : "general_fitness";
}

const WORKOUTS: Record<string, { title: string; days: string[] }> = {
  fat_loss: {
    title: "4-Day Fat Loss & Conditioning",
    days: [
      "DAY 1 — FULL BODY CIRCUIT\n• Goblet squat — 3 x 12\n• Push-ups — 3 x 12\n• Dumbbell row — 3 x 12\n• Mountain climbers — 3 x 30 sec\nRest 60 sec between rounds. Do 3 rounds.",
      "DAY 2 — CARDIO & CORE\n• Treadmill or cycle — 25 min steady pace\n• Plank — 3 x 40 sec\n• Bicycle crunch — 3 x 20\n• Russian twist — 3 x 20",
      "DAY 3 — REST & WALK\n• 30–40 min brisk walk\n• Full body stretching — 10 min",
      "DAY 4 — UPPER BODY + HIIT\n• Dumbbell shoulder press — 3 x 12\n• Lat pulldown — 3 x 12\n• Bicep curl — 3 x 12\n• Bike HIIT — 8 rounds of 20 sec fast / 40 sec easy",
      "DAY 5 — LOWER BODY & CORE\n• Leg press — 3 x 12\n• Romanian deadlift — 3 x 10\n• Walking lunges — 3 x 20 steps\n• Hanging knee raise — 3 x 12",
      "DAY 6 — ACTIVE RECOVERY\n• Yoga or swim — 30 min",
      "DAY 7 — REST",
    ],
  },
  muscle_gain: {
    title: "4-Day Muscle Gain Split",
    days: [
      "DAY 1 — CHEST & TRICEPS\n• Bench press — 4 x 8\n• Incline dumbbell press — 3 x 10\n• Dumbbell fly — 3 x 12\n• Triceps pushdown — 3 x 12\n• Overhead triceps extension — 3 x 12",
      "DAY 2 — BACK & BICEPS\n• Lat pulldown — 4 x 10\n• Barbell row — 4 x 8\n• Seated cable row — 3 x 12\n• Barbell curl — 3 x 10\n• Hammer curl — 3 x 12",
      "DAY 3 — REST\n• Light walk and stretching",
      "DAY 4 — LEGS\n• Barbell squat — 4 x 8\n• Leg press — 3 x 12\n• Romanian deadlift — 3 x 10\n• Leg curl — 3 x 12\n• Standing calf raise — 4 x 15",
      "DAY 5 — SHOULDERS & ABS\n• Overhead press — 4 x 8\n• Lateral raise — 3 x 12\n• Rear delt fly — 3 x 12\n• Shrugs — 3 x 12\n• Hanging leg raise — 3 x 12",
      "DAY 6 — REST OR LIGHT CARDIO\n• 20 min walk",
      "DAY 7 — REST\nProgressive overload: add 1–2 kg or 1 rep each week.",
    ],
  },
  strength: {
    title: "3-Day Strength Foundation",
    days: [
      "DAY 1 — SQUAT FOCUS\n• Back squat — 5 x 5\n• Bench press — 4 x 6\n• Barbell row — 4 x 8\n• Core plank — 3 x 45 sec",
      "DAY 2 — REST\n• Mobility and stretching — 15 min",
      "DAY 3 — DEADLIFT FOCUS\n• Deadlift — 5 x 5\n• Overhead press — 4 x 6\n• Pull-ups or lat pulldown — 4 x 8\n• Farmer's carry — 3 x 30 sec",
      "DAY 4 — REST\n• 20 min brisk walk",
      "DAY 5 — FULL BODY POWER\n• Front squat — 4 x 5\n• Incline press — 3 x 8\n• Pendlay row — 3 x 8\n• Kettlebell swing — 3 x 15",
      "DAY 6 — OPTIONAL CARDIO\n• 25 min easy cardio",
      "DAY 7 — REST\nRest 2–3 min between heavy sets. Increase weight by 2.5 kg when all sets are complete.",
    ],
  },
  endurance: {
    title: "5-Day Endurance Builder",
    days: [
      "DAY 1 — EASY RUN\n• 30 min easy run or 40 min cycle",
      "DAY 2 — STRENGTH & CORE\n• Bodyweight squat — 3 x 15\n• Push-ups — 3 x 12\n• Plank — 3 x 45 sec\n• Glute bridge — 3 x 15",
      "DAY 3 — INTERVALS\n• 10 min warm-up\n• 6 x 2 min fast / 2 min easy\n• 5 min cool-down",
      "DAY 4 — REST OR YOGA\n• 20–30 min yoga",
      "DAY 5 — TEMPO\n• 20 min comfortably hard pace",
      "DAY 6 — LONG EASY\n• 45–60 min easy run, cycle or swim",
      "DAY 7 — REST",
    ],
  },
  general_fitness: {
    title: "3-Day General Fitness",
    days: [
      "DAY 1 — FULL BODY\n• Squat — 3 x 12\n• Push-ups — 3 x 12\n• Lat pulldown — 3 x 12\n• Plank — 3 x 30 sec",
      "DAY 2 — CARDIO\n• 20–30 min brisk walk, cycle or swim",
      "DAY 3 — REST & STRETCH\n• 10 min stretching",
      "DAY 4 — FULL BODY\n• Lunges — 3 x 12 each leg\n• Dumbbell press — 3 x 12\n• Seated row — 3 x 12\n• Dead bug — 3 x 10",
      "DAY 5 — CARDIO & CORE\n• 20 min cardio\n• Crunches — 3 x 15",
      "DAY 6 — ACTIVE DAY\n• Walk, sport or yoga",
      "DAY 7 — REST",
    ],
  },
};

const DIETS: Record<string, { title: string; lines: string[] }> = {
  fat_loss: {
    title: "Fat Loss Meal Plan (approx. 1600 kcal)",
    lines: [
      "EARLY MORNING\n• 1 glass warm water with lemon\n• 5 soaked almonds",
      "BREAKFAST\n• 2 egg whites + 1 whole egg or 100 g paneer\n• 2 multigrain roti or 1 bowl oats\n• 1 cup tea or black coffee (no sugar)",
      "MID-MORNING\n• 1 apple or guava\n• 1 glass buttermilk",
      "LUNCH\n• 2 roti + 1 bowl dal\n• 1 bowl sabzi (less oil)\n• 1 bowl salad\n• 100 g curd",
      "EVENING\n• Sprouts chaat or roasted chana — 1 bowl",
      "DINNER\n• 1 bowl vegetable khichdi or 1 roti + paneer sabzi\n• Clear soup",
      "RULES\n• Drink 2.5–3 litres water\n• Avoid fried food and sugary drinks\n• Sleep 7–8 hours",
    ],
  },
  muscle_gain: {
    title: "Muscle Gain Meal Plan (approx. 2800 kcal)",
    lines: [
      "EARLY MORNING\n• 1 banana + 5 soaked almonds + 1 glass milk",
      "BREAKFAST\n• 3 eggs or 150 g paneer bhurji\n• 3 roti or 1.5 bowl oats\n• 1 glass milk",
      "MID-MORNING\n• Peanut butter sandwich\n• Fruit juice or shake",
      "LUNCH\n• 3 roti + 150 g chicken or rajma/chole\n• 1 bowl rice + dal\n• Curd and salad",
      "PRE-WORKOUT\n• 1 banana or 2 dates + black coffee",
      "POST-WORKOUT\n• Whey protein shake or 250 ml milk + 2 eggs",
      "DINNER\n• 2 roti + 150 g chicken or paneer\n• 1 bowl vegetables\n• 1 glass milk before bed",
      "RULES\n• Eat every 3 hours\n• Aim for 1.6–2 g protein per kg body weight\n• Add 1–2 snacks on rest days too",
    ],
  },
  strength: {
    title: "Strength Support Meal Plan (approx. 2400 kcal)",
    lines: [
      "BREAKFAST\n• 3 eggs or 120 g paneer\n• 2 roti + 1 bowl poha or oats\n• 1 glass milk",
      "MID-MORNING\n• 1 fruit + handful of nuts",
      "LUNCH\n• 2 roti + 1 bowl rice + dal\n• 150 g chicken or paneer\n• Salad and curd",
      "PRE-WORKOUT\n• 1 banana + 1 tsp honey",
      "POST-WORKOUT\n• Milk or whey shake + 2 boiled eggs",
      "DINNER\n• 2 roti + sabzi + 100 g paneer/chicken\n• 1 bowl curd",
      "RULES\n• Eat 2 hours before heavy training\n• Keep salt and water intake up\n• Sleep 8 hours for recovery",
    ],
  },
  endurance: {
    title: "Endurance Fuel Plan (approx. 2600 kcal)",
    lines: [
      "BREAKFAST\n• 1 bowl oats with milk, banana and nuts\n• 2 eggs or 100 g paneer",
      "MID-MORNING\n• 1 banana + 1 glass coconut water",
      "LUNCH\n• 1.5 bowl rice + 2 roti\n• 1 bowl dal + sabzi\n• Curd and salad",
      "PRE-RUN\n• 1 banana or 2 dates, 30 min before training",
      "POST-RUN\n• Fresh fruit juice or milk shake + sprouts",
      "DINNER\n• 2 roti + 100 g paneer/chicken + vegetables\n• 1 glass milk",
      "RULES\n• Drink 500 ml water per hour of training\n• Add a pinch of salt to drinks on long days",
    ],
  },
  general_fitness: {
    title: "Balanced Daily Meal Plan (approx. 2000 kcal)",
    lines: [
      "BREAKFAST\n• Poha or oats — 1 bowl\n• 1 egg or 50 g paneer\n• 1 cup tea or milk",
      "MID-MORNING\n• 1 fruit",
      "LUNCH\n• 2 roti + 1 bowl dal\n• 1 bowl sabzi + salad + curd",
      "EVENING\n• Sprouts or roasted chana — 1 bowl",
      "DINNER\n• 2 roti + paneer or chicken sabzi\n• 1 bowl dal or soup",
      "RULES\n• Drink 2.5 litres water\n• Keep one cheat meal per week\n• Walk 20 minutes daily",
    ],
  },
};

export function buildWorkout(goal: string, notes = "", memberName = "") {
  const g = normalizeGoal(goal);
  const tpl = WORKOUTS[g] || WORKOUTS.general_fitness;
  const lines = [
    `Plan for: ${memberName || "Member"}`,
    `Goal: ${goalLabel(g)}`,
    `Duration: 4 weeks. Repeat weekly and add 1–2 reps or a little weight each week.`,
    "",
    "WARM-UP (BEFORE EVERY SESSION)\n• 5 min brisk walk or cycle\n• Arm circles, hip openers and leg swings — 10 reps each",
    "",
    ...tpl.days,
  ];
  if (notes.trim()) lines.push("", `COACH NOTES\n• ${notes.trim()}`);
  return { title: tpl.title, content: lines.join("\n") };
}

export function buildDiet(goal: string, notes = "", memberName = "") {
  const g = normalizeGoal(goal);
  const tpl = DIETS[g] || DIETS.general_fitness;
  const lines = [
    `Plan for: ${memberName || "Member"}`,
    `Goal: ${goalLabel(g)}`,
    "",
    ...tpl.lines,
  ];
  if (notes.trim()) lines.push("", `DIETITIAN NOTES\n• ${notes.trim()}`);
  return { title: tpl.title, content: lines.join("\n") };
}
