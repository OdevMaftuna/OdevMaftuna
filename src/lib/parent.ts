import "server-only";
import { randomBytes } from "node:crypto";
import { tashkentDate } from "@/lib/daily-history";
import { LEVEL_INFO } from "@/lib/practice/data";
import { loadGroupShifts, shiftDates } from "@/lib/schedule";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * OTA-ONA SAHIFASI (0026). Har bir o'quvchiga bitta maxsus havola: /ota-ona/<token>.
 * Ota-ona parolsiz kiradi va farzandining bugungi vazifasi, oxirgi 7 kun, oylik natija
 * va saytga oxirgi kirishini ko'radi. Ma'lumot faqat server orqali (service role) o'qiladi.
 */

const DAY = 86_400_000;

/** O'quvchining ota-ona havolasi tokeni: bo'lsa — o'sha, bo'lmasa yangisi yaratiladi. */
export async function ensureParentToken(studentId: string, createdBy: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data: cur } = await admin.from("parent_links").select("token").eq("student_id", studentId).maybeSingle();
  if (cur?.token) return cur.token as string;
  const token = randomBytes(18).toString("base64url");
  const { error } = await admin.from("parent_links").insert({ token, student_id: studentId, created_by: createdBy });
  if (error) {
    // Bir vaqtda ikki marta bosilgan bo'lsa — birinchisini qaytaramiz.
    const { data: again } = await admin.from("parent_links").select("token").eq("student_id", studentId).maybeSingle();
    return (again?.token as string | undefined) ?? null;
  }
  return token;
}

/** Eski havolani bekor qilib, yangisini beradi (havola begona qo'lga tushsa). */
export async function renewParentToken(studentId: string, createdBy: string): Promise<string | null> {
  await createAdminClient().from("parent_links").delete().eq("student_id", studentId);
  return ensureParentToken(studentId, createdBy);
}

export type ParentDay = {
  date: string;
  title: string;
  status: "done" | "late" | "missed" | "open";
  pct: number | null;
  /** Avtomatik tekshiriladigan savollar: to'g'ri / jami (xatolar = jami − to'g'ri). */
  correct: number | null;
  total: number | null;
};

export type ParentCourse = { name: string; level: string | null; text: string | null; lessons: number; levels?: string[] };

/** Davr (hafta yoki oy): vazifalar + shu davrda ishlangan mashq mavzulari soni. */
export type ParentWeek = { start: string; total: number; done: number; avg: number | null; acc: number | null; gram: number; vocab: number; other: number };
export type SkillGrowth = { label: string; items: number; first: number | null; best: number | null };

export type UnitTopic = { code: string; title: string; titleUz: string; status: "mastered" | "done" | "started" | "todo"; pct: number | null; tries: number };
export type UnitKind = "grammar" | "vocab" | "phrasal" | "reading";
export type UnitRow = { unit: number } & Record<UnitKind, UnitTopic[]>;
/** Guruh kursidagi unitlar: har bir grammatika / lug'at mavzusi bo'yicha holat. */
export type GroupUnits = {
  groups: string[];
  course: string;
  level: string | null;
  /** Kunlik vazifalar hozir qaysi unitda (sarlavhadagi "Unit N" dan). */
  currentUnit: number | null;
  units: UnitRow[];
  totals: Record<UnitKind, { done: number; mastered: number; total: number }>;
};

export type ParentProgress = {
  /** Oxirgi 8 hafta (eskisi birinchi): bajarilgan vazifalar, o'rtacha baho, test aniqligi. */
  weeks: ParentWeek[];
  /** Oxirgi 6 oy (kalendar oylari, eskisi birinchi). start = "YYYY-MM". */
  months: ParentWeek[];
  units: GroupUnits[];
  /** Oxirgi 14 kun va undan oldingi 14 kun o'rtacha bahosi. */
  trend: { prev: number | null; cur: number | null };
  /** Mashqlar va writing: birinchi urinish → eng yaxshi natija (foizda). */
  skills: SkillGrowth[];
  /** Kurs bo'yicha yo'l: topshirilgan darslar / kursdagi hamma darslar. */
  path: { course: string; level: string | null; done: number; total: number }[];
};

