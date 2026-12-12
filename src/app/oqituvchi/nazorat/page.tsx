import type { Metadata } from "next";
import Link from "next/link";
import { requireTeacher } from "@/lib/auth";
import { isSupportTeacher } from "@/lib/support";
import { RANGES, loadDailyHistory, type CellStatus, type HistoryGroup, type HistoryRange } from "@/lib/daily-history";

export const metadata: Metadata = { title: "Kunlik nazorat — jadval" };

const MONTHS = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"];
const WEEK = ["Yak", "Du", "Se", "Cho", "Pa", "Ju", "Sha"];
const dayLabel = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return { top: `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`, sub: WEEK[d.getUTCDay()] };
};
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const tone = (p: number) => (p >= 80 ? "#7ddc5a" : p >= 50 ? "#FAB219" : "#ff8a8a");

const CELL: Record<CellStatus, { icon: string; cls: string; label: string }> = {
  done: { icon: "✓", cls: "bg-[#22c55e]/20 text-[#7ddc5a]", label: "Vaqtida topshirgan" },
  late: { icon: "⏰", cls: "bg-[#FAB219]/20 text-[#FAB219]", label: "Kech topshirgan" },
  missed: { icon: "✗", cls: "bg-[#D03B3B]/20 text-[#ff9a9a]", label: "Topshirmagan" },
  open: { icon: "⏳", cls: "bg-white/[0.06] text-neutral-400", label: "Muddat hali tugamagan" },
};

