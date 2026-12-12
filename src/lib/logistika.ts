import "server-only";
import { SPEAKING_BUCKET } from "@/lib/config";
import { isSpeakingCourse } from "@/lib/courses";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * LOGISTIKA (faqat speaking) KURSLARI KO'RSATKICHI.
 * Bu darslar sanasiz — kunlik nazoratga kirmaydi, shuning uchun alohida:
 * har bir o'quvchi nechta darsni topshirdi, o'rtacha baho, nechta ovozli javob yozdi
 * (topshirilmagan, hali ishlanayotgan darslardagi yozuvlar ham), oxirgi faollik.
 */

const DAY = 86_400_000;

export type LogiStudent = {
  id: string;
  name: string;
  /** Topshirilgan darslar. */
  done: number;
  /** O'rtacha baho, % (baholanganlar bo'yicha). */
  avgPct: number | null;
  /** Baholanishi kutilayotgan (AI tekshirmoqda). */
  pending: number;
  /** Topshirilgan darslardagi ovozli javoblar. */
  recordings: number;
  /** Hali topshirilmagan darslarda yozib qo'ygan javoblari. */
  draftRecordings: number;
  /** Hozir ishlayotgan (yozuvi bor, topshirilmagan) dars. */
  working: { title: string; count: number; required: number } | null;
  /** Oxirgi topshirilgan dars. */
  lastDone: { title: string; pct: number | null; at: string } | null;
  lastSignIn: string | null;
  lastActivity: string | null;
  /** Past (60% dan kam) baholar soni. */
  low: number;
};

export type LogiCourse = {
  id: string;
  name: string;
  lessons: number;
  students: LogiStudent[];
  /** Saytda hisobi yo'q guruh a'zolari. */
  noAccount: string[];
};

