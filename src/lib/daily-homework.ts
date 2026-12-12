import "server-only";
import { loadGroupShifts, shiftDates } from "@/lib/schedule";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * KUNLIK VAZIFA NAZORATI (asosiy va support o'qituvchi uchun).
 * Har bir guruh: hozir ochiq turgan vazifa (publish_at ≤ hozir < due_at) — kim topshirdi, kim yo'q, qancha vaqt qoldi;
 * hamda kechagi (yaqinda yopilgan) vazifa natijasi. Saytda hisobi yo'q a'zolar alohida ko'rsatiladi.
 */

export type DailyPerson = { memberId: string; studentId: string | null; name: string; phone: string | null };

/** Past natija: oxirgi 3 kunda uy vazifa yoki unit testdan LOW_PCT dan kam. */
export type LowScore = {
  memberId: string;
  studentId: string;
  name: string;
  what: string;
  pct: number;
  at: string;
  /** Necha balldan nechchi: "40 / 100 ball". */
  score?: string;
  /** Nega past: eng zaif bo'limlar, masalan "Listening (Part 3): 1/15 · jami 13/30 to'g'ri". */
  why?: string | null;
};
export const LOW_PCT = 60;

/**
 * AI xulosasidan ("Reading (Part 1): 3/5 · Listening (Part 3): 0/5 · … To'g'ri javoblar: 13/30.") sababni chiqaradi:
 * bir xil bo'limlar qo'shiladi, 60% dan past bo'limlar ko'rsatiladi, oxirida jami to'g'ri javoblar.
 */
export function lowReason(feedback: unknown): string | null {
  let fb = feedback as { summary?: string } | null;
  if (typeof feedback === "string") {
    try {
      fb = JSON.parse(feedback);
    } catch {
      return null;
    }
  }
  const summary = fb?.summary;
  if (!summary) return null;
  const parts = new Map<string, { a: number; b: number }>();
  for (const m of summary.matchAll(/([A-Za-z][^:·.]*?(?:\([^)]*\))?):\s*(\d+)\s*\/\s*(\d+)/g)) {
    const name = m[1].trim();
    if (/to.g.ri javoblar/i.test(name)) continue;
    const p = parts.get(name) ?? { a: 0, b: 0 };
    parts.set(name, { a: p.a + Number(m[2]), b: p.b + Number(m[3]) });
  }
  const weak = [...parts.entries()].filter(([, v]) => v.b && v.a / v.b < LOW_PCT / 100).map(([k, v]) => `${k}: ${v.a}/${v.b}`);
  const total = summary.match(/to.g.ri javoblar:\s*(\d+\s*\/\s*\d+)/i)?.[1]?.replace(/\s+/g, "");
  const out = [weak.length ? `Zaif: ${weak.join(", ")}` : "", total ? `jami ${total} to‘g‘ri` : ""].filter(Boolean).join(" · ");
  return out || summary.slice(0, 140);
}

export type DailyGroup = {
  groupId: string;
  groupName: string;
  teacherId: string | null;
  teacherName: string | null;
  /** Mas'ul support o'qituvchi (0023). */
  supportId: string | null;
  /** Barcha mas'ul supportlar (support_id + support2_id, 0024). */
  supportIds: string[];
  low: LowScore[];
  courseName: string | null;
  today: { id: string; title: string; dueAt: string; done: DailyPerson[]; notDone: DailyPerson[] } | null;
  yesterday: { title: string; done: number; total: number; missed: string[] } | null;
  noAccount: DailyPerson[];
};

