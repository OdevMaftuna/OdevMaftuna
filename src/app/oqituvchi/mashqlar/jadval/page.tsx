import type { Metadata } from "next";
import Link from "next/link";
import { requireTeacher } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupportTeacher } from "@/lib/support";
import type { TopicKind } from "@/lib/practice/data";

export const metadata: Metadata = { title: "Mashqlar — umumiy jadval" };

/**
 * MASHQLAR UMUMIY JADVALI: guruh bo'yicha qatorda o'quvchilar, ustunda mashqlar (unit bo'yicha).
 * Har bir katakda — eng yaxshi natija (%). Har bir mashqqa alohida kirmasdan, kim nimani ishlaganini bir qarashda ko'rish uchun.
 */

const KINDS: { key: TopicKind; label: string }[] = [
  { key: "grammar", label: "Grammatika" },
  { key: "vocab", label: "Lug‘at" },
  { key: "phrasal", label: "Useful phrases" },
  { key: "reading", label: "Reading" },
];
const tone = (p: number) => (p >= 80 ? "#7ddc5a" : p >= 50 ? "#FAB219" : "#ff8a8a");
const bg = (p: number) => (p >= 80 ? "bg-[#22c55e]/20" : p >= 50 ? "bg-[#FAB219]/20" : "bg-[#D03B3B]/20");

type Topic = { id: string; course_id: string; kind: TopicKind; unit: number; code: string; title: string; title_uz: string; sort_order: number };
type Att = { topic_id: string; student_id: string; section: "translate" | "test"; best_score: number | null; total: number | null; checked_count: number };
type Cell = { pct: number | null; tr: number | null; ts: number | null; started: boolean };