export async function loadLogistika(now = Date.now()): Promise<LogiCourse[]> {
  const admin = createAdminClient();
  const { data: allCourses } = await admin.from("courses").select("id, name, sort_order").order("sort_order");
  const courses = ((allCourses ?? []) as { id: string; name: string }[]).filter((c) => isSpeakingCourse(c.name));
  if (!courses.length) return [];
  const cids = courses.map((c) => c.id);

  const [{ data: profs }, { data: groups }, { data: assignments }] = await Promise.all([
    admin.from("profiles").select("id, full_name, course_id").eq("role", "student").in("course_id", cids),
    admin.from("class_groups").select("id, course_id").in("course_id", cids),
    admin.from("assignments").select("id, title, course_id, max_score, lesson").in("course_id", cids).not("lesson", "is", null),
  ]);
  const gIds = ((groups ?? []) as { id: string; course_id: string }[]).map((g) => g.id);
  const gCourse = new Map(((groups ?? []) as { id: string; course_id: string }[]).map((g) => [g.id, g.course_id]));
  const { data: members } = gIds.length
    ? await admin.from("group_members").select("group_id, student_id, full_name").eq("status", "approved").in("group_id", gIds)
    : { data: [] as never[] };

  // O'quvchi → kurs (profil kursi yoki guruh kursi).
  const studentCourse = new Map<string, { courseId: string; name: string }>();
  for (const p of (profs ?? []) as { id: string; full_name: string; course_id: string }[]) studentCourse.set(p.id, { courseId: p.course_id, name: p.full_name });
  const noAccount = new Map<string, string[]>();
  for (const m of (members ?? []) as { group_id: string; student_id: string | null; full_name: string }[]) {
    const cid = gCourse.get(m.group_id)!;
    if (m.student_id) {
      if (!studentCourse.has(m.student_id)) studentCourse.set(m.student_id, { courseId: cid, name: m.full_name });
    } else noAccount.set(cid, [...(noAccount.get(cid) ?? []), m.full_name]);
  }
  const sids = [...studentCourse.keys()];

  type A = { id: string; title: string; course_id: string; max_score: number | null; lesson: { speaking?: { required?: number } } | null };
  const as = (assignments ?? []) as A[];
  const aById = new Map(as.map((a) => [a.id, a]));
  const aIds = as.map((a) => a.id);

  type S = { assignment_id: string; student_id: string; submitted_at: string; ai_status: string | null; ai_score: number | null; teacher_score: number | null; lesson_result: { speaking?: { count?: number } } | null };
  const subs: S[] = [];
  if (sids.length && aIds.length) {
    for (let i = 0; i < aIds.length; i += 100) {
      const { data } = await admin
        .from("submissions")
        .select("assignment_id, student_id, submitted_at, ai_status, ai_score, teacher_score, lesson_result")
        .in("assignment_id", aIds.slice(i, i + 100))
        .in("student_id", sids);
      subs.push(...((data ?? []) as S[]));
    }
  }

  // Kirish vaqti (auth).
  const signIn = new Map<string, string | null>();
  for (let page = 1; page <= 10; page++) {
    const { data } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    for (const u of data?.users ?? []) if (studentCourse.has(u.id)) signIn.set(u.id, u.last_sign_in_at ?? null);
    if ((data?.users.length ?? 0) < 1000) break;
  }

  // Topshirilmagan darslardagi yozuvlar: speaking/<o'quvchi>/<dars>/n.mp3
  const drafts = new Map<string, { assignmentId: string; count: number; at: string | null }[]>();
  await Promise.all(
    sids.map(async (sid) => {
      const { data: folders } = await admin.storage.from(SPEAKING_BUCKET).list(sid, { limit: 1000 });
      const list: { assignmentId: string; count: number; at: string | null }[] = [];
      for (const f of folders ?? []) {
        if (f.id || !aById.has(f.name)) continue; // faqat papkalar va logistika darslari
        const { data: files } = await admin.storage.from(SPEAKING_BUCKET).list(`${sid}/${f.name}`, { limit: 100 });
        const audio = (files ?? []).filter((x) => x.id && /\.(mp3|webm|m4a|ogg|wav)$/i.test(x.name));
        const at = audio.map((x) => x.updated_at ?? x.created_at).filter(Boolean).sort().at(-1) ?? null;
        if (audio.length) list.push({ assignmentId: f.name, count: audio.length, at });
      }
      drafts.set(sid, list);
    }),
  );

  const pctOf = (s: S) => {
    const v = s.teacher_score ?? s.ai_score;
    if (v == null) return null;
    return Math.round((Number(v) / (aById.get(s.assignment_id)?.max_score || 100)) * 100);
  };

  return courses.map((c) => {
    const students: LogiStudent[] = sids
      .filter((sid) => studentCourse.get(sid)!.courseId === c.id)
      .map((sid) => {
        const mine = subs.filter((s) => s.student_id === sid).sort((x, y) => Date.parse(x.submitted_at) - Date.parse(y.submitted_at));
        const submittedIds = new Set(mine.map((s) => s.assignment_id));
        const pcts = mine.map(pctOf).filter((x): x is number => x != null);
        const d = (drafts.get(sid) ?? []).filter((x) => !submittedIds.has(x.assignmentId));
        const work = [...d].sort((x, y) => (y.at ?? "").localeCompare(x.at ?? ""))[0];
        const last = mine.at(-1);
        const acts = [last?.submitted_at, work?.at, signIn.get(sid)].filter((x): x is string => Boolean(x)).sort();
        const wa = work ? aById.get(work.assignmentId) : null;
        return {
          id: sid,
          name: studentCourse.get(sid)!.name,
          done: mine.length,
          avgPct: pcts.length ? Math.round(pcts.reduce((t, x) => t + x, 0) / pcts.length) : null,
          pending: mine.filter((s) => s.teacher_score == null && s.ai_score == null).length,
          recordings: mine.reduce((t, s) => t + (s.lesson_result?.speaking?.count ?? 0), 0),
          draftRecordings: d.reduce((t, x) => t + x.count, 0),
          working: work && wa ? { title: wa.title, count: work.count, required: wa.lesson?.speaking?.required ?? 20 } : null,
          lastDone: last ? { title: aById.get(last.assignment_id)?.title ?? "", pct: pctOf(last), at: last.submitted_at } : null,
          lastSignIn: signIn.get(sid) ?? null,
          lastActivity: acts.at(-1) ?? null,
          low: pcts.filter((p) => p < 60).length,
        };
      })
      .sort((a, b) => b.done - a.done || (b.lastActivity ?? "").localeCompare(a.lastActivity ?? ""));
    return { id: c.id, name: c.name, lessons: as.filter((a) => a.course_id === c.id).length, students, noAccount: noAccount.get(c.id) ?? [] };
  });
}

/** "3 soat oldin", "2 kun oldin". */
export function ago(iso: string | null, now = Date.now()): string {
  if (!iso) return "hech qachon";
  const ms = now - Date.parse(iso);
  if (ms < 3_600_000) return `${Math.max(1, Math.round(ms / 60_000))} daqiqa oldin`;
  if (ms < DAY) return `${Math.round(ms / 3_600_000)} soat oldin`;
  return `${Math.round(ms / DAY)} kun oldin`;
}