export type ParentReport = {
  name: string;
  groups: { name: string; teacher: string | null }[];
  today: { title: string; status: "done" | "late" | "waiting" | "missed"; pct: number | null; dueAt: string; correct: number | null; total: number | null } | null;
  /** Oxirgi 30 kundagi hamma kunlik vazifalar (yangisi birinchi). */
  week: ParentDay[];
  courses: ParentCourse[];
  month: { total: number; done: number; late: number; missed: number; avg: number | null; acc: number | null };
  /** O'z tezligida ishlanadigan (sanasiz) darslar, masalan speaking: topshirilgan / jami. */
  selfPaced: { done: number; total: number } | null;
  lastActive: string | null;
  progress: ParentProgress;
  /** Hisoblangan payt (sahifa shu vaqtga nisbatan "… oldin" deb yozadi). */
  now: number;
};

export async function loadParentReport(token: string): Promise<ParentReport | null> {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const admin = createAdminClient();
  const { data: link } = await admin.from("parent_links").select("student_id").eq("token", token).maybeSingle();
  if (!link) return null;
  const studentId = link.student_id as string;
  const now = Date.now();

  const [{ data: profile }, { data: members }, shifts, { data: u }] = await Promise.all([
    admin.from("profiles").select("full_name, course_id").eq("id", studentId).maybeSingle(),
    admin.from("group_members").select("group_id, class_groups(id, name, course_id, teacher_id)").eq("student_id", studentId).eq("status", "approved"),
    loadGroupShifts(),
    admin.auth.admin.getUserById(studentId),
  ]);
  if (!profile) return null;
  type G = { id: string; name: string; course_id: string | null; teacher_id: string | null };
  const groups = ((members ?? []) as unknown as { class_groups: G | null }[]).map((m) => m.class_groups).filter((g): g is G => Boolean(g));
  const teacherIds = [...new Set(groups.map((g) => g.teacher_id).filter((x): x is string => Boolean(x)))];
  const { data: teachers } = teacherIds.length ? await admin.from("profiles").select("id, full_name").in("id", teacherIds) : { data: [] };
  const tName = new Map(((teachers ?? []) as { id: string; full_name: string }[]).map((t) => [t.id, t.full_name]));

  // Kurs → siljish (guruh boshlanish sanasi). Guruh bo'lmasa — profildagi kurs, siljishsiz.
  const courseShift = new Map<string, number>();
  for (const g of groups) if (g.course_id && !courseShift.has(g.course_id)) courseShift.set(g.course_id, shifts.get(g.id) ?? 0);
  if (!courseShift.size && profile.course_id) courseShift.set(profile.course_id as string, 0);
  const courseIds = [...courseShift.keys()];

  type A = { id: string; title: string; course_id: string; publish_at: string; due_at: string; max_score: number | null };
  const maxShift = Math.max(0, ...courseShift.values());
  const { data: aRaw } = courseIds.length
    ? await admin
        .from("assignments")
        .select("id, title, course_id, publish_at, due_at, max_score")
        .in("course_id", courseIds)
        .gte("due_at", new Date(now - 190 * DAY - maxShift).toISOString())
        .order("due_at")
        .limit(2000)
    : { data: [] };
  const all = ((aRaw ?? []) as A[]).map((a) => shiftDates(a, courseShift.get(a.course_id) ?? 0)).filter((a) => Date.parse(a.publish_at) <= now);
  const isDaily = (a: A) => Date.parse(a.due_at) - Date.parse(a.publish_at) <= 3 * DAY;
  const daily = all.filter(isDaily);
  const selfPacedList = ((aRaw ?? []) as A[]).filter((a) => !isDaily(a));

  const ids = [...new Set([...daily.map((a) => a.id), ...selfPacedList.map((a) => a.id)])];
  type Part = { correct?: number; total?: number } | undefined;
  type S = { assignment_id: string; submitted_at: string | null; ai_score: number | null; teacher_score: number | null; lesson_result: { auto?: Part; listening?: Part } | null };
  const subs: S[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await admin
      .from("submissions")
      .select("assignment_id, submitted_at, ai_score, teacher_score, lesson_result")
      .eq("student_id", studentId)
      .in("assignment_id", ids.slice(i, i + 200));
    subs.push(...((data ?? []) as S[]));
  }
  const subBy = new Map(subs.map((s) => [s.assignment_id, s]));
  const pctOf = (a: A) => {
    const s = subBy.get(a.id);
    const v = s ? (s.teacher_score ?? s.ai_score) : null;
    return v == null ? null : Math.round((Number(v) / (a.max_score || 100)) * 100);
  };
  /** Test savollari: to'g'ri / jami (reading/takrorlash testi + listening). */
  const counts = (a: A): { correct: number | null; total: number | null } => {
    const r = subBy.get(a.id)?.lesson_result;
    const parts = [r?.auto, r?.listening].filter((x): x is { correct?: number; total?: number } => Boolean(x && x.total));
    if (!parts.length) return { correct: null, total: null };
    return { correct: parts.reduce((t, x) => t + (x.correct ?? 0), 0), total: parts.reduce((t, x) => t + (x.total ?? 0), 0) };
  };
  const statusOf = (a: A): ParentDay["status"] => {
    const s = subBy.get(a.id);
    if (s) return s.submitted_at && Date.parse(s.submitted_at) > Date.parse(a.due_at) ? "late" : "done";
    return Date.parse(a.due_at) > now ? "open" : "missed";
  };

  // Bugun: hozir ochiq vazifa, bo'lmasa muddati bugun tugagani.
  const today = tashkentDate(now);
  const cur = daily.find((a) => Date.parse(a.due_at) > now) ?? [...daily].reverse().find((a) => tashkentDate(Date.parse(a.due_at)) === today) ?? null;
  const todayInfo = cur
    ? (() => {
        const st = statusOf(cur);
        return { title: cur.title, status: st === "open" ? ("waiting" as const) : st, pct: pctOf(cur), dueAt: cur.due_at, ...counts(cur) };
      })()
    : null;

  const closed = daily.filter((a) => Date.parse(a.due_at) <= now);
  const week = closed
    .filter((a) => Date.parse(a.due_at) >= now - 30 * DAY)
    .map((a) => ({ date: tashkentDate(Date.parse(a.due_at)), title: a.title, status: statusOf(a), pct: pctOf(a), ...counts(a) }))
    .reverse();

  // Markaz kurslari (ota-onalarga namoyish): yashirin bo'lmaganlari, Logistika darajalari bitta qatorda.
  const { data: cRaw } = await admin.from("courses").select("id, name, is_hidden").eq("is_hidden", false).order("sort_order");
  const cList = (cRaw ?? []) as { id: string; name: string }[];
  const lessonsOf = new Map<string, number>(
    await Promise.all(
      cList.map(async (c) => {
        const { count } = await admin.from("assignments").select("id", { count: "exact", head: true }).eq("course_id", c.id);
        return [c.id, count ?? 0] as const;
      }),
    ),
  );
  const courses: ParentCourse[] = [];
  for (const c of cList) {
    const fam = c.name.startsWith("Logistika ") ? "Logistika" : null;
    if (fam) {
      const ex = courses.find((x) => x.name === "Logistika (speaking)");
      const lvl = c.name.slice(fam.length + 1);
      if (ex) {
        ex.levels!.push(lvl);
        ex.lessons += lessonsOf.get(c.id) ?? 0;
      } else courses.push({ name: "Logistika (speaking)", level: null, text: "Ish uchun ingliz tilida gapirish: har kuni mavzu, ovozli javoblar, namuna javob", lessons: lessonsOf.get(c.id) ?? 0, levels: [lvl] });
      continue;
    }
    const info = LEVEL_INFO[c.name];
    courses.push({ name: c.name, level: info?.level ?? null, text: info?.text ?? null, lessons: lessonsOf.get(c.id) ?? 0 });
  }
  const monthList = closed.filter((a) => Date.parse(a.due_at) >= now - 30 * DAY);
  const mPcts = monthList.map(pctOf).filter((x): x is number => x != null);
  const month = {
    total: monthList.length,
    done: monthList.filter((a) => statusOf(a) === "done").length,
    late: monthList.filter((a) => statusOf(a) === "late").length,
    missed: monthList.filter((a) => statusOf(a) === "missed").length,
    avg: mPcts.length ? Math.round(mPcts.reduce((t, x) => t + x, 0) / mPcts.length) : null,
    acc: (() => {
      const c = monthList.map(counts).filter((x) => x.total);
      const ct = c.reduce((t, x) => t + (x.total ?? 0), 0);
      return ct ? Math.round((c.reduce((t, x) => t + (x.correct ?? 0), 0) / ct) * 100) : null;
    })(),
  };

  // Oxirgi faollik: kirish, topshiriq yoki mashq — eng kechi.
  const [{ data: lastSub }, { data: lastPrac }] = await Promise.all([
    admin.from("submissions").select("submitted_at").eq("student_id", studentId).order("submitted_at", { ascending: false }).limit(1).maybeSingle(),
    admin.from("practice_attempts").select("updated_at").eq("student_id", studentId).order("updated_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const times = [u?.user?.last_sign_in_at, lastSub?.submitted_at, lastPrac?.updated_at].filter((x): x is string => Boolean(x));
  const lastActive = times.length ? times.reduce((a, b) => (Date.parse(a) > Date.parse(b) ? a : b)) : null;

  // ---------- O'SISH: haftalar, trend, ko'nikmalar, kurs yo'li ----------
  const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((t, x) => t + x, 0) / xs.length) : null);

  // Mashq urinishlari (grammatika / lug'at / phrasal / reading) va guruh kursidagi mavzular.
  type AT = { topic_id: string; best_score: number | null; total: number | null; checked_count: number; history: { at?: string }[] | null; practice_topics: { kind: string } | null };
  type TP = { id: string; course_id: string; kind: string; unit: number; code: string; title: string; title_uz: string };
  const [{ data: atRaw }, { data: tRaw }, { data: cnRaw }] = await Promise.all([
    admin.from("practice_attempts").select("topic_id, best_score, total, checked_count, history, practice_topics(kind)").eq("student_id", studentId).limit(5000),
    courseIds.length
      ? admin.from("practice_topics").select("id, course_id, kind, unit, code, title, title_uz").in("course_id", courseIds).eq("published", true).order("sort_order").limit(3000)
      : Promise.resolve({ data: [] as TP[] }),
    courseIds.length ? admin.from("courses").select("id, name").in("id", courseIds) : Promise.resolve({ data: [] as { id: string; name: string }[] }),
  ]);
  const atList = (atRaw ?? []) as unknown as AT[];
  /** Shu vaqt oralig'ida tekshirilgan mavzular soni (har mavzu bir marta). */
  const practiceWhere = (inside: (t: number) => boolean) => {
    const seen = { gram: new Set<string>(), vocab: new Set<string>(), other: new Set<string>() };
    for (const a of atList) {
      const k = a.practice_topics?.kind ?? "grammar";
      const bucket = k === "grammar" ? seen.gram : k === "vocab" ? seen.vocab : seen.other;
      for (const h of Array.isArray(a.history) ? a.history : []) {
        const t = h?.at ? Date.parse(h.at) : NaN;
        if (Number.isFinite(t) && inside(t)) bucket.add(a.topic_id);
      }
    }
    return { gram: seen.gram.size, vocab: seen.vocab.size, other: seen.other.size };
  };
  const periodStat = (list: A[], start: string, inside: (t: number) => boolean): ParentWeek => {
    const p = list.map(pctOf).filter((x): x is number => x != null);
    const c = list.map(counts).filter((x) => x.total);
    const ct = c.reduce((t, x) => t + (x.total ?? 0), 0);
    return {
      start,
      total: list.length,
      done: list.filter((a) => statusOf(a) !== "missed").length,
      avg: p.length ? Math.round(p.reduce((t, x) => t + x, 0) / p.length) : null,
      acc: ct ? Math.round((c.reduce((t, x) => t + (x.correct ?? 0), 0) / ct) * 100) : null,
      ...practiceWhere(inside),
    };
  };
  const empty = (w: ParentWeek) => !w.total && !w.gram && !w.vocab && !w.other;

  const weeks: ParentWeek[] = [];
  for (let i = 7; i >= 0; i--) {
    const to = now - i * 7 * DAY;
    const from = to - 7 * DAY;
    const inside = (t: number) => t > from && t <= to;
    weeks.push(periodStat(closed.filter((a) => inside(Date.parse(a.due_at))), tashkentDate(from + DAY), inside));
  }
  // Guruh boshlanishidan oldingi bo'sh haftalarni grafikka chiqarmaymiz.
  while (weeks.length > 1 && empty(weeks[0])) weeks.shift();

  // Oylar: Toshkent vaqti bo'yicha kalendar oylari, oxirgi 6 tasi.
  const ym = (t: number) => tashkentDate(t).slice(0, 7);
  const monthKeys: string[] = [];
  {
    let [yy, mm] = ym(now).split("-").map(Number);
    for (let i = 0; i < 6; i++) {
      monthKeys.unshift(`${yy}-${String(mm).padStart(2, "0")}`);
      mm -= 1;
      if (!mm) {
        mm = 12;
        yy -= 1;
      }
    }
  }
  const months = monthKeys.map((k) => periodStat(closed.filter((a) => ym(Date.parse(a.due_at)) === k), k, (t) => t <= now && ym(t) === k));
  while (months.length > 1 && empty(months[0])) months.shift();

  // Unitlar: har bir guruh kursi bo'yicha grammatika va lug'at mavzulari holati.
  const byTopic = new Map<string, { best: number; total: number; tries: number }>();
  for (const a of atList) {
    const t = byTopic.get(a.topic_id) ?? { best: 0, total: 0, tries: 0 };
    if (a.checked_count > 0 && a.total) {
      t.best += Math.min(a.best_score ?? 0, a.total);
      t.total += a.total;
      t.tries += a.checked_count;
    }
    byTopic.set(a.topic_id, t);
  }
  const unitOf = (title: string) => {
    const m = /Unit\s*(\d+)/i.exec(title);
    return m ? Number(m[1]) : null;
  };
  const courseNames = new Map(((cnRaw ?? []) as { id: string; name: string }[]).map((c) => [c.id, c.name]));
  const topicList = (tRaw ?? []) as TP[];
  const KINDS: UnitKind[] = ["grammar", "vocab", "phrasal", "reading"];
  const units: GroupUnits[] = courseIds
    .filter((id) => topicList.some((t) => t.course_id === id))
    .map((id) => {
      const rows = new Map<number, UnitRow>();
      const totals = Object.fromEntries(KINDS.map((k) => [k, { done: 0, mastered: 0, total: 0 }])) as GroupUnits["totals"];
      for (const t of topicList) {
        if (t.course_id !== id || !KINDS.includes(t.kind as UnitKind)) continue;
        const kind = t.kind as UnitKind;
        const s = byTopic.get(t.id);
        const pct = s?.total ? Math.round((s.best / s.total) * 100) : null;
        const status: UnitTopic["status"] = pct == null ? (s ? "started" : "todo") : pct >= 80 ? "mastered" : "done";
        const row = rows.get(t.unit) ?? { unit: t.unit, grammar: [], vocab: [], phrasal: [], reading: [] };
        row[kind].push({ code: t.code, title: t.title, titleUz: t.title_uz, status, pct, tries: s?.tries ?? 0 });
        rows.set(t.unit, row);
        totals[kind].total += 1;
        if (pct != null) totals[kind].done += 1;
        if (status === "mastered") totals[kind].mastered += 1;
      }
      const lastWithUnit = [...daily].reverse().find((a) => a.course_id === id && unitOf(a.title) != null);
      const name = courseNames.get(id) ?? "Kurs";
      return {
        groups: groups.filter((g) => g.course_id === id).map((g) => g.name),
        course: name,
        level: LEVEL_INFO[name]?.level ?? null,
        currentUnit: lastWithUnit ? unitOf(lastWithUnit.title) : null,
        units: [...rows.values()].sort((a, b) => a.unit - b.unit),
        totals,
      };
    });
  const avgIn = (from: number, to: number) => {
    // Bajarilmagan vazifa 0% hisoblanadi — o'sish halol ko'rinsin.
    const vals = closed
      .filter((a) => Date.parse(a.due_at) > from && Date.parse(a.due_at) <= to)
      .map((a) => (statusOf(a) === "missed" ? 0 : pctOf(a)))
      .filter((x): x is number => x != null);
    return avg(vals);
  };
  const trend = { prev: avgIn(now - 28 * DAY, now - 14 * DAY), cur: avgIn(now - 14 * DAY, now) };

  const [{ data: pRaw }, { data: wRaw }, { data: allSubs }] = await Promise.all([
    admin.from("practice_attempts").select("history, best_score, total, checked_count, practice_topics(kind)").eq("student_id", studentId).gt("checked_count", 0),
    admin.from("writing_attempts").select("history, score, checked_count").eq("student_id", studentId).gt("checked_count", 0),
    admin.from("submissions").select("assignment_id, assignments!inner(course_id)").eq("student_id", studentId).limit(5000),
  ]);
  const KIND: Record<string, string> = { grammar: "Grammatika", vocab: "Lug‘at", phrasal: "Phrasal verbs", reading: "Reading" };
  const skills: SkillGrowth[] = [];
  type PA = { history: { score?: number; total?: number }[] | null; best_score: number | null; total: number | null; practice_topics: { kind: string } | null };
  const byKind = new Map<string, { first: number[]; best: number[] }>();
  for (const a of (pRaw ?? []) as unknown as PA[]) {
    const kind = a.practice_topics?.kind ?? "grammar";
    const h = Array.isArray(a.history) ? a.history : [];
    const tot = h[0]?.total || a.total || 0;
    if (!tot) continue;
    const b = byKind.get(kind) ?? { first: [], best: [] };
    b.first.push(((h[0]?.score ?? a.best_score ?? 0) / tot) * 100);
    b.best.push(((a.best_score ?? h[0]?.score ?? 0) / (a.total || tot)) * 100);
    byKind.set(kind, b);
  }
  for (const k of ["grammar", "vocab", "phrasal", "reading"]) {
    const b = byKind.get(k);
    if (b) skills.push({ label: KIND[k], items: b.first.length, first: avg(b.first), best: avg(b.best) });
  }
  type WA = { history: { score?: number }[] | null; score: number | null };
  const wl = (wRaw ?? []) as WA[];
  if (wl.length) {
    const first = wl.map((w) => (Array.isArray(w.history) && w.history[0]?.score != null ? Number(w.history[0].score) : Number(w.score ?? 0)) * 10);
    const best = wl.map((w) => Math.max(Number(w.score ?? 0), ...(Array.isArray(w.history) ? w.history.map((x) => Number(x.score ?? 0)) : [])) * 10);
    skills.push({ label: "Writing (xat yozish)", items: wl.length, first: avg(first), best: avg(best) });
  }

  const doneByCourse = new Map<string, number>();
  for (const s of (allSubs ?? []) as unknown as { assignments: { course_id: string } | null }[]) {
    const c = s.assignments?.course_id;
    if (c) doneByCourse.set(c, (doneByCourse.get(c) ?? 0) + 1);
  }
  const cName = new Map(cList.map((c) => [c.id, c.name]));
  const path = courseIds
    .filter((id) => cName.has(id) && (lessonsOf.get(id) ?? 0) > 0)
    .map((id) => {
      const name = cName.get(id)!;
      return { course: name, level: LEVEL_INFO[name]?.level ?? null, done: Math.min(doneByCourse.get(id) ?? 0, lessonsOf.get(id) ?? 0), total: lessonsOf.get(id) ?? 0 };
    });

  return {
    name: (profile.full_name as string) || "O‘quvchi",
    groups: groups.map((g) => ({ name: g.name, teacher: g.teacher_id ? (tName.get(g.teacher_id) ?? null) : null })),
    today: todayInfo,
    week,
    courses,
    month,
    selfPaced: selfPacedList.length ? { done: selfPacedList.filter((a) => subBy.has(a.id)).length, total: selfPacedList.length } : null,
    lastActive,
    progress: { weeks, months, units, trend, skills, path },
    now,
  };
}
