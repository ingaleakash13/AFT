export interface SceneConfig {
  topic: string;
  expression: string;
  gesture: string;
  outfit: string;
  mood: string;
  energy: number;
  bgScene: string;
  voiceRate: number;
  voicePitch: number;
  props: string[];
}

const DEFAULT: SceneConfig = {
  topic: 'general', expression: 'happy', gesture: 'wave',
  outfit: 'Crimson', mood: 'Cheerful', energy: 0.5,
  bgScene: 'default', voiceRate: 0.95, voicePitch: 1.05, props: [],
};

interface Rule {
  patterns: RegExp[];
  config: Partial<SceneConfig>;
}

const RULES: Rule[] = [
  // ── Leave types (specific — must precede generic travel/medical rules) ────
  {
    patterns: [/\b(marriage\s+leave|wedding\s+leave|matrimonial\s+leave)\b/i],
    config: { topic:'wedding', expression:'happy', gesture:'wave', outfit:'Sherwani', mood:'Cheerful', energy:1.5, bgScene:'wedding', voiceRate:1.0, voicePitch:1.1, props:[] },
  },
  {
    patterns: [/\b(sick\s+leave|medical\s+leave|health\s+leave)\b/i],
    config: { topic:'medical', expression:'sad', gesture:'open', outfit:'Royal', mood:'Dreamy', energy:0.3, bgScene:'hospital', voiceRate:0.82, voicePitch:0.9, props:['medical'] },
  },
  {
    patterns: [/\b(casual\s+leave|cl\b|ad[\s-]?hoc\s+leave|short\s+leave)\b/i],
    config: { topic:'leave', expression:'happy', gesture:'sit', outfit:'Sunset', mood:'Cheerful', energy:0.5, bgScene:'home', voiceRate:0.95, voicePitch:1.05, props:[] },
  },
  {
    patterns: [/\b(privileged\s+leave|pl\b|earned\s+leave|el\b|annual\s+leave|paid\s+leave|personal\s+leave|leave\s+balance|leave\s+encashment)\b/i],
    config: { topic:'leave', expression:'happy', gesture:'thumbs', outfit:'Emerald', mood:'Cheerful', energy:0.9, bgScene:'default', voiceRate:0.95, voicePitch:1.05, props:[] },
  },
  {
    patterns: [/\b(holiday\s+leave|public\s+holiday|national\s+holiday|optional\s+holiday|holiday\s+list|holiday\s+calendar)\b/i],
    config: { topic:'holiday', expression:'happy', gesture:'open', outfit:'Sunset', mood:'Cheerful', energy:1.2, bgScene:'beach', voiceRate:1.0, voicePitch:1.1, props:[] },
  },

  // ── Travel ──────────────────────────────────────────────────────────────
  {
    patterns: [/\b(travel|trip|flight|airport|plane|fly|vacation|tour|journey|destination|ticket|passport|boarding|luggage|backpack|suitcase|abroad|overseas)\b/i],
    config: { topic:'travel', expression:'happy', gesture:'wave', outfit:'Emerald', mood:'Cheerful', energy:1.4, bgScene:'airport', voiceRate:1.05, voicePitch:1.1, props:['bag','ticket'] },
  },
  {
    patterns: [/\b(beach|sea|ocean|island|surf|snorkel|swim|resort|tropical|sand|waves|coast|sunset)\b/i],
    config: { topic:'travel', expression:'happy', gesture:'open', outfit:'Sunset', mood:'Cheerful', energy:1.3, bgScene:'beach', voiceRate:1.0, voicePitch:1.1, props:['bag'] },
  },
  {
    patterns: [/\b(mountain|hiking|trek|camp|forest|nature|woods|trail|peak|summit|adventure|outdoor)\b/i],
    config: { topic:'travel', expression:'surprised', gesture:'open', outfit:'Emerald', mood:'Heroic', energy:1.2, bgScene:'mountain', voiceRate:1.0, voicePitch:1.05, props:['bag'] },
  },

  // ── Medical / Health ─────────────────────────────────────────────────────
  {
    patterns: [/\b(sick|ill|fever|pain|hurt|disease|infection|virus|flu|cold|headache|nausea|vomit|diarrhea|injury|wound|bleed|cancer|diabetes|bp|blood pressure|heart|chest pain|emergency|ambulance|hospital|clinic|doctor|nurse|medicine|medication|prescription|symptoms|treatment|surgery|therapy)\b/i],
    config: { topic:'medical', expression:'sad', gesture:'open', outfit:'Royal', mood:'Dreamy', energy:0.3, bgScene:'hospital', voiceRate:0.82, voicePitch:0.9, props:['medical'] },
  },
  {
    patterns: [/\b(healthy|fitness|workout|exercise|gym|yoga|diet|nutrition|vitamins|wellness|mental health)\b/i],
    config: { topic:'health', expression:'happy', gesture:'thumbs', outfit:'Emerald', mood:'Cheerful', energy:1.1, bgScene:'wellness', voiceRate:1.0, voicePitch:1.1, props:[] },
  },

  // ── Office / Professional ────────────────────────────────────────────────
  {
    patterns: [/\b(meeting|presentation|project|deadline|manager|client|report|email|office|work|employee|hr|policy|procedure|sop|compliance|regulation|task|agenda|board|quarterly|kpi|target|performance|appraisal|salary|contract|onboarding)\b/i],
    config: { topic:'office', expression:'cool', gesture:'open', outfit:'Royal', mood:'Heroic', energy:0.7, bgScene:'office', voiceRate:0.95, voicePitch:1.0, props:['briefcase'] },
  },
  {
    patterns: [/\b(interview|hire|recruit|resume|cv|job|career|promotion|professional|business|corporate)\b/i],
    config: { topic:'office', expression:'cool', gesture:'thumbs', outfit:'Midnight', mood:'Heroic', energy:0.8, bgScene:'office', voiceRate:0.92, voicePitch:0.98, props:['briefcase'] },
  },

  // ── Celebration ──────────────────────────────────────────────────────────
  {
    patterns: [/\b(birthday|anniversary|wedding|party|celebrate|congratulations|congrats|success|achievement|promotion|win|winner|award|festival|holiday|christmas|diwali|eid|new year|holi|graduation|cheers|champagne|cake|gift|surprise)\b/i],
    config: { topic:'celebration', expression:'happy', gesture:'flex', outfit:'Sunset', mood:'Cheerful', energy:1.8, bgScene:'party', voiceRate:1.1, voicePitch:1.15, props:['gift'] },
  },

  // ── Emergency / Urgent ───────────────────────────────────────────────────
  {
    patterns: [/\b(emergency|urgent|help|danger|fire|accident|disaster|crisis|alert|warning|critical|immediate|sos|police|rescue|flood|earthquake|storm|attack)\b/i],
    config: { topic:'emergency', expression:'angry', gesture:'open', outfit:'Crimson', mood:'Heroic', energy:1.6, bgScene:'emergency', voiceRate:1.2, voicePitch:1.05, props:[] },
  },

  // ── Technology ───────────────────────────────────────────────────────────
  {
    patterns: [/\b(software|code|programming|developer|app|website|api|data|ai|machine learning|cloud|server|database|bug|deploy|git|tech|computer|laptop|mobile|internet)\b/i],
    config: { topic:'tech', expression:'cool', gesture:'open', outfit:'Midnight', mood:'Heroic', energy:0.9, bgScene:'tech', voiceRate:1.0, voicePitch:1.0, props:[] },
  },

  // ── Education ────────────────────────────────────────────────────────────
  {
    patterns: [/\b(learn|study|school|college|university|exam|course|lecture|class|teacher|student|training|workshop|certification|knowledge|assignment)\b/i],
    config: { topic:'education', expression:'cool', gesture:'open', outfit:'Royal', mood:'Cheerful', energy:0.8, bgScene:'classroom', voiceRate:0.92, voicePitch:1.02, props:[] },
  },

  // ── Food ─────────────────────────────────────────────────────────────────
  {
    patterns: [/\b(food|eat|meal|restaurant|recipe|cook|lunch|dinner|breakfast|snack|hungry|taste|drink|coffee|tea|dessert|cafe|kitchen)\b/i],
    config: { topic:'food', expression:'happy', gesture:'thumbs', outfit:'Sunset', mood:'Cheerful', energy:1.0, bgScene:'restaurant', voiceRate:1.0, voicePitch:1.08, props:[] },
  },

  // ── Finance ──────────────────────────────────────────────────────────────
  {
    patterns: [/\b(money|salary|tax|budget|finance|invoice|payment|expense|reimbursement|loan|investment|profit|loss|revenue|audit|account)\b/i],
    config: { topic:'finance', expression:'cool', gesture:'open', outfit:'Midnight', mood:'Heroic', energy:0.65, bgScene:'office', voiceRate:0.9, voicePitch:0.98, props:['briefcase'] },
  },

  // ── Greetings ─────────────────────────────────────────────────────────────
  {
    patterns: [/\b(hello|hi|hey|good morning|good afternoon|good evening|how are you|what's up)\b/i],
    config: { topic:'greeting', expression:'happy', gesture:'wave', outfit:'Crimson', mood:'Cheerful', energy:1.0, bgScene:'default', voiceRate:1.0, voicePitch:1.1, props:[] },
  },

  // ── Gratitude ─────────────────────────────────────────────────────────────
  {
    patterns: [/\b(thank|thanks|appreciate|grateful|awesome|great|wonderful|fantastic|excellent|perfect|amazing)\b/i],
    config: { topic:'positive', expression:'happy', gesture:'thumbs', outfit:'Emerald', mood:'Cheerful', energy:1.1, bgScene:'default', voiceRate:1.0, voicePitch:1.1, props:[] },
  },

  // ── Sad / Apology ─────────────────────────────────────────────────────────
  {
    patterns: [/\b(sorry|apology|apologize|mistake|error|wrong|fail|unfortunately|unable|cannot|problem|issue|trouble)\b/i],
    config: { topic:'apology', expression:'sad', gesture:'open', outfit:'Royal', mood:'Dreamy', energy:0.4, bgScene:'default', voiceRate:0.88, voicePitch:0.95, props:[] },
  },
];

export function analyzeScene(text: string): SceneConfig {
  if (!text?.trim()) return { ...DEFAULT };
  const t = text.toLowerCase();

  for (const rule of RULES) {
    if (rule.patterns.some(p => p.test(t))) {
      return { ...DEFAULT, ...rule.config };
    }
  }
  return { ...DEFAULT };
}
