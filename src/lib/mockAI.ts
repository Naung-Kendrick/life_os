export interface OnboardingAnswers {
  fears: string;
  limitingBeliefs: string;
  autopilotLoops: string;
  distractions: string;
  emotionalTriggers: string;
  coreDesires: string;
  enemyName: string;
  identityTitle: string;
  identityTraits: string[];
  oneYearLens: string;
  oneMonthLens: string;
  dailyLevers: string[];
}

export interface IdentityProfile {
  currentProfile: {
    archetype: string;
    description: string;
    primaryDefenseMechanism: string;
    rootFear: string;
    costumeTraits: string[];
  };
  futureProfile: {
    avatarTitle: string;
    avatarVision: string;
    principles: string[];
    standards: string[];
  };
  gapAnalysis: {
    score: number; // 0-100 current alignment
    primaryFriction: string;
    keystoneAction: string;
    systemicFix: string;
  };
}

export interface JournalAnalysis {
  mindsetTrend: 'Growth' | 'Defensive' | 'Avoidance' | 'Autopilot';
  score: number; // 1-10 level of awareness
  insights: string[];
  patternsDetected: string[];
  coachResponse: string;
  suggestedAction: string;
}

export interface WeeklyReviewReport {
  growthScore: number;
  mindsetShift: string;
  weaknessesIdentified: string[];
  weeklySummary: string;
  recommendedAdjustments: string[];
}

// Helper to extract keywords
function containsAny(text: string, keywords: string[]): boolean {
  const normalized = text.toLowerCase();
  return keywords.some(kw => normalized.includes(kw));
}

export function generateIdentityProfile(answers: OnboardingAnswers): IdentityProfile {
  // Determine Archetype based on limiting beliefs and fears
  let archetype = "The Quiet Skeptic";
  let defense = "Rationalized stagnation (waiting for the perfect moment)";
  
  const fears = answers.fears.toLowerCase() + " " + answers.limitingBeliefs.toLowerCase();
  
  if (containsAny(fears, ["fail", "rejection", "judge", "embarrass", "wrong"])) {
    archetype = "The Perfectionist Procrastinator";
    defense = "Intellectualizing preparation to avoid exposure to failure";
  } else if (containsAny(fears, ["busy", "time", "exhausted", "tired", "energy", "burn"])) {
    archetype = "The Overwhelmed Drifter";
    defense = "Occupying mind with shallow tasks to avoid high-leverage efforts";
  } else if (containsAny(fears, ["comfortable", "lazy", "motivation", "safe", "scrolling"])) {
    archetype = "The Autopilot Consumer";
    defense = "Escaping cognitive friction through instant dopamine loops";
  } else if (containsAny(fears, ["impostor", "not good", "deserve", "scared", "fear"])) {
    archetype = "The Impostor Guardian";
    defense = "Self-sabotage designed to maintain a safe, low-expectation environment";
  }

  // Compose gap analysis
  const score = Math.floor(Math.random() * 20) + 15; // Initial alignment score is low (15-35%)
  
  let primaryFriction = "Conflict between current social validation loops and long-term vision requirements.";
  if (archetype === "The Perfectionist Procrastinator") {
    primaryFriction = "Fear of real-world exposure outweighs the desire for growth, causing prep-loops.";
  } else if (archetype === "The Overwhelmed Drifter") {
    primaryFriction = "Mistaking movement for progress; spending high-quality hours on low-value checklist items.";
  } else if (archetype === "The Autopilot Consumer") {
    primaryFriction = "Weak focus muscles hijacked by digital feeds, eroding willpower before daily levers begin.";
  }

  return {
    currentProfile: {
      archetype: answers.enemyName || archetype,
      description: `Operating under the costume of "${answers.enemyName || archetype}". This identity is designed by your subconscious to protect your ego. It leverages '${answers.limitingBeliefs.substring(0, 100)}' to justify staying small.`,
      primaryDefenseMechanism: defense,
      rootFear: answers.fears.split('.')[0] || "Losing comfort and social safety.",
      costumeTraits: answers.distractions.split(',').map(s => s.trim()).filter(Boolean).slice(0, 3)
    },
    futureProfile: {
      avatarTitle: answers.identityTitle || "The Unshakable Creator",
      avatarVision: answers.oneYearLens || "Operating at full potential, self-governing daily actions.",
      principles: answers.identityTraits.filter(Boolean),
      standards: [
        "No digital consumption before completing the first daily quest.",
        "Ruthless prioritization of high-leverage work over busy work.",
        `Actively working to achieve: ${answers.oneMonthLens}`
      ]
    },
    gapAnalysis: {
      score,
      primaryFriction,
      keystoneAction: answers.dailyLevers[0] || "Begin morning deep-work blocks immediately upon waking.",
      systemicFix: `Design environment to block: ${answers.distractions.split(',')[0] || 'social media'}. Set reminders to break autopilot every 90 minutes.`
    }
  };
}

