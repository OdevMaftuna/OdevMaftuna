/**
 * FAQAT SPEAKING KURSINI JOYLASH (masalan, Logistika speaking kurslari)
 *
 *   node --env-file=.env.local scripts/load-speaking.mjs materiallar/logistika/beginner "Logistika Beginner" --start 2026-12-10
 *   ... --undated  — sanasiz: hamma mavzu birdan ochiladi, o'quvchi o'z tezligida ishlaydi (muddat 2027-yil oxiri)
 *   ... --remove   — shu kursdagi speaking darslarini o'chiradi (javob bo'lsa --force kerak)
 *
 * Papkada: speaking.json (har biri: topic, title, uzTitle, grammar, questions, vocab, phrases, sample).
 * Kurs bo'lmasa — yaratiladi. Har bir mavzu — bitta kunlik dars: faqat Speaking bo'limi
 * (20 ta ovozli javob, har biri kamida minSeconds — standart 60 soniya) + mavzu so'zlari bilan 4 ta gap.
 * Ochilish: har kuni 07:00, muddat: ertasi kuni 03:00 (Toshkent vaqti) — Beginner darslari bilan bir xil.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const [dir, courseName, ...flags] = process.argv.slice(2);
const remove = flags.includes("--remove");
const force = flags.includes("--force");
const undated = flags.includes("--undated");
const start = flags.includes("--start") ? flags[flags.indexOf("--start") + 1] : null;
if (!dir || !courseName || (!remove && !/^\d{4}-\d{2}-\d{2}$/.test(start ?? ""))) {
  console.error('Foydalanish: node --env-file=.env.local scripts/load-speaking.mjs <papka> "<kurs nomi>" --start YYYY-MM-DD [--remove]');
  process.exit(1);
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Xato: .env.local da NEXT_PUBLIC_SUPABASE_URL va SUPABASE_SERVICE_ROLE_KEY bo'lishi kerak.");
  process.exit(1);
}
const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const fail = (msg, err) => {
  console.error(`Xato: ${msg}${err ? ` — ${err.message ?? err}` : ""}`);
  process.exit(1);
};

// ---------------------------------------------------------------- kurs
let { data: course } = await admin.from("courses").select("id, name").eq("name", courseName).maybeSingle();
if (!course) {
  if (remove) fail(`"${courseName}" kursi topilmadi`);
  const { data: last } = await admin.from("courses").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
  const { data: created, error } = await admin
    .from("courses")
    .insert({ name: courseName, sort_order: (last?.sort_order ?? 0) + 1, schedule_start: start })
    .select("id, name")
    .single();
  if (error) fail("kurs yaratish", error);
  course = created;
  console.log(`Yangi kurs yaratildi: ${course.name}`);
}

const { data: existing, error: exErr } = await admin.from("assignments").select("id").eq("course_id", course.id).not("lesson", "is", null);
if (exErr) fail("mavjud darslarni o'qish", exErr);

if (remove) {
  const ids = existing.map((a) => a.id);
  if (!ids.length) {
    console.log(`${course.name}: o'chiriladigan dars yo'q.`);
    process.exit(0);
  }
  const { count } = await admin.from("submissions").select("id", { count: "exact", head: true }).in("assignment_id", ids);
  if (count && !force) fail(`${count} ta o'quvchi javobi bor. Baribir o'chirish uchun --force qo'shing.`);
  const { error } = await admin.from("assignments").delete().in("id", ids);
  if (error) fail("o'chirish", error);
  console.log(`${course.name}: ${ids.length} ta dars o'chirildi.`);
  process.exit(0);
}
if (existing.length) fail(`${course.name} kursida allaqachon ${existing.length} ta dars bor. Avval --remove bilan o'chiring.`);

// ---------------------------------------------------------------- darslar
const topics = JSON.parse(fs.readFileSync(path.join(dir, "speaking.json"), "utf8"));
const DAY = 86_400_000;
const base = Date.parse(`${start}T02:00:00Z`); // 07:00 Toshkent
const rows = topics.map((t, i) => ({
  course_id: course.id,
  title: undated ? `Speaking ${i + 1}: ${t.title}` : `${i + 1}-kun · Speaking: ${t.title}`,
  instructions: `${undated ? "Mavzu" : "Bugungi dars"}. Speaking: “${t.title}” (${t.uzTitle}) — 20 ta ovozli javob, har biri kamida ${Math.round((t.minSeconds ?? 60) / 60)} daqiqa. Mavzu so'zlari bilan 4 ta gap.`,
  submission_type: "text",
  rubric: "",
  max_score: 100,
  // Sanasiz: hammasi bugun ochiladi, muddat uzoq (tartib saqlansin deb har biri 1 daqiqa farq bilan).
  publish_at: undated ? new Date(base - 2 * 3_600_000).toISOString() : new Date(base + i * DAY).toISOString(),
  due_at: undated ? new Date(Date.parse("2027-12-31T18:00:00Z") + i * 60_000).toISOString() : new Date(base + i * DAY + 20 * 3_600_000).toISOString(),
  late_allowed: true,
  late_penalty_percent: 20,
  lesson: {
    kind: "review",
    day: i + 1,
    review: { units: [], vocabQuiz: [], wordTr: [], sentences: [], writing: null },
    speaking: {
      topic: t.topic,
      title: t.title,
      uzTitle: t.uzTitle,
      grammar: t.grammar,
      questions: t.questions,
      vocab: t.vocab,
      phrases: t.phrases,
      ...(t.ideas?.length ? { ideas: t.ideas } : {}),
      sample: t.sample,
      sampleAudio: null,
      sentenceWords: [0, 2, 4, 6].map((j) => t.vocab[j]).filter(Boolean),
      required: 20,
      minSeconds: t.minSeconds ?? 60,
    },
  },
}));

const { data: inserted, error: insErr } = await admin.from("assignments").insert(rows).select("id, title");
if (insErr) fail("darslarni qo'shish", insErr);
const byTitle = new Map(inserted.map((a) => [a.title, a.id]));
const { error: keyErr } = await admin
  .from("assignment_keys")
  .insert(rows.map((r) => ({ assignment_id: byTitle.get(r.title), key: { review: { vocabQuiz: [], wordTr: [] } } })));
if (keyErr) {
  await admin.from("assignments").delete().in("id", inserted.map((a) => a.id));
  fail("kalitlarni yozish (darslar qaytarib o'chirildi)", keyErr);
}
await admin.from("courses").update({ schedule_start: start }).eq("id", course.id).is("schedule_start", null);
console.log(`${course.name}: ${inserted.length} ta speaking darsi joylandi.`);
console.log(`Birinchisi: ${rows[0].title} — ${rows[0].publish_at}`);
console.log(`Oxirgisi:   ${rows.at(-1).title} — ${rows.at(-1).publish_at}`);