function GroupTable({ g }: { g: HistoryGroup }) {
  const p = pctOf(g.submitted, g.expected);
  const missedTotal = g.students.reduce((t, s) => t + s.missed, 0);
  const lateTotal = g.students.reduce((t, s) => t + s.late, 0);
  return (
    <div className="relative left-1/2 w-[calc(100vw-24px)] -translate-x-1/2">
    <section id={g.groupId} className="scroll-mt-24 rounded-[22px] border border-white/[0.08] bg-[#121a17] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Link href={`/oqituvchi/guruhlar/${g.groupId}`} className="block truncate text-[17px] font-black hover:text-[#7ddc5a]">
            {g.groupName}
          </Link>
          <span className="text-xs text-neutral-500">{[g.teacherName ? `👩‍🏫 ${g.teacherName}` : null, g.courseName].filter(Boolean).join(" · ")}</span>
        </div>
        {g.expected ? (
          <div className="text-right">
            <b className="block text-2xl tabular-nums" style={{ color: tone(p) }}>
              {p}%
            </b>
            <span className="text-[11px] font-bold text-neutral-500">
              {g.submitted}/{g.expected} topshirgan · {missedTotal} ta bajarilmagan{lateTotal ? ` · ${lateTotal} ta kech` : ""}
            </span>
          </div>
        ) : null}
      </div>

      {!g.days.length ? (
        <p className="mt-3 text-xs text-neutral-500">{g.courseName ? "Bu davrda vazifa yo‘q." : "Bu guruh kursida saytda kunlik vazifa yo‘q (offline)."}</p>
      ) : !g.students.length ? (
        <p className="mt-3 text-xs text-neutral-500">Guruhda saytda hisobi bor o‘quvchi yo‘q.</p>
      ) : (
        <div className="mt-3 max-h-[calc(100vh-120px)] overflow-auto rounded-xl border border-white/[0.06]">
          <table className="w-full border-collapse text-[13px]">
            <thead className="sticky top-0 z-20 bg-[#16201c] shadow-[0_1px_0_rgba(255,255,255,.08)]">
              <tr className="bg-[#16201c]">
                <th className="sticky left-0 z-30 min-w-[150px] bg-[#16201c] px-2 py-2 text-left font-black">O‘quvchi</th>
                {g.days.map((d) => {
                  const l = dayLabel(d.date);
                  const dp = pctOf(d.done + d.late, d.total);
                  return (
                    <th key={d.assignmentId} title={d.title} className="min-w-[58px] px-1 py-1.5 text-center align-top font-bold">
                      <span className="block whitespace-nowrap">{l.top}</span>
                      <span className="block text-[10px] font-normal text-neutral-500">{l.sub}</span>
                      {d.title.match(/(\d+)-kun/) ? (
                        <span className="block text-[10px] font-normal text-[#7ddc5a]/80">{d.title.match(/(\d+)-kun/)![1]}-kun{d.open ? " · ochiq" : ""}</span>
                      ) : d.open ? (
                        <span className="block text-[10px] font-normal text-[#7ddc5a]/80">ochiq</span>
                      ) : null}
                      <span className="mt-0.5 block text-[11px] tabular-nums" style={{ color: d.open ? "#a3a3a3" : tone(dp) }}>
                        {d.done + d.late}/{d.total}
                      </span>
                    </th>
                  );
                })}
                <th className="min-w-[84px] px-2 py-2 text-center font-black">Jami</th>
                <th className="min-w-[56px] px-2 py-2 text-center font-black">Baho</th>
              </tr>
            </thead>
            <tbody>
              {g.students.map((s) => {
                const sp = pctOf(s.done + s.late, s.closed);
                return (
                  <tr key={s.memberId} className="border-t border-white/[0.05]">
                    <td className="sticky left-0 z-10 bg-[#121a17] px-2 py-1.5">
                      <Link href={`/oqituvchi/chat/${s.studentId}`} className="block max-w-[180px] truncate font-bold hover:text-[#7ddc5a]">
                        {s.name}
                      </Link>
                    </td>
                    {g.days.map((d) => {
                      const c = s.cells[d.assignmentId];
                      const st = CELL[c.status];
                      return (
                        <td key={d.assignmentId} className="px-1 py-1 text-center">
                          <span title={`${d.title} — ${st.label}${c.pct != null ? ` · ${c.pct}%` : ""}`} className={`inline-flex min-w-[42px] flex-col items-center rounded-md px-1 py-0.5 font-black ${st.cls}`}>
                            {st.icon}
                            {c.pct != null ? <span className="text-[10px] font-bold tabular-nums opacity-90">{c.pct}%</span> : null}
                          </span>
                        </td>
                      );
                    })}
                    <td className="px-2 py-1 text-center tabular-nums">
                      {s.closed ? (
                        <>
                          <b style={{ color: tone(sp) }}>
                            {s.done + s.late}/{s.closed}
                          </b>
                          <span className="block text-[10px] text-neutral-500">{s.missed ? `${s.missed} ta yo‘q` : "hammasi ✓"}</span>
                        </>
                      ) : (
                        <span className="text-neutral-500">—</span>
                      )}
                    </td>
                    <td className="px-2 py-1 text-center font-bold tabular-nums" style={{ color: s.avgPct == null ? "#737373" : tone(s.avgPct) }}>
                      {s.avgPct == null ? "—" : `${s.avgPct}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {g.noAccount.length ? <p className="mt-2 text-[11px] text-[#ff9a9a]/80">⛔ Saytda hisobi yo‘q: {g.noAccount.join(", ")}</p> : null}
    </section>
    </div>
  );
}

/** Kunlik nazorat jadvali: har bir guruh bo'yicha kunma-kun kim topshirdi, kim yo'q — bugun, kecha, hafta, oy. */
export default async function DailyHistoryPage({ searchParams }: { searchParams: Promise<{ d?: string; g?: string }> }) {
  const [profile, { d, g: onlyGroup }] = await Promise.all([requireTeacher(), searchParams]);
  const range: HistoryRange = RANGES.some((r) => r.key === d) ? (d as HistoryRange) : "7";
  const { from, to, groups: all } = await loadDailyHistory(range);

  // Ko'rish huquqi — bosh sahifadagi kunlik nazorat bilan bir xil.
  const manager = profile.isAdmin || (await isSupportTeacher(profile.id));
  const mySupport = all.some((x) => x.supportIds.includes(profile.id));
  const visible = profile.isAdmin
    ? all
    : mySupport
      ? all.filter((x) => x.supportIds.includes(profile.id) || x.teacherId === profile.id)
      : manager
        ? all
        : all.filter((x) => x.teacherId === profile.id);
  const shown = visible.filter((x) => !onlyGroup || x.groupId === onlyGroup).sort((a, b) => b.days.length - a.days.length);

  const submitted = shown.reduce((t, x) => t + x.submitted, 0);
  const expected = shown.reduce((t, x) => t + x.expected, 0);
  const missed = shown.reduce((t, x) => t + x.students.reduce((s, st) => s + st.missed, 0), 0);
  const late = shown.reduce((t, x) => t + x.students.reduce((s, st) => s + st.late, 0), 0);
  const q = (r: string, grp?: string) => `/oqituvchi/nazorat?d=${r}${grp ? `&g=${grp}` : ""}`;
  const period = from === to ? dayLabel(from).top : `${dayLabel(from).top} — ${dayLabel(to).top}`;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/oqituvchi" className="text-xs font-bold text-neutral-500 hover:text-white">
            ← Bosh sahifa
          </Link>
          <p className="mt-1 text-[11px] font-extrabold tracking-[0.2em] text-[#ff8a5a]">📋 KUNLIK NAZORAT · JADVAL</p>
          <h1 className="text-[22px] font-black tracking-tight">Kim, qaysi kuni vazifani bajardi</h1>
          <p className="text-xs text-neutral-500">{period}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {RANGES.map((r) => (
            <Link
              key={r.key}
              href={q(r.key, onlyGroup)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-black ${r.key === range ? "bg-[#7ddc5a] text-[#0d1410]" : "bg-white/[0.07] text-white/80 hover:bg-white/[0.12]"}`}
            >
              {r.label}
            </Link>
          ))}
        </div>
      </div>

      {visible.length > 1 ? (
        <div className="flex flex-wrap gap-1.5">
          <Link href={q(range)} className={`rounded-full px-3 py-1 text-xs font-bold ${!onlyGroup ? "bg-white/[0.16] text-white" : "bg-white/[0.05] text-white/60 hover:text-white"}`}>
            Barcha guruhlar
          </Link>
          {visible.map((x) => (
            <Link
              key={x.groupId}
              href={q(range, x.groupId)}
              className={`rounded-full px-3 py-1 text-xs font-bold ${onlyGroup === x.groupId ? "bg-white/[0.16] text-white" : "bg-white/[0.05] text-white/60 hover:text-white"}`}
            >
              {x.groupName}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { l: "Bajarilish", v: expected ? `${pctOf(submitted, expected)}%` : "—", c: expected ? tone(pctOf(submitted, expected)) : "#a3a3a3" },
          { l: "Topshirilgan", v: `${submitted}/${expected}`, c: "#ffffff" },
          { l: "Bajarilmagan", v: String(missed), c: "#ff9a9a" },
          { l: "Kech topshirilgan", v: String(late), c: "#FAB219" },
        ].map((t) => (
          <div key={t.l} className="rounded-2xl border border-white/[0.08] bg-[#121a17] p-3">
            <p className="text-[11px] font-bold text-neutral-500">{t.l}</p>
            <p className="text-2xl font-black tabular-nums" style={{ color: t.c }}>
              {t.v}
            </p>
          </div>
        ))}
      </div>

      <p className="flex flex-wrap gap-3 text-[11px] text-neutral-400">
        {(Object.keys(CELL) as CellStatus[]).map((k) => (
          <span key={k} className="inline-flex items-center gap-1">
            <span className={`rounded px-1.5 font-black ${CELL[k].cls}`}>{CELL[k].icon}</span> {CELL[k].label}
          </span>
        ))}
        <span>· Foiz — vazifa bahosi</span>
      </p>

      {shown.length ? shown.map((x) => <GroupTable key={x.groupId} g={x} />) : <p className="text-sm text-neutral-500">Sizga biriktirilgan guruh yo‘q.</p>}
    </section>
  );
}