export async function loadDailyHomework(now = Date.now()): Promise<DailyGroup[]> {
  const admin = createAdminClient();
  const [{ data: groups }, { data: members }, { data: teachers }, { data: courses }, shifts] = await Promise.all([
    admin.from("class_groups").select("id, name, course_id, teacher_id, support_id, support2_id, sort").order("sort"),
    admin.from("group_members").select("id, group_id, student_id, full_name, phone").eq("status", "approved"),
    admin.from("profiles").select("id, full_name").eq("role", "teacher"),
    admin.from("courses").select("id, name"),
    loadGroupShifts(),
  ]);
  // Keyinroq boshlangan guruhlar uchun vazifa sanalari suriladi — shuning uchun oyna kengroq olinadi.
  const maxShift = Math.max(0, ...shifts.values());
  const courseIds = [...new Set(((groups ?? []) as { course_id: string | null }[]).map((g) => g.course_id).filter((x): x is string => Boolean(x)))];
  const nowIso = new Date(now).toISOString();
  const { data: assignments } = courseIds.length
    ? await admin
        .from("assignments")
        .select("id, title, course_id, publish_at, due_at")
        .in("course_id", courseIds)
        .lte("publish_at", nowIso)
        .gte("due_at", new Date(now - 30 * 3_600_000 - maxShift).toISOString())
        .order("due_at")
    : { data: [] as never[] };
  type A = { id: string; title: string; course_id: string; publish_at: string; due_at: string };
  // Faqat kunlik vazifalar: sanasiz (o'z tezligida ishlanadigan, masalan speaking kursi) darslar kunlik nazoratga kirmaydi.
  const list = ((assignments ?? []) as A[]).filter((a) => Date.parse(a.due_at) - Date.parse(a.publish_at) <= 3 * 86_400_000);
  const ids = list.map((a) => a.id);
  const { data: subs } = ids.length ? await admin.from("submissions").select("assignment_id, student_id").in("assignment_id", ids) : { data: [] as never[] };

  // Past natijalar (oxirgi 3 kun): uy vazifa (o'qituvchi yoki AI bahosi) va pullik testlar.
  const since = new Date(now - 3 * 86_400_000).toISOString();
  const linkedIds = [...new Set(((members ?? []) as { student_id: string | null }[]).map((m) => m.student_id).filter((x): x is string => Boolean(x)))];
  const [{ data: recentSubs }, { data: recentTests }] = linkedIds.length
    ? await Promise.all([
        admin.from("submissions").select("student_id, submitted_at, ai_score, teacher_score, ai_feedback, teacher_comment, assignments(title, max_score)").in("student_id", linkedIds).gte("submitted_at", since),
        admin.from("test_attempts").select("student_id, submitted_at, score, max_score, paid_tests(title, course)").in("student_id", linkedIds).gte("submitted_at", since),
      ])
    : [{ data: [] as never[] }, { data: [] as never[] }];
  const lowByStudent = new Map<string, { what: string; pct: number; at: string; score: string; why: string | null }[]>();
  const fmt = (n: number) => String(Math.round(n * 10) / 10);
  const pushLow = (sid: string, what: string, got: number, max: number, at: string, why: string | null) => {
    const pct = (got / (max || 100)) * 100;
    if (pct >= LOW_PCT) return;
    const score = `${fmt(got)} / ${fmt(max || 100)} ball`;
    lowByStudent.set(sid, [...(lowByStudent.get(sid) ?? []), { what, pct: Math.round(pct), at, score, why }]);
  };
  for (const r of (recentSubs ?? []) as unknown as { student_id: string; submitted_at: string; ai_score: number | null; teacher_score: number | null; ai_feedback: unknown; teacher_comment: string | null; assignments: { title: string; max_score: number } | null }[]) {
    const v = r.teacher_score ?? r.ai_score;
    if (v == null || !r.assignments) continue;
    const why = r.teacher_score != null && r.teacher_comment ? `O‘qituvchi: ${r.teacher_comment.slice(0, 140)}` : lowReason(r.ai_feedback);
    pushLow(r.student_id, `Uy vazifa: ${r.assignments.title}`, Number(v), r.assignments.max_score || 100, r.submitted_at, why);
  }
  for (const r of (recentTests ?? []) as unknown as { student_id: string; submitted_at: string; score: number | null; max_score: number; paid_tests: { title: string; course: string } | null }[]) {
    if (r.score == null) continue;
    pushLow(r.student_id, `Test: ${r.paid_tests?.course ?? ""} ${r.paid_tests?.title ?? ""}`.trim(), Number(r.score), r.max_score || 100, r.submitted_at, null);
  }
  const done = new Set(((subs ?? []) as { assignment_id: string; student_id: string }[]).map((s) => `${s.assignment_id}:${s.student_id}`));
  const tName = new Map(((teachers ?? []) as { id: string; full_name: string }[]).map((t) => [t.id, t.full_name]));
  const cName = new Map(((courses ?? []) as { id: string; name: string }[]).map((c) => [c.id, c.name]));

  return ((groups ?? []) as { id: string; name: string; course_id: string | null; teacher_id: string | null; support_id: string | null; support2_id: string | null }[]).map((g) => {
    const ms = ((members ?? []) as { id: string; group_id: string; student_id: string | null; full_name: string; phone: string | null }[])
      .filter((m) => m.group_id === g.id)
      .map((m) => ({ memberId: m.id, studentId: m.student_id, name: m.full_name, phone: m.phone }))
      .sort((a, b) => a.name.localeCompare(b.name));
    const online = ms.filter((m) => m.studentId);
    const shift = shifts.get(g.id) ?? 0;
    const mine = list
      .filter((a) => a.course_id === g.course_id)
      .map((a) => shiftDates(a, shift))
      .filter((a) => Date.parse(a.publish_at) <= now && Date.parse(a.due_at) >= now - 30 * 3_600_000)
      .sort((x, y) => Date.parse(x.due_at) - Date.parse(y.due_at));
    const cur = mine.find((a) => Date.parse(a.due_at) > now) ?? null;
    const prev = [...mine].reverse().find((a) => Date.parse(a.due_at) <= now) ?? null;
    const low: LowScore[] = online
      .flatMap((m) => (lowByStudent.get(m.studentId!) ?? []).map((l) => ({ memberId: m.memberId, studentId: m.studentId!, name: m.name, ...l })))
      .sort((a, b) => a.pct - b.pct);
    return {
      groupId: g.id,
      groupName: g.name,
      teacherId: g.teacher_id,
      supportId: g.support_id,
      supportIds: [g.support_id, g.support2_id].filter((x): x is string => Boolean(x)),
      low,
      teacherName: g.teacher_id ? (tName.get(g.teacher_id) ?? null) : null,
      courseName: g.course_id ? (cName.get(g.course_id) ?? null) : null,
      today: cur
        ? {
            id: cur.id,
            title: cur.title,
            dueAt: cur.due_at,
            done: online.filter((m) => done.has(`${cur.id}:${m.studentId}`)),
            notDone: online.filter((m) => !done.has(`${cur.id}:${m.studentId}`)),
          }
        : null,
      yesterday: prev
        ? {
            title: prev.title,
            done: online.filter((m) => done.has(`${prev.id}:${m.studentId}`)).length,
            total: online.length,
            missed: online.filter((m) => !done.has(`${prev.id}:${m.studentId}`)).map((m) => m.name),
          }
        : null,
      noAccount: ms.filter((m) => !m.studentId),
    };
  });
}

/**
 * Ogohlantirish kerak bo'lgan guruhlar: muddatgacha `hours` soatdan kam qolgan va bajarmaganlar bor,
 * yoki oxirgi 24 soatda past natija olganlar bor.
 */
export function urgentGroups(list: DailyGroup[], now = Date.now(), hours = 4) {
  return list
    .map((g) => ({
      groupId: g.groupId,
      groupName: g.groupName,
      notDone: g.today && Date.parse(g.today.dueAt) - now < hours * 3_600_000 ? g.today.notDone.length : 0,
      dueAt: g.today?.dueAt ?? null,
      low: g.low.filter((l) => now - Date.parse(l.at) < 86_400_000).map((l) => `${l.name} — ${l.pct}%`),
    }))
    .filter((u) => u.notDone > 0 || u.low.length > 0);
}