export function analyzeJournalEntry(entry: string, currentIdentity: string): JournalAnalysis {
  const lower = entry.toLowerCase();
  const isMyanmar = /[\u1000-\u109f]/.test(entry);
  
  let mindsetTrend: JournalAnalysis['mindsetTrend'] = 'Growth';
  let score = 5;
  const insights: string[] = [];
  const patterns: string[] = [];
  
  // Categorize mindset
  if (isMyanmar) {
    if (containsAny(lower, ["ဖုန်း", "ဆိုရှယ်", "ဂိမ်း", "အာရုံ", "လွင့်", "ပျင်း", "ပျက်"])) {
      mindsetTrend = 'Autopilot';
      score = 4;
      patterns.push("အာရုံလွင့်ပျံ့မှုစက်ဝန်း (Autopilot)");
      insights.push("သင့်စိတ်ဟာ ခက်ခဲတဲ့အလုပ်ကို ရှောင်လွှဲဖို့ အလိုအလျောက် dopamine ကို ရှာဖွေနေခြင်းဖြစ်ပါတယ်။");
      insights.push("အလုပ်လုပ်ရန် ကြိုးစားချိန်တွင် အာရုံစူးစိုက်မှု ပတ်ဝန်းကျင်ကို ပြုပြင်ပါ။");
    } else if (containsAny(lower, ["ရွှေ့", "ဆိုင်း", "မနက်ဖြန်", "ပျင်း", "ငြီး", "မလုပ်"])) {
      mindsetTrend = 'Avoidance';
      score = 3;
      patterns.push("အလုပ်ရွှေ့ဆိုင်းခြင်း စက်ဝန်း (Avoidance)");
      insights.push("ရွှေ့ဆိုင်းခြင်းသည် သင့်အတွင်းစိတ်က ကျရှုံးမှုကို ကြောက်ရွံ့ခြင်းကြောင့် ဖြစ်ပေါ်လာခြင်းဖြစ်ပါတယ်။");
      insights.push("လုပ်ဆောင်မှုသည် လှုံ့ဆော်မှုထက် အရင်ဦးစွာ ဖြစ်ပေါ်ရပါမည်။");
    } else if (containsAny(lower, ["ကြောက်", "စိုးရိမ်", "ပူပန်", "မလုံခြုံ", "ပင်ပန်း"])) {
      mindsetTrend = 'Defensive';
      score = 6;
      patterns.push("အတားအဆီး ခုခံမှု စက်ဝန်း (Defensive)");
      insights.push("စိုးရိမ်ပူပန်မှုသည် တိုးတက်မှုနယ်ပယ်သစ်သို့ ရောက်ရှိနေသည့် လက္ခဏာဖြစ်ပါတယ်။");
      insights.push("သင့်ပုံရိပ်ဟောင်းသည် ကွယ်ပျောက်ရန် ရုန်းကန်နေခြင်း ဖြစ်ပါတယ်။");
    } else {
      mindsetTrend = 'Growth';
      score = 8;
      patterns.push("ပုံရိပ်သစ် ညီညွတ်မှု စက်ဝန်း (Growth)");
      insights.push("သင့်လုပ်ဆောင်ချက်များသည် သင့်ပုံရိပ်သစ်နှင့် အပြည့်အဝ ကိုက်ညီနေပါတယ်။");
      insights.push("အသိစိတ်မြင့်မားစွာဖြင့် စီမံခန့်ခွဲနိုင်မှုကို ပြသနေပါတယ်။");
    }
  } else {
    if (containsAny(lower, ["scrolled", "phone", "youtube", "tiktok", "instagram", "distracted", "wasted", "autopilot"])) {
      mindsetTrend = 'Autopilot';
      score = 4;
      patterns.push("Dopamine seeking loop triggered by focus friction");
      insights.push("You are using digital consumption as a tool to escape the initial friction of hard work.");
    } else if (containsAny(lower, ["lazy", "tired", "tomorrow", "procrastinated", "didn't", "avoided", "skip"])) {
      mindsetTrend = 'Avoidance';
      score = 3;
      patterns.push("Rationalizing delay to protect immediate comfort");
      insights.push("Your ego is framing physical rest as a logical reason to postpone high-leverage activities.");
    } else if (containsAny(lower, ["scared", "fear", "anxious", "worried", "failed", "stress", "hard"])) {
      mindsetTrend = 'Defensive';
      score = 6;
      patterns.push("Resistance peak due to exposure to failure");
      insights.push("Anxiety is rising because you are pushing against your old identity boundaries. This friction is positive.");
    } else {
      mindsetTrend = 'Growth';
      score = 8;
      patterns.push("Identity alignment integration");
      insights.push("You are successfully viewing your obstacles from a higher strategic level rather than reacting emotionally.");
    }

    if (containsAny(lower, ["busy", "emails", "admin", "meetings", "cleaning"])) {
      patterns.push("Shallow work rationalization");
      insights.push("Beware of 'productive procrastination'—doing secondary tasks to feel busy while avoiding the core quest.");
    }
  }

  // Select coach responses based on inputs
  let coachResponse = "";
  let suggestedAction = "";

  if (isMyanmar) {
    if (mindsetTrend === 'Autopilot') {
      coachResponse = `သင့်ရဲ့ ရေးသားချက်မှာ အာရုံလွင့်ပျံ့မှု စက်ဝန်းကို တွေ့ရပါတယ်။ ခက်ခဲတဲ့အလုပ်တွေကို လုပ်ဆောင်တဲ့အခါ သင့်စိတ်ဟာ အလိုအလျောက် သက်တောင့်သက်သာရှိမှုကို ရှာဖွေပြီး ဖုန်းသုံးတာ သို့မဟုတ် ဆိုရှယ်မီဒီယာ သုံးစွဲတာမျိုး ပြုလုပ်တတ်ပါတယ်။ ဒါဟာ ဇာတ်ကောင် "${currentIdentity}" က သင့်ကို လွှမ်းမိုးထားတာ ဖြစ်ပါတယ်။`;
      suggestedAction = "ဖုန်းကို အခြားအခန်းသို့ ချက်ချင်းရွှေ့ပါ။ ကွန်ပျူတာပေါ်ရှိ အလုပ်လုပ်မည့် တက်ဘ်တစ်ခုတည်းမှလွဲ၍ ကျန်ရှိသော တက်ဘ်များအားလုံးကို ပိတ်လိုက်ပါ။";
    } else if (mindsetTrend === 'Avoidance') {
      coachResponse = `သင့်အနေနဲ့ အလုပ်တစ်ခုကို 'မနက်ဖြန်မှ လုပ်မယ်' ဆိုပြီး ရွှေ့ဆိုင်းဖို့ အကြောင်းပြချက်တွေ ပေးနေတာကို တွေ့ရပါတယ်။ ဒါဟာ ကျရှုံးမှာကို စိုးရိမ်လို့ စိတ်ကနေ အလိုအလျောက် အကာအကွယ်ပေးနေခြင်း ဖြစ်ပါတယ်။ မနက်ဖြန်ဟာလည်း ယနေ့ကဲ့သို့ပင် ခက်ခဲနေဦးမှာ ဖြစ်ပါတယ်။`;
      suggestedAction = "ယခုချက်ချင်း သင့်ရဲ့နေ့စဉ်တာဝန်ကို ၅ မိနစ်ခန့် စတင်လုပ်ဆောင်ပါ။ အလွန်သေးငယ်သော အပိုင်းအစမှ စတင်ပါ။";
    } else if (mindsetTrend === 'Defensive') {
      coachResponse = `စိုးရိမ်ပူပန်မှုတွေ ဖြစ်ပေါ်နေတာဟာ သင်ဟာ ပုံစံဟောင်းကနေ ရုန်းထွက်ပြီး တိုးတက်ဖို့ ကြိုးစားနေလို့ ဖြစ်ပါတယ်။ ဒီပွတ်တိုက်မှုဟာ ကောင်းမွန်တဲ့ လက္ခဏာတစ်ခု ဖြစ်ပါတယ်။ ရုန်းထွက်မှုကို လက်ခံပြီး ဆက်လက်လုပ်ဆောင်ပါ။`;
      suggestedAction = "သင့်ရဲ့ အဆိုးဆုံး ဖြစ်နိုင်ခြေကို ချရေးပြီး အဲဒါဟာ အမှန်တကယ် မစိုးရိမ်ရကြောင်း သတိပြုကာ ဆက်လက်လုပ်ဆောင်ပါ။";
    } else {
      coachResponse = `အလွန်ကောင်းမွန်တဲ့ တိုးတက်မှု ခြေလှမ်းဖြစ်ပါတယ်။ သင့်ရဲ့နေ့စဉ် လုပ်ဆောင်ချက်တွေဟာ သင်မျှော်မှန်းထားတဲ့ အနာဂတ်ပုံရိပ်သစ်ရဲ့ စံနှုန်းတွေနဲ့ ကိုက်ညီနေပါတယ်။ စည်းကမ်းရှိခြင်းဟာ အတင်းအကြပ် လုပ်ယူရတာမဟုတ်ဘဲ သင့်ပုံစံသစ်ရဲ့ သဘာဝအလျောက် ဖော်ပြချက် ဖြစ်လာပါတယ်။`;
      suggestedAction = "ယနေ့ အာရုံစိုက်မှု လုပ်ငန်းချိန်ကို ၁၅ မိနစ်ခန့် တိုးမြှင့်ပါ သို့မဟုတ် အခက်ခဲဆုံးတာဝန်ကို အရင်ဦးစွာ လုပ်ဆောင်ပါ။";
    }
  } else {
    if (mindsetTrend === 'Autopilot') {
      coachResponse = `I see a pattern here. You hit friction in your work, and your brain instantly reaches for a phone or new tab. You are optimizing for comfort. The character "${currentIdentity}" is trying to take the driver's seat. Remember, boredom is the portal to creativity. Accept the friction.`;
      suggestedAction = "Put your phone in another room right now. Close all tabs except your core workspace.";
    } else if (mindsetTrend === 'Avoidance') {
      coachResponse = `You are rationalizing why 'tomorrow' is better. This is a classic defense mechanism. Tomorrow has the same friction as today. Action precedes motivation. Do not wait to feel like it.`;
      suggestedAction = "Perform just 5 minutes of your daily quest right now. Make it too small to fail.";
    } else if (mindsetTrend === 'Defensive') {
      coachResponse = `Anxiety is standard when shedding an old self. The discomfort you are feeling is literally the old ego costume burning. Lean into it. It means you are playing a game that actually matters.`;
      suggestedAction = "Write down the absolute worst case scenario of your current task. Realize it is harmless, then proceed.";
    } else {
      coachResponse = `Excellent momentum. You are demonstrating high self-reference. Your daily actions are matching your future identity standards. Notice how discipline here doesn't feel like white-knuckling, but rather a natural expression of who you are.`;
      suggestedAction = "Scale your focus block by 15 minutes today, or tackle the hardest lever first.";
    }
  }

  return {
    mindsetTrend,
    score,
    insights: insights.slice(0, 2),
    patternsDetected: patterns,
    coachResponse,
    suggestedAction
  };
}