async function fetchAll<T>(make: (a: number, b: number) => PromiseLike<{ data: T[] | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < 50; i++) {
    const { data } = await make(i * 1000, i * 1000 + 999);
    out.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return out;
}

export default async function PracticeTablePage({ searchParams }: { searchParams: Promise<{ g?: string; tur?: string }> }) {
  const [me, { g, tur }] = await Promise.all([requireTeacher(), searchParams]);
  const admin = createAdminClient();
  const { data: groupsRaw } = await admin.from("class_groups").select("id, name, course_id, teacher_id, support_id, support2_id, sort").order("sort");
  type G = { id: string; name: string; course_id: string | null; teacher_id: string | null; support_id: string | null; support2_id: string | null };
  const all = ((groupsRaw ?? []) as G[]).filter((x) => x.course_id);

  // Ko'rish huquqi — kunlik nazorat bilan bir xil.
  const manager = me.isAdmin || (await isSupportTeacher(me.id));
  const sup = (x: G) => x.support_id === me.id || x.support2_id === me.id;
  const mySupport = all.some(sup);
  const visible = me.isAdmin ? all : mySupport ? all.filter((x) => sup(x) || x.teacher_id === me.id) : manager ? all : all.filter((x) => x.teacher_id === me.id);
  const group = visible.find((x) => x.id === g) ?? visible[0] ?? null;
  const kind: TopicKind | "all" = KINDS.some((k) => k.key === tur) ? (tur as TopicKind) : tur === "all" ? "all" : "grammar";
  const q = (grp: string | undefined, k: string) => `/oqituvchi/mashqlar/jadval?${grp ? `g=${grp}&` : ""}tur=${k}`;

  let topics: Topic[] = [];
  let students: { id: string; name: string }[] = [];
  const cells = new Map<string, Cell>();
  if (group) {
    const [{ data: tRaw }, { data: mRaw }] = await Promise.all([
      admin.from("practice_topics").select("id, course_id, kind, unit, code, title, title_uz, sort_order").eq("course_id", group.course_id!).eq("published", true).order("sort_order"),
      admin.from("group_members").select("student_id, full_name").eq("group_id", group.id).eq("status", "approved").not("student_id", "is", null),
    ]);
    topics = ((tRaw ?? []) as Topic[]).filter((t) => kind === "all" || t.kind === kind).sort((a, b) => a.unit - b.unit || a.sort_order - b.sort_order);
    students = ((mRaw ?? []) as { student_id: string; full_name: string }[]).map((m) => ({ id: m.student_id, name: m.full_name })).sort((a, b) => a.name.localeCompare(b.name));
    const ids = topics.map((t) => t.id);
    const sids = students.map((s) => s.id);
    const atts: Att[] = [];
    for (let i = 0; i < ids.length && sids.length; i += 100) {
      const chunk = ids.slice(i, i + 100);
      atts.push(
        ...(await fetchAll<Att>((a, b) =>
          admin.from("practice_attempts").select("topic_id, student_id, section, best_score, total, checked_count").in("topic_id", chunk).in("student_id", sids).range(a, b),
        )),
      );
    }
    for (const a of atts) {
      const k = `${a.topic_id}:${a.student_id}`;
      const c = cells.get(k) ?? { pct: null, tr: null, ts: null, started: false };
      c.started = true;
      if (a.checked_count && a.total) {
        const p = Math.round(((a.best_score ?? 0) / a.total) * 100);
        if (a.section === "translate") c.tr = p;
        else c.ts = p;
      }
      const parts = [c.tr, c.ts].filter((x): x is number => x != null);
      c.pct = parts.length ? Math.round(parts.reduce((s, x) => s + x, 0) / parts.length) : null;
      cells.set(k, c);
    }
  }

  const units = [...new Set(topics.map((t) => t.unit))];
  const doneBy = (sid: string) => topics.filter((t) => cells.get(`${t.id}:${sid}`)?.pct != null);
  const colDone = (tid: string) => students.filter((s) => cells.get(`${tid}:${s.id}`)?.pct != null).length;
  const totalDone = students.reduce((t, s) => t + doneBy(s.id).length, 0);
  const totalCells = students.length * topics.length;
  const allPcts = [...cells.values()].map((c) => c.pct).filter((x): x is number => x != null);
  const avg = allPcts.length ? Math.round(allPcts.reduce((s, x) => s + x, 0) / allPcts.length) : null;

  return (
    <section className="space-y-4">
      <div>
        <Link href="/oqituvchi/mashqlar" className="text-xs font-bold text-neutral-500 hover:text-white">
          ← Mashqlar
        </Link>
        <p className="mt-1 text-[11px] font-extrabold tracking-[0.2em] text-[#ff8a5a]">📊 MASHQLAR · UMUMIY JADVAL</p>
        <h1 className="text-[22px] font-black tracking-tight">Kim qaysi mashqni ishlagan</h1>
        <p className="text-xs text-neutral-500">Har bir katakda — o‘quvchining eng yaxshi natijasi. Grammatikada tarjima va test o‘rtachasi.</p>
      </div>

      {visible.length ? (
        <div className="flex flex-wrap gap-1.5">
          {visible.map((x) => (
            <Link
              key={x.id}
              href={q(x.id, kind)}
              className={`rounded-full px-3 py-1 text-xs font-bold ${group?.id === x.id ? "bg-white/[0.16] text-white" : "bg-white/[0.05] text-white/60 hover:text-white"}`}
            >
              {x.name}
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-sm text-neutral-500">Sizga biriktirilgan guruh yo‘q.</p>
      )}

      {group ? (
        <>
          <div className="flex flex-wrap gap-1.5">
            {[...KINDS, { key: "all" as const, label: "Hammasi" }].map((k) => (
              <Link
                key={k.key}
                href={q(group.id, k.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-black ${k.key === kind ? "bg-[#7ddc5a] text-[#0d1410]" : "bg-white/[0.07] text-white/80 hover:bg-white/[0.12]"}`}
              >
                {k.label}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { l: "Ishlangan", v: `${totalDone}/${totalCells}`, c: "#ffffff" },
              { l: "Qamrov", v: totalCells ? `${Math.round((totalDone / totalCells) * 100)}%` : "—", c: totalCells ? tone(Math.round((totalDone / totalCells) * 100)) : "#a3a3a3" },
              { l: "O‘rtacha natija", v: avg == null ? "—" : `${avg}%`, c: avg == null ? "#a3a3a3" : tone(avg) },
            ].map((t) => (
              <div key={t.l} className="rounded-2xl border border-white/[0.08] bg-[#121a17] p-3">
                <p className="text-[11px] font-bold text-neutral-500">{t.l}</p>
                <p className="text-2xl font-black tabular-nums" style={{ color: t.c }}>
                  {t.v}
                </p>
              </div>
            ))}
          </div>

          {!topics.length ? (
            <p className="text-sm text-neutral-500">Bu kursda bu turdagi mashq yo‘q.</p>
          ) : !students.length ? (
            <p className="text-sm text-neutral-500">Guruhda saytda hisobi bor o‘quvchi yo‘q.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#121a17]">
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  <tr className="bg-white/[0.03]">
                    <th rowSpan={2} className="sticky left-0 z-10 min-w-[150px] bg-[#16201c] px-2 py-2 text-left align-bottom font-black">
                      O‘quvchi
                    </th>
                    {units.map((u) => (
                      <th key={u} colSpan={topics.filter((t) => t.unit === u).length} className="border-l border-white/[0.08] px-1 py-1 text-center text-[11px] font-black text-[#FAB219]">
                        Unit {u === 0 ? "I" : u}
                      </th>
                    ))}
                    <th rowSpan={2} className="min-w-[70px] border-l border-white/[0.08] px-2 py-2 align-bottom font-black">
                      Jami
                    </th>
                    <th rowSpan={2} className="min-w-[56px] px-2 py-2 align-bottom font-black">
                      O‘rtacha
                    </th>
                  </tr>
                  <tr className="bg-white/[0.03]">
                    {topics.map((t, i) => {
                      const first = i === 0 || topics[i - 1].unit !== t.unit;
                      return (
                        <th key={t.id} title={`${t.title} — ${t.title_uz}`} className={`min-w-[52px] px-1 py-1 text-center font-bold ${first ? "border-l border-white/[0.08]" : ""}`}>
                          <Link href={`/oqituvchi/mashqlar/${t.id}`} className="block hover:text-[#7ddc5a]">
                            {t.code}
                          </Link>
                          <span className="block text-[10px] font-normal tabular-nums text-neutral-500">
                            {colDone(t.id)}/{students.length}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => {
                    const done = doneBy(s.id);
                    const ps = done.map((t) => cells.get(`${t.id}:${s.id}`)!.pct!);
                    const sAvg = ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length) : null;
                    const cov = Math.round((done.length / topics.length) * 100);
                    return (
                      <tr key={s.id} className="border-t border-white/[0.05]">
                        <td className="sticky left-0 z-10 bg-[#121a17] px-2 py-1.5">
                          <Link href={`/oqituvchi/chat/${s.id}`} className="block max-w-[180px] truncate font-bold hover:text-[#7ddc5a]">
                            {s.name}
                          </Link>
                        </td>
                        {topics.map((t, i) => {
                          const c = cells.get(`${t.id}:${s.id}`);
                          const first = i === 0 || topics[i - 1].unit !== t.unit;
                          const tip = `${t.code} ${t.title}${c?.tr != null ? ` · tarjima ${c.tr}%` : ""}${c?.ts != null ? ` · test ${c.ts}%` : ""}${c && c.pct == null ? " · boshlagan, tekshirmagan" : ""}`;
                          return (
                            <td key={t.id} className={`px-0.5 py-1 text-center ${first ? "border-l border-white/[0.06]" : ""}`}>
                              {c?.pct != null ? (
                                <span title={tip} className={`inline-block min-w-[40px] rounded-md px-1 py-0.5 font-black tabular-nums ${bg(c.pct)}`} style={{ color: tone(c.pct) }}>
                                  {c.pct}%
                                </span>
                              ) : c?.started ? (
                                <span title={tip} className="inline-block min-w-[40px] rounded-md bg-white/[0.06] px-1 py-0.5 text-neutral-400">
                                  …
                                </span>
                              ) : (
                                <span className="text-white/15">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="border-l border-white/[0.08] px-2 py-1 text-center tabular-nums">
                          <b style={{ color: tone(cov) }}>
                            {done.length}/{topics.length}
                          </b>
                        </td>
                        <td className="px-2 py-1 text-center font-bold tabular-nums" style={{ color: sAvg == null ? "#737373" : tone(sAvg) }}>
                          {sAvg == null ? "—" : `${sAvg}%`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-[11px] text-neutral-500">
            <b>—</b> ishlamagan · <b>…</b> boshlagan, lekin tekshirmagan · foiz — eng yaxshi natija. Ustun nomini bossangiz — o‘sha mashqning batafsil sahifasi.
          </p>
        </>
      ) : null}
    </section>
  );
}
