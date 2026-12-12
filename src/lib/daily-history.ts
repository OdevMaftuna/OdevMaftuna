import "server-only";
import { loadGroupShifts, shiftDates } from "@/lib/schedule";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * KUNLIK NAZORAT TARIXI (asosiy va support o'qituvchi uchun).
 * Tanlangan davr (bugun / kecha / 7 kun / 30 kun) bo'yicha har bir guruhning har kungi vazifasi:
 * kim vaqtida topshirdi, kim kech topshirdi, kim umuman topshirmadi, bahosi qancha.
 * Kun — vazifa berilgan (publish_at, guruh siljishi bilan) Toshkent sanasi.
 */

const TZ = "Asia/Tashkent";
const DAY = 86_400_000;

/** Toshkent bo'yicha sana: "2026-12-08". */
export const tashkentDate = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(ms));

export type CellStatus = "done" | "late" | "missed" | "open";
export type HistoryCell = { status: CellStatus; pct: number | null };

export type HistoryDay = {
  assignmentId: string;
  title: string;
  /** Toshkent sanasi (muddat kuni). */
  date: string;
  dueAt: string;
  /** Muddat hali tugamagan. */
  open: boolean;
  done: number;
  late: number;
  total: number;
};

export type HistoryStudent = {
  memberId: string;
  studentId: string;
  name: string;
  /** assignmentId → katak. */
  cells: Record<string, HistoryCell>;
  done: number;
  late: number;
  missed: number;
  /** Muddati tugagan vazifalar soni (ochiq vazifa hisobga kirmaydi). */
  closed: number;
  avgPct: number | null;
};

export type HistoryGroup = {
  groupId: string;
  groupName: string;
  teacherId: string | null;
  teacherName: string | null;
  supportIds: string[];
  courseName: string | null;
  days: HistoryDay[];
  students: HistoryStudent[];
  noAccount: string[];
  /** Muddati tugagan vazifalar bo'yicha: topshirgan (vaqtida + kech) / jami. */
  submitted: number;
  expected: number;
};

export type HistoryRange = "bugun" | "kecha" | "7" | "30";
export const RANGES: { key: HistoryRange; label: string }[] = [
  { key: "bugun", label: "Bugun" },
  { key: "kecha", label: "Kecha" },
  { key: "7", label: "7 kun" },
  { key: "30", label: "30 kun" },
];

/** Davr chegaralari — Toshkent sanalari (ikkala chet kiradi). */
export function rangeDates(range: HistoryRange, now = Date.now()): { from: string; to: string } {
  const today = tashkentDate(now);
  if (range === "bugun") return { from: today, to: today };
  if (range === "kecha") {
    const y = tashkentDate(now - DAY);
    return { from: y, to: y };
  }
  const n = range === "30" ? 30 : 7;
  return { from: tashkentDate(now - (n - 1) * DAY), to: today };
}