export function generateWeeklyReview(questsLogged: any[], journalEntries: string[]): WeeklyReviewReport {
  // Heuristic calculation
  const totalQuests = questsLogged.length;
  const completedQuests = questsLogged.filter(q => q.completed).length;
  const completionRate = totalQuests > 0 ? (completedQuests / totalQuests) : 0.5;
  
  const growthScore = Math.min(100, Math.floor(completionRate * 70 + (journalEntries.length * 5) + 20));
  
  let mindsetShift = "Shifting from autopilot reaction to intentional direction.";
  const weaknessesIdentified: string[] = ["Susceptibility to instant dopamine triggers when facing creative blocks."];
  const recommendedAdjustments: string[] = ["Schedule your deep work blocks at the exact same hour every morning."];

  const journalText = journalEntries.join(" ").toLowerCase();
  
  if (completionRate > 0.8) {
    mindsetShift = "Integration phase. The future self standards are becoming default habits.";
    weaknessesIdentified.push("Potential burnout from over-optimization.");
    recommendedAdjustments.push("Introduce a structured offline window in the evening to allow neural recovery.");
  } else if (completionRate < 0.4) {
    mindsetShift = "High resistance from the old costume. Autopilot is dominating daily decisions.";
    weaknessesIdentified.push("Allowing micro-distractions to derail entire focus blocks.");
    recommendedAdjustments.push("Reduce daily quests to a single, non-negotiable 45-minute mission first thing in the morning.");
  }

  if (containsAny(journalText, ["tired", "sleep", "exhausted", "night"])) {
    weaknessesIdentified.push("Energy supply issues eroding cognitive control.");
    recommendedAdjustments.push("Establish a hard standard: screens off 60 minutes before sleep.");
  }
  
  if (containsAny(journalText, ["fear", "scared", "impostor", "worried"])) {
    weaknessesIdentified.push("Ego defense shielding action triggers.");
    recommendedAdjustments.push("Begin journaling before writing code/writing to clear mental static first.");
  }

  return {
    growthScore,
    mindsetShift,
    weaknessesIdentified,
    weeklySummary: `You had a quest completion rate of ${Math.round(completionRate * 100)}% this week. ${
      completionRate > 0.7 
        ? "You are displaying strong momentum. Your actions are verifying your identity title." 
        : "You are currently locked in a battle with your old behavioral patterns. The friction is a sign that you must adjust your environment constraints."
    }`,
    recommendedAdjustments
  };
}
