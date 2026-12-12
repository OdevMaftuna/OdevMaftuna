import type { Metadata } from "next";
import Link from "next/link";
import { requireTeacher } from "@/lib/auth";
import { ago, loadLogistika, type LogiCourse, type LogiStudent } from "@/lib/logistika";

export const metadata: Metadata = { title: "Logistika — ko‘rsatkichlar" };
export const dynamic = "force-dynamic";

const DAY = 86_400_000;
const tone = (p: number | null) => (p == null ? "#a3a3a3" : p >= 80 ? "#7ddc5a" : p >= 60 ? "#FAB219" : "#ff8a8a");

function status(s: LogiStudent, now: number): { label: string; color: string } {
  const act = s.lastActivity ? now - Date.parse(s.lastActivity) : Infinity;
  if (!s.done && !s.draftRecordings) return { label: s.lastSignIn ? "Kirgan, lekin boshlamagan" : "Hali kirmagan", color: "#ff8a8a" };
  if (act <= 2 * DAY) return { label: "Faol", color: "#7ddc5a" };
  if (act <= 5 * DAY) return { label: "Sustlashgan", color: "#FAB219" };
  return { label: "To‘xtab qolgan", color: "#ff8a8a" };
}

function CourseBlock({ c, now }: { c: LogiCourse; now: number }) {
  const started = c.students.filter((s) => s.done || s.draftRecordings).length;
  const active = c.students.filter((s) => s.lastActivity && now - Date.parse(s.lastActivity) <= 2 * DAY && (s.done || s.draftRecordings)).length;
  const pcts = c.students.map((s) => s.avgPct).filter((x): x is number => x != null);
  const avg = pcts.length ? Math.round(pcts.reduce((t, x) => t + x, 0) / pcts.length) : null;
  const doneTotal = c.students.reduce((t, s) => t + s.done, 0);
  const level = c.name.replace(/^Logistika\s+/, "");
  return (
    <section className="rounded-[22px] border border-white/[0.08] bg-[#121a17] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[17px] font-black">{level}</h2>
          <p className="text-xs text-neutral-500">
            {c.lessons} ta dars · {c.students.length} ta o‘quvchi{c.noAccount.length ? ` · saytda hisobi yo‘q: ${c.noAccount.join(", ")}` : ""}
          </p>
        </div>
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            { l: "Boshlagan", v: `${started}/${c.students.length}`, col: started ? "#fff" : "#ff8a8a" },
            { l: "Faol (2 kun)", v: String(active), col: active ? "#7ddc5a" : "#a3a3a3" },
            { l: "Topshirilgan", v: String(doneTotal), col: "#fff" },
            { l: "O‘rtacha", v: avg == null ? "—" : `${avg}%`, col: tone(avg) },
          ].map((t) => (
            <div key={t.l} className="rounded-xl bg-white/[0.04] px-2.5 py-1.5">
              <p className="text-[10px] font-bold text-neutral-500">{t.l}</p>
              <p className="text-lg font-black tabular-nums" style={{ color: t.col }}>
                {t.v}
              </p>
            </div>
          ))}
        </div>
      </div>

      {c.students.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-[13px]">
            <thead>
              <tr className="text-left text-[11px] text-neutral-500">
                <th className="px-2 py-1.5">O‘quvchi</th>
                <th className="px-2 py-1.5">Holat</th>
                <th className="px-2 py-1.5">Darslar</th>
                <th className="px-2 py-1.5">O‘rtacha</th>
                <th className="px-2 py-1.5">Ovozli javoblar</th>
                <th className="px-2 py-1.5">Hozir / oxirgi dars</th>
                <th className="px-2 py-1.5">Oxirgi faollik</th>
              </tr>
            </thead>
            <tbody>
              {c.students.map((s) => {
                const st = status(s, now);
                const prog = c.lessons ? Math.round((s.done / c.lessons) * 100) : 0;
                return (
                  <tr key={s.id} className="border-t border-white/[0.05] align-top">
                    <td className="px-2 py-2">
                      <Link href={`/oqituvchi/chat/${s.id}`} className="font-bold hover:text-[#7ddc5a]">
                        {s.name}
                      </Link>
                    </td>
                    <td className="px-2 py-2">
                      <span className="rounded-full px-2 py-0.5 text-[11px] font-black" style={{ background: `${st.color}22`, color: st.color }}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-2 py-2 tabular-nums">
                      <b>
                        {s.done}/{c.lessons}
                      </b>
                      <span className="mt-1 block h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.08]">
                        <span className="block h-full rounded-full bg-[#7ddc5a]" style={{ width: `${prog}%` }} />
                      </span>
                      {s.pending ? <span className="block text-[11px] text-neutral-500">{s.pending} tasi tekshirilmoqda</span> : null}
                    </td>
                    <td className="px-2 py-2 tabular-nums">
                      <b style={{ color: tone(s.avgPct) }}>{s.avgPct == null ? "—" : `${s.avgPct}%`}</b>
                      {s.low ? <span className="block text-[11px] text-[#ff8a8a]">{s.low} ta past baho</span> : null}
                    </td>
                    <td className="px-2 py-2 tabular-nums">
                      <b>{s.recordings + s.draftRecordings}</b>
                      {s.draftRecordings ? <span className="block text-[11px] text-neutral-500">shundan {s.draftRecordings} tasi topshirilmagan darsda</span> : null}
                    </td>
                    <td className="max-w-[240px] px-2 py-2 text-[12px]">
                      {s.working ? (
                        <span className="block text-[#FAB219]">
                          ✍️ {s.working.title} — {s.working.count}/{s.working.required} yozuv
                        </span>
                      ) : null}
                      {s.lastDone ? (
                        <span className="block text-white/70">
                          ✓ {s.lastDone.title}
                          {s.lastDone.pct != null ? <b style={{ color: tone(s.lastDone.pct) }}> · {s.lastDone.pct}%</b> : null}
                        </span>
                      ) : !s.working ? (
                        <span className="text-neutral-500">—</span>
                      ) : null}
                    </td>
                    <td className="px-2 py-2 text-[12px] text-white/70">
                      {ago(s.lastActivity, now)}
                      <span className="block text-[11px] text-neutral-500">saytga kirgan: {ago(s.lastSignIn, now)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-3 text-sm text-neutral-500">Bu darajada hali o‘quvchi yo‘q.</p>
      )}
    </section>
  );
}

/** Logistika (faqat speaking) kurslari: har bir daraja va o'quvchi qanday ishlayapti. */
export default async function LogistikaPage() {
  await requireTeacher();
  const now = Date.now();
  const courses = await loadLogistika(now);
  const all = courses.flatMap((c) => c.students);
  const started = all.filter((s) => s.done || s.draftRecordings).length;
  const done = all.reduce((t, s) => t + s.done, 0);
  const recs = all.reduce((t, s) => t + s.recordings + s.draftRecordings, 0);
  const pcts = all.map((s) => s.avgPct).filter((x): x is number => x != null);
  const avg = pcts.length ? Math.round(pcts.reduce((t, x) => t + x, 0) / pcts.length) : null;

  return (
    <section className="space-y-4">
      <div>
        <Link href="/oqituvchi" className="text-xs font-bold text-neutral-500 hover:text-white">
          ← Bosh sahifa
        </Link>
        <p className="mt-1 text-[11px] font-extrabold tracking-[0.2em] text-[#ff8a5a]">🚚 LOGISTIKA ENGLISH · SPEAKING</p>
        <h1 className="text-[22px] font-black tracking-tight">Logistika o‘quvchilari qanday ishlayapti</h1>
        <p className="text-xs text-neutral-500">Darslar sanasiz — o‘quvchi o‘z tezligida ishlaydi. Har dars: 20 ta ovozli javob.</p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { l: "Boshlagan o‘quvchilar", v: `${started}/${all.length}`, c: started ? "#fff" : "#ff8a8a" },
          { l: "Topshirilgan darslar", v: String(done), c: "#fff" },
          { l: "Ovozli javoblar", v: String(recs), c: "#7ddc5a" },
          { l: "O‘rtacha baho", v: avg == null ? "—" : `${avg}%`, c: tone(avg) },
        ].map((t) => (
          <div key={t.l} className="rounded-2xl border border-white/[0.08] bg-[#121a17] p-3">
            <p className="text-[11px] font-bold text-neutral-500">{t.l}</p>
            <p className="text-2xl font-black tabular-nums" style={{ color: t.c }}>
              {t.v}
            </p>
          </div>
        ))}
      </div>

      {courses.length ? courses.map((c) => <CourseBlock key={c.id} c={c} now={now} />) : <p className="text-sm text-neutral-500">Logistika kurslari topilmadi.</p>}
    </section>
  );
}