/** Supabase bir so'rovda 1000 qatordan ko'p bermaydi — sahifalab olamiz. */
async function fetchAll<T>(make: (from: number, to: number) => PromiseLike<{ data: T[] | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < 50; i++) {
    const { data } = await make(i * 1000, i * 1000 + 999);
    const rows = data ?? [];
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}

export async function loadDailyHistory(range: HistoryRange, now = Date.now()): Promise<{ from: string; to: string; groups: HistoryGroup[] }> {
  const admin = createAdminClient();
  const { from, to } = rangeDates(range, now);
  const [{ data: groups }, members, { data: teachers }, { data: courses }, shifts] = await Promise.all([
    admin.from("class_groups").select("id, name, course_id, teacher_id, support_id, support2_id, sort").order("sort"),
    fetchAll<{ id: string; group_id: string; student_id: string | null; full_name: string }>((a, b) =>
      admin.from("group_members").select("id, group_id, student_id, full_name").eq("status", "approved").range(a, b),
    ),
    admin.from("profiles").select("id, full_name").eq("role", "teacher"),
    admin.from("courses").select("id, name"),
    loadGroupShifts(),
  ]);
  type G = { id: string; name: string; course_id: string | null; teacher_id: string | null; support_id: string | null; support2_id: string | null };
  const gl = (groups ?? []) as G[];
  const maxShift = Math.max(0, ...shifts.values());
  const courseIds = [...new Set(gl.map((g) => g.course_id).filter((x): x is string => Boolean(x)))];

  // Oyna: davr boshidan 1 kun oldin (vaqt mintaqasi zaxirasi) va guruh siljishi.
  const fromMs = Date.parse(`${from}T00:00:00+05:00`) - DAY - maxShift;
  const toMs = Date.parse(`${to}T23:59:59+05:00`) + DAY;
  type A = { id: string; title: string; course_id: string; publish_at: string; due_at: string; max_score: number | null };
  const assignments = courseIds.length
    ? await fetchAll<A>((a, b) =>
        admin
          .from("assignments")
          .select("id, title, course_id, publish_at, due_at, max_score")
          .in("course_id", courseIds)
          .gte("due_at", new Date(fromMs).toISOString())
          .lte("due_at", new Date(toMs).toISOString())
          .order("due_at")
          .range(a, b),
      )
    : [];
  const ids = assignments.map((a) => a.id);
  type S = { assignment_id: string; student_id: string; submitted_at: string | null; ai_score: number | null; teacher_score: number | null };
  const subs: S[] = [];
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    subs.push(
      ...(await fetchAll<S>((a, b) =>
        admin.from("submissions").select("assignment_id, student_id, submitted_at, ai_score, teacher_score").in("assignment_id", chunk).range(a, b),
      )),
    );
  }
  const subBy = new Map(subs.map((s) => [`${s.assignment_id}:${s.student_id}`, s]));
  const tName = new Map(((teachers ?? []) as { id: string; full_name: string }[]).map((t) => [t.id, t.full_name]));
  const cName = new Map(((courses ?? []) as { id: string; name: string }[]).map((c) => [c.id, c.name]));

  const result = gl.map((g): HistoryGroup => {
    const ms = members
      .filter((m) => m.group_id === g.id)
      .map((m) => ({ memberId: m.id, studentId: m.student_id, name: m.full_name }))
      .sort((a, b) => a.name.localeCompare(b.name));
    const online = ms.filter((m): m is { memberId: string; studentId: string; name: string } => Boolean(m.studentId));
    const shift = shifts.get(g.id) ?? 0;
    const mine = assignments
      .filter((a) => a.course_id === g.course_id)
      .map((a) => shiftDates(a, shift))
      .filter((a) => Date.parse(a.publish_at) <= now)
      // Kun — vazifa BERILGAN (ochilgan) Toshkent sanasi: "12-dekabr vazifasi" o'qituvchi tushunadigan ma'noda.
      // (Avval muddat kuni olinardi: ertalab yopiladigan kechagi vazifa "bugun" ko'rinib, bosh sahifa bilan chalkashardi.)
      .map((a) => ({ ...a, date: tashkentDate(Date.parse(a.publish_at)) }))
      .filter((a) => a.date >= from && a.date <= to)
      .sort((x, y) => Date.parse(x.due_at) - Date.parse(y.due_at));

    const students: HistoryStudent[] = online.map((m) => ({ ...m, cells: {}, done: 0, late: 0, missed: 0, closed: 0, avgPct: null }));
    const pctSum = new Map<string, { s: number; n: number }>();
    const days: HistoryDay[] = mine.map((a) => {
      const due = Date.parse(a.due_at);
      const open = due > now;
      let done = 0;
      let late = 0;
      for (const st of students) {
        const s = subBy.get(`${a.id}:${st.studentId}`);
        const score = s ? (s.teacher_score ?? s.ai_score) : null;
        const pct = s && score != null ? Math.round((Number(score) / (a.max_score || 100)) * 100) : null;
        let status: CellStatus;
        if (s) status = s.submitted_at && Date.parse(s.submitted_at) > due ? "late" : "done";
        else status = open ? "open" : "missed";
        st.cells[a.id] = { status, pct };
        if (status === "done") {
          done++;
          st.done++;
        }
        if (status === "late") {
          late++;
          st.late++;
        }
        if (status === "missed") st.missed++;
        if (!open) st.closed++;
        if (pct != null) {
          const p = pctSum.get(st.studentId) ?? { s: 0, n: 0 };
          pctSum.set(st.studentId, { s: p.s + pct, n: p.n + 1 });
        }
      }
      return { assignmentId: a.id, title: a.title, date: a.date, dueAt: a.due_at, open, done, late, total: students.length };
    });
    for (const st of students) {
      const p = pctSum.get(st.studentId);
      st.avgPct = p ? Math.round(p.s / p.n) : null;
    }
    const closedDays = days.filter((d) => !d.open);
    return {
      groupId: g.id,
      groupName: g.name,
      teacherId: g.teacher_id,
      teacherName: g.teacher_id ? (tName.get(g.teacher_id) ?? null) : null,
      supportIds: [g.support_id, g.support2_id].filter((x): x is string => Boolean(x)),
      courseName: g.course_id ? (cName.get(g.course_id) ?? null) : null,
      days,
      students,
      noAccount: ms.filter((m) => !m.studentId).map((m) => m.name),
      submitted: closedDays.reduce((t, d) => t + d.done + d.late, 0),
      expected: closedDays.reduce((t, d) => t + d.total, 0),
    };
  });
  return { from, to, groups: result };
}
