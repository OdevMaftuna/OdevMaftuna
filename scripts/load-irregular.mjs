/**
 * NOTO'G'RI FE'LLAR MASHQLARI: 4 ta mavzu (1–3, 4–6, 7–9, 10–13-guruhlar), har biri 100 mashq + 50 gap.
 *
 *   node --env-file=.env.local scripts/load-irregular.mjs
 *
 * Yashirin bo'lmagan HAR BIR kursga alohida qo'shiladi. Qayta ishga tushirsa yangilaydi (o'quvchi javoblari o'chmaydi).
 */
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const fail = (m, e) => {
  console.error(`Xato: ${m} — ${e?.message ?? e}`);
  process.exit(1);
};
const topics = JSON.parse(fs.readFileSync("materiallar/irregular/topics.json", "utf8"));
const { data: courses, error } = await admin.from("courses").select("id, name").eq("is_hidden", false).order("sort_order");
if (error) fail("kurslar", error);

for (const c of courses) {
  for (const [i, { key, ...t }] of topics.entries()) {
    const row = { course_id: c.id, unit: 99, sort_order: 900 + i, ...t };
    const { data, error: tErr } = await admin.from("practice_topics").upsert(row, { onConflict: "course_id,kind,code" }).select("id").single();
    if (tErr) fail(`${c.name} ${t.code}`, tErr);
    const { error: kErr } = await admin.from("practice_keys").upsert({ topic_id: data.id, key });
    if (kErr) fail(`${c.name} ${t.code} kalit`, kErr);
  }
  console.log(`${c.name}: ${topics.length} ta mavzu`);
}
