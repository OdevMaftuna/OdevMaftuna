import { z } from "zod";

/**
 * BATAFSIL SPEAKING TAHLILI: 5 mezon, talaffuz xatolari (qaysi gap, qaysi so'z, qanday aytiladi)
 * va "shunday desangiz yaxshiroq" gaplari. Ballni AI emas, kod mezonlardan hisoblaydi.
 */

export const SPEAKING_CRITERIA = ["pronunciation", "fluency", "grammar", "vocabulary", "content"] as const;
export type SpeakingCriterion = (typeof SPEAKING_CRITERIA)[number];

export const CRITERION_LABELS: Record<SpeakingCriterion, string> = {
  pronunciation: "Talaffuz",
  fluency: "Ravonlik",
  grammar: "Grammatika",
  vocabulary: "So‘z boyligi",
  content: "Mazmun",
};

/** Mezonlarning umumiy balldagi ulushi (jami 1). */
const WEIGHTS: Record<SpeakingCriterion, number> = {
  pronunciation: 0.25,
  fluency: 0.2,
  grammar: 0.2,
  vocabulary: 0.15,
  content: 0.2,
};

const criterion = z.object({ percent: z.number(), comment: z.string() });

export const speakingDetailSchema = z.object({
  level: z.string(),
  criteria: z.object({
    pronunciation: criterion,
    fluency: criterion,
    grammar: criterion,
    vocabulary: criterion,
    content: criterion,
  }),
  pronunciation: z.array(
    z.object({
      recording: z.number(),
      sentence: z.string(),
      word: z.string(),
      heard: z.string(),
      ipa: z.string(),
      say: z.string(),
      tip: z.string(),
    }),
  ),
  sentences: z.array(
    z.object({
      recording: z.number(),
      original: z.string(),
      corrected: z.string(),
      better: z.string(),
      explain: z.string(),
    }),
  ),
  model_answer: z.string(),
});

export type SpeakingDetail = z.infer<typeof speakingDetailSchema>;

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/** Mezonlar foizidan ball (0..max). */
export function speakingDetailScore(d: SpeakingDetail, max: number): number {
  const percent = SPEAKING_CRITERIA.reduce((sum, c) => sum + clamp(d.criteria[c].percent) * WEIGHTS[c], 0);
  return Math.round((percent / 100) * max * 10) / 10;
}

const str = { type: "string" } as const;
const criterionJson = {
  type: "object",
  properties: { percent: { type: "integer" }, comment: str },
  required: ["percent", "comment"],
} as const;

/** Gemini'ga beriladigan JSON Schema (umumiy javobning "speaking" maydoni). */
export const SPEAKING_DETAIL_JSON_SCHEMA = {
  type: "object",
  properties: {
    level: { type: "string", enum: ["Pre-A1", "A1", "A2", "B1", "B2", "C1"] },
    criteria: {
      type: "object",
      properties: {
        pronunciation: criterionJson,
        fluency: criterionJson,
        grammar: criterionJson,
        vocabulary: criterionJson,
        content: criterionJson,
      },
      required: [...SPEAKING_CRITERIA],
    },
    pronunciation: {
      type: "array",
      items: {
        type: "object",
        properties: { recording: { type: "integer" }, sentence: str, word: str, heard: str, ipa: str, say: str, tip: str },
        required: ["recording", "sentence", "word", "heard", "ipa", "say", "tip"],
      },
    },
    sentences: {
      type: "array",
      items: {
        type: "object",
        properties: { recording: { type: "integer" }, original: str, corrected: str, better: str, explain: str },
        required: ["recording", "original", "corrected", "better", "explain"],
      },
    },
    model_answer: str,
  },
  required: ["level", "criteria", "pronunciation", "sentences", "model_answer"],
} as const;

/** Batafsil tahlil uchun examiner ko'rsatmasi. */
export function speakingDetailRules(level: string, language: string): string {
  return [
    `SPEAKING ANALYSIS. Work like a certified speaking examiner AND pronunciation coach. The student's course level is ${level}; "percent" values are judged against what a good ${level} learner can do.`,
    "Fill the \"speaking\" object:",
    '- "level": the CEFR level the student really shows in these recordings (it may be lower or higher than the course level).',
    '- "criteria": percent 0-100 for each, with a one-sentence "comment" that names concrete evidence from the recordings. pronunciation: sounds, word stress, sentence rhythm, intonation. fluency: pace, long pauses, repetition, linking words. grammar: accuracy and range. vocabulary: precision and range. content: answers the questions with reasons and examples.',
    "  Anchors: 90-100 excellent for this level, almost no errors; 75-89 good, small errors; 60-74 satisfactory, regular errors; 40-59 weak, errors often disturb understanding; below 40 very little usable speech. Do not give everything 90+: every percent must agree with the mistakes you list. If the recordings are the same memorised text repeated, content is at most 60 and say so.",
    '- "pronunciation": the 3-7 most important words the student really mispronounced, most important first (wrong or missing sound, wrong stress, missing -s / -ed ending, th as s/z/t/d, w/v, short/long vowels). "recording": 1 for the first attached recording, 2 for the second. "sentence": the student\'s whole sentence containing the word, written with normal correct spelling so that "word" appears in it. "word": that one word or short phrase exactly as it appears in "sentence". "heard": how it sounded, in simple letters. "ipa": correct IPA between slashes. "say": an easy reading hint in Uzbek Latin letters, syllables split by hyphens, the stressed syllable in CAPITALS. Keep sounds Uzbek does not have visible: ALWAYS write the th sound as "th" (never s, z, t or d) and the w sound as "w" (never v). Examples: think → "THINK", brother → "BRA-ther", comfortable → "KAMF-te-bl", visit → "VI-zit", walked → "WOKT". "say" must never look like the student\'s wrong version. "tip": one short practical instruction: what to do with the tongue, lips or stress.',
    "  Report ONLY errors you can clearly hear in the audio. Never guess typical errors. If fewer than 3 are clear, list fewer; an empty list is allowed.",
    '- "sentences": the 3-7 sentences worth improving most. "original": exactly what the student said. "corrected": the same sentence with only its real grammar/vocabulary errors fixed (identical to "original" if it was already correct). "better": a more natural, richer version with the same meaning, about one step above the student\'s level. "explain": one or two short sentences: what was wrong and why the better version is stronger. Pronunciation problems belong only in "pronunciation", never here.',
    '- "model_answer": a 60-90 word improved version of the student\'s own answer, using their own facts and ideas, one step above their level.',
    `Write every "comment", "tip" and "explain" in ${language}. Everything else stays in English (except "say"). Speak to the student directly and kindly, but be precise: no empty praise.`,
    'If a recording is not one learner speaking English about themselves, do not analyse it. In "summary" write 2-3 sentences: the overall result and the ONE thing to fix first.',
  ].join("\n");
}

/** Kurs nomidan daraja: "Logistika Pre-Intermediate" → B1. */
export function courseLevel(name: string | null | undefined): string {
  const n = (name ?? "").toLowerCase();
  if (/advanced/.test(n)) return "C1";
  if (/upper/.test(n)) return "B2";
  if (/pre-?\s?int/.test(n)) return "B1";
  if (/intermediate/.test(n)) return "B1+";
  if (/elementary/.test(n)) return "A2";
  return "A1";
}
