import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDateTime } from "@/lib/datetime";
import { loadParentReport, type ParentDay, type ParentProgress } from "@/lib/parent";

export const metadata: Metadata = { title: "Farzandim natijalari" };
// Har safar yangi ma'lumot: ota-ona sahifani ochganda bugungi holat ko'rinsin.
export const dynamic = "force-dynamic";

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const WEEK = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
const dayLabel = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${d.getUTCDate()}-${MONTHS[d.getUTCMonth()]}, ${WEEK[d.getUTCDay()].toLowerCase()}`;
};
const tone = (p: number) => (p >= 80 ? "#7ddc5a" : p >= 50 ? "#FAB219" : "#ff8a8a");

const STATUS: Record<ParentDay["status"], { icon: string; text: string; color: string }> = {
  done: { icon: "✅", text: "Bajardi", color: "#7ddc5a" },
  late: { icon: "⏰", text: "Kech bajardi", color: "#FAB219" },
  missed: { icon: "❌", text: "Bajarmadi", color: "#ff8a8a" },
  open: { icon: "⏳", text: "Muddat tugamagan", color: "#a3a3a3" },
};

const short = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${d.getUTCDate()}-${MONTHS[d.getUTCMonth()].slice(0, 3)}`;
};

/** Haftama-hafta: ustun — o'rtacha baho, nuqtali chiziq — bajarilgan vazifalar foizi. */
function WeeklyChart({ weeks }: { weeks: ParentProgress["weeks"] }) {
  const W = 320, H = 175, L = 26, R = 8, T = 16, B = 132;
  const slot = (W - L - R) / weeks.length;
  const y = (v: number) => B - ((B - T) * v) / 100;
  const done = weeks.map((w, i) => (w.total ? { x: L + slot * i + slot / 2, y: y((w.done / w.total) * 100) } : null));
  const line = done.filter((p): p is { x: number; y: number } => Boolean(p));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Haftalik natijalar grafigi">
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#ffffff" strokeOpacity={v ? 0.08 : 0.2} />
          <text x={L - 4} y={y(v) + 3} fontSize="8" fill="#737373" textAnchor="end">
            {v}%
          </text>
        </g>
      ))}
      {weeks.map((w, i) => {
        const x = L + slot * i + slot * 0.2;
        const bw = slot * 0.6;
        return (
          <g key={i}>
            {w.avg != null ? (
              <>
                <rect x={x} y={y(w.avg)} width={bw} height={Math.max(1, B - y(w.avg))} rx="3" fill={tone(w.avg)} fillOpacity="0.85" />
                <text x={x + bw / 2} y={y(w.avg) - 3} fontSize="8.5" fontWeight="800" fill={tone(w.avg)} textAnchor="middle">
                  {w.avg}
                </text>
              </>
            ) : (
              <text x={x + bw / 2} y={B - 4} fontSize="8" fill="#525252" textAnchor="middle">
                —
              </text>
            )}
            <text x={x + bw / 2} y={B + 12} fontSize="7.5" fill="#a3a3a3" textAnchor="middle">
              {short(w.start)}
            </text>
            <text x={x + bw / 2} y={B + 22} fontSize="7" fill="#737373" textAnchor="middle">
              {w.total ? `${w.done}/${w.total}` : ""}
            </text>
          </g>
        );
      })}
      {line.length > 1 ? <polyline points={line.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="3 3" /> : null}
      {line.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2.6" fill="#ffffff" />
      ))}
      <g fontSize="8" fill="#a3a3a3">
        <rect x={L} y={H - 12} width="8" height="8" rx="2" fill="#7ddc5a" />
        <text x={L + 12} y={H - 5}>o‘rtacha baho</text>
        <circle cx={L + 92} cy={H - 8} r="3" fill="#ffffff" />
        <text x={L + 99} y={H - 5}>bajarilgan vazifalar %</text>
      </g>
    </svg>
  );
}

/** Kunma-kun natija chizig'i + yo'nalish (trend) chizig'i. Bajarilmagan kun = 0%, qizil nuqta. */
function DailyChart({ days }: { days: ParentDay[] }) {
  const pts = [...days]
    .reverse()
    .filter((d) => d.status === "missed" || d.pct != null)
    .map((d) => ({ v: d.status === "missed" ? 0 : (d.pct as number), missed: d.status === "missed", date: d.date }));
  if (pts.length < 2) return null;
  const W = 320, H = 130, L = 26, R = 8, T = 10, B = 108;
  const x = (i: number) => L + ((W - L - R) * i) / (pts.length - 1);
  const y = (v: number) => B - ((B - T) * v) / 100;
  // Eng kichik kvadratlar bilan yo'nalish chizig'i.
  const n = pts.length;
  const mx = (n - 1) / 2;
  const my = pts.reduce((t, p) => t + p.v, 0) / n;
  const k = pts.reduce((t, p, i) => t + (i - mx) * (p.v - my), 0) / pts.reduce((t, _p, i) => t + (i - mx) ** 2, 0);
  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  const y0 = clamp(my - k * mx);
  const y1 = clamp(my + k * mx);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Kunlik natijalar grafigi">
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#ffffff" strokeOpacity={v ? 0.08 : 0.2} />
          <text x={L - 4} y={y(v) + 3} fontSize="8" fill="#737373" textAnchor="end">
            {v}%
          </text>
        </g>
      ))}
      <polyline points={pts.map((p, i) => `${x(i)},${y(p.v)}`).join(" ")} fill="none" stroke="#7ddc5a" strokeOpacity="0.55" strokeWidth="1.5" />
      <line x1={x(0)} x2={x(n - 1)} y1={y(y0)} y2={y(y1)} stroke={y1 >= y0 ? "#7ddc5a" : "#ff8a8a"} strokeWidth="2.2" strokeDasharray="5 4" />
      {pts.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.v)} r="2.8" fill={p.missed ? "#ff5a5a" : tone(p.v)} />
      ))}
      <text x={L} y={H - 4} fontSize="7.5" fill="#a3a3a3">
        {short(pts[0].date)}
      </text>
      <text x={W - R} y={H - 4} fontSize="7.5" fill="#a3a3a3" textAnchor="end">
        {short(pts[n - 1].date)}
      </text>
    </svg>
  );
}

function verdict(p: ParentProgress, first: string): { icon: string; title: string; text: string; color: string } {
  const { prev, cur } = p.trend;
  if (cur == null) return { icon: "🕓", title: "Hali ma’lumot kam", text: "Bir necha kun vazifa ishlagandan keyin o‘sish grafigi shu yerda chiqadi.", color: "#a3a3a3" };
  if (prev == null) return { icon: "🌱", title: `Hozirgi daraja: ${cur}%`, text: `Oxirgi 2 haftadagi o‘rtacha natija. Keyingi haftalarda ${first}ning o‘sishini shu yerda solishtirib borasiz.`, color: tone(cur) };
  const d = cur - prev;
  if (d >= 5) return { icon: "📈", title: `O‘smoqda: ${prev}% → ${cur}% (+${d}%)`, text: `Oxirgi 2 haftada ${first}ning natijasi undan oldingi 2 haftaga qaraganda yaxshilandi. Barakalla!`, color: "#7ddc5a" };
  if (d <= -5) return { icon: "📉", title: `Pasaymoqda: ${prev}% → ${cur}% (${d}%)`, text: `Oxirgi 2 haftada natija pasaydi. Vazifalarni o‘z vaqtida bajarishiga e’tibor bering.`, color: "#ff8a8a" };
  return { icon: "➡️", title: `Barqaror: ${prev}% → ${cur}%`, text: `Natija bir xil darajada saqlanmoqda.${cur < 70 ? " Ko‘proq mashq qilsa, tezroq o‘sadi." : ""}`, color: tone(cur) };
}

function ago(iso: string | null, now: number): string {
  if (!iso) return "hali saytga kirmagan";
  const h = Math.floor((now - Date.parse(iso)) / 3_600_000);
  if (h < 1) return "hozirgina";
  if (h < 24) return `${h} soat oldin`;
  const d = Math.floor(h / 24);
  return d === 1 ? "kecha" : `${d} kun oldin`;
}

/** Ota-ona sahifasi: maxsus havola orqali, parolsiz. Farzandning kunlik vazifalari va natijasi. */
export default async function ParentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const r = await loadParentReport(token);
  if (!r) notFound();
  const first = r.name.split(" ")[0];
  const t = r.today;
  const idleDays = r.lastActive ? Math.floor((r.now - Date.parse(r.lastActive)) / 86_400_000) : null;

  return (
    <main className="mx-auto w-full max-w-xl space-y-4 px-4 py-6 text-white">
      <header className="space-y-1">
        <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#7ddc5a]">NSP LANGUAGE CENTER · OTA-ONALAR UCHUN</p>
        <h1 className="text-2xl font-black tracking-tight">👨‍👩‍👧 {r.name}</h1>
        {r.groups.length ? (
          <p className="text-sm text-neutral-400">
            {r.groups.map((g) => `${g.name}${g.teacher ? ` · o‘qituvchi: ${g.teacher}` : ""}`).join(" | ")}
          </p>
        ) : null}
      </header>

      {/* BUGUN */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#121a17] p-5">
        <p className="text-xs font-bold text-neutral-500">BUGUNGI VAZIFA</p>
        {!t ? (
          <p className="mt-2 text-lg font-bold text-neutral-300">Bugun uy vazifasi yo‘q.</p>
        ) : t.status === "done" || t.status === "late" ? (
          <div className="mt-2">
            <p className="text-xl font-black" style={{ color: t.status === "done" ? "#7ddc5a" : "#FAB219" }}>
              {t.status === "done" ? "✅" : "⏰"} Bugun {first} vazifani {t.status === "late" ? "kechikib " : ""}bajardi
            </p>
            {t.pct != null ? (
              <p className="mt-1 text-4xl font-black tabular-nums" style={{ color: tone(t.pct) }}>
                {t.pct}%
              </p>
            ) : (
              <p className="mt-1 text-sm text-neutral-400">Baho tez orada chiqadi.</p>
            )}
            {t.total ? (
              <p className="mt-1 text-sm text-neutral-300">
                Test savollari: <b className="text-white">{t.total}</b> tadan <b className="text-[#7ddc5a]">{t.correct}</b> tasi to‘g‘ri ·{" "}
                <b className={t.total - (t.correct ?? 0) ? "text-[#ff8a8a]" : "text-[#7ddc5a]"}>{t.total - (t.correct ?? 0)} ta xato</b>
              </p>
            ) : null}
          </div>
        ) : t.status === "waiting" ? (
          <div className="mt-2">
            <p className="text-xl font-black text-[#FAB219]">⏳ {first} bugungi vazifani hali bajarmadi</p>
            <p className="mt-1 text-sm text-neutral-400">Muddat: {formatDateTime(t.dueAt)} gacha. Farzandingizga eslatib qo‘ying.</p>
          </div>
        ) : (
          <p className="mt-2 text-xl font-black text-[#ff8a8a]">❌ Bugun {first} vazifani bajarmadi</p>
        )}
        {t ? <p className="mt-2 text-xs text-neutral-500">{t.title}</p> : null}
      </section>

      {/* SAYTGA KIRISH */}
      <section className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#121a17] px-5 py-4">
        <div>
          <p className="text-xs font-bold text-neutral-500">SAYTDAGI OXIRGI FAOLLIK</p>
          <p className="text-lg font-bold">{ago(r.lastActive, r.now)}</p>
        </div>
        <span className="text-2xl">{idleDays == null || idleDays >= 3 ? "⚠️" : "🟢"}</span>
      </section>

      {/* O'SISH VA PROGRESS */}
      {(() => {
        const p = r.progress;
        const v = verdict(p, first);
        const hasWeeks = p.weeks.some((w) => w.total);
        return (
          <section className="space-y-4 rounded-3xl border border-white/[0.08] bg-[#121a17] p-5">
            <p className="text-xs font-bold text-neutral-500">📈 {first.toUpperCase()}NING O‘SISHI</p>
            <div className="rounded-2xl px-4 py-3" style={{ background: `${v.color}1a` }}>
              <p className="text-lg font-black" style={{ color: v.color }}>
                {v.icon} {v.title}
              </p>
              <p className="mt-0.5 text-sm text-neutral-300">{v.text}</p>
            </div>

            {hasWeeks ? (
              <div>
                <p className="text-sm font-bold">Haftama-hafta natija (8 hafta)</p>
                <p className="text-[11px] text-neutral-500">Ustun — o‘sha haftadagi o‘rtacha baho, oq nuqta — vazifalarning necha foizi bajarilgani.</p>
                <WeeklyChart weeks={p.weeks} />
              </div>
            ) : null}

            {r.week.filter((d) => d.status === "missed" || d.pct != null).length >= 2 ? (
              <div>
                <p className="text-sm font-bold">Kunma-kun natija (30 kun)</p>
                <p className="text-[11px] text-neutral-500">Uzuq chiziq — umumiy yo‘nalish: yashil bo‘lsa o‘smoqda, qizil bo‘lsa pasaymoqda. Qizil nuqta — bajarilmagan kun.</p>
                <DailyChart days={r.week} />
              </div>
            ) : null}

            {p.weeks.some((w) => w.acc != null) ? (
              <div>
                <p className="text-sm font-bold">Test savollarida to‘g‘ri javoblar ulushi</p>
                <div className="mt-2 flex items-end gap-1.5">
                  {p.weeks.map((w, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-1">
                      <span className="text-[10px] font-black tabular-nums" style={{ color: w.acc == null ? "#525252" : tone(w.acc) }}>
                        {w.acc == null ? "—" : `${w.acc}%`}
                      </span>
                      <div className="h-1.5 w-full rounded-full bg-white/[0.06]">
                        <div className="h-1.5 rounded-full" style={{ width: `${w.acc ?? 0}%`, background: w.acc == null ? "transparent" : tone(w.acc) }} />
                      </div>
                      <span className="text-[9px] text-neutral-500">{short(w.start)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {p.skills.length ? (
              <div>
                <p className="text-sm font-bold">Mashqlarda o‘sish: birinchi urinish → eng yaxshi natija</p>
                <ul className="mt-2 space-y-2.5">
                  {p.skills.map((k) => (
                    <li key={k.label}>
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="font-bold">
                          {k.label} <span className="text-[11px] font-normal text-neutral-500">· {k.items} ta mavzu</span>
                        </span>
                        <span className="tabular-nums">
                          <span className="text-neutral-400">{k.first ?? "—"}%</span> → <b style={{ color: tone(k.best ?? 0) }}>{k.best ?? "—"}%</b>
                          {k.first != null && k.best != null && k.best > k.first ? <span className="ml-1 text-[11px] font-black text-[#7ddc5a]">+{k.best - k.first}</span> : null}
                        </span>
                      </div>
                      <div className="relative mt-1 h-2 rounded-full bg-white/[0.06]">
                        <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${k.best ?? 0}%`, background: tone(k.best ?? 0), opacity: 0.85 }} />
                        <div className="absolute inset-y-0 left-0 rounded-full bg-white/40" style={{ width: `${k.first ?? 0}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-1.5 text-[11px] text-neutral-500">Och qism — birinchi ishlaganda, rangli qism — qayta ishlab erishgan eng yaxshi natijasi.</p>
              </div>
            ) : null}

            {p.path.length ? (
              <div>
                <p className="text-sm font-bold">Kurs bo‘yicha yo‘l</p>
                <ul className="mt-2 space-y-2">
                  {p.path.map((c) => {
                    const pc = Math.round((c.done / c.total) * 100);
                    return (
                      <li key={c.course}>
                        <div className="flex items-baseline justify-between text-sm">
                          <span className="font-bold">
                            {c.course}
                            {c.level ? <span className="ml-1.5 rounded-full bg-[#7ddc5a]/15 px-1.5 py-0.5 text-[10px] font-black text-[#7ddc5a]">{c.level}</span> : null}
                          </span>
                          <span className="tabular-nums text-neutral-300">
                            {c.done}/{c.total} dars · <b className="text-white">{pc}%</b>
                          </span>
                        </div>
                        <div className="mt-1 h-2.5 rounded-full bg-white/[0.06]">
                          <div className="h-2.5 rounded-full bg-gradient-to-r from-[#3aa86b] to-[#7ddc5a]" style={{ width: `${Math.max(pc, 2)}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </section>
        );
      })()}

      {/* OXIRGI 30 KUN */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121a17] p-5">
        <p className="text-xs font-bold text-neutral-500">VAZIFALAR — OXIRGI 30 KUN</p>
        {r.week.some((d) => d.status === "missed") ? (
          <p className="mt-2 rounded-xl bg-[#D03B3B]/15 px-3 py-2 text-sm text-[#ff9a9a]">
            ❌ Bajarilmagan: <b>{r.week.filter((d) => d.status === "missed").length} ta vazifa</b> — ro‘yxatda qizil bilan belgilangan.
          </p>
        ) : null}
        {r.week.length ? (
          <ul className="mt-3 space-y-2">
            {r.week.map((d, i) => {
              const s = STATUS[d.status];
              return (
                <li key={i} className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 ${d.status === "missed" ? "bg-[#D03B3B]/10" : "bg-white/[0.04]"}`}>
                  <div className="min-w-0">
                    <p className="text-sm font-bold">{dayLabel(d.date)}</p>
                    <p className="truncate text-[11px] text-neutral-500">{d.title}</p>
                    {d.total ? (
                      <p className="text-[11px] text-neutral-400">
                        {d.total} ta savoldan {d.correct} tasi to‘g‘ri ·{" "}
                        <span className={d.total - (d.correct ?? 0) ? "text-[#ff9a9a]" : "text-[#7ddc5a]"}>{d.total - (d.correct ?? 0)} ta xato</span>
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-black" style={{ color: s.color }}>
                      {s.icon} {s.text}
                    </p>
                    {d.pct != null ? (
                      <p className="text-sm font-black tabular-nums" style={{ color: tone(d.pct) }}>
                        {d.pct}%
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-neutral-400">Oxirgi 30 kunda kunlik vazifa bo‘lmagan.</p>
        )}
      </section>

      {/* OYLIK */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121a17] p-5">
        <p className="text-xs font-bold text-neutral-500">OXIRGI 30 KUN</p>
        {r.month.total ? (
          <div className="mt-3 grid grid-cols-2 gap-2 text-center">
            {[
              { l: "Bajarilgan", v: `${r.month.done + r.month.late}/${r.month.total}`, c: tone(Math.round(((r.month.done + r.month.late) / r.month.total) * 100)) },
              { l: "O‘rtacha baho", v: r.month.avg == null ? "—" : `${r.month.avg}%`, c: r.month.avg == null ? "#a3a3a3" : tone(r.month.avg) },
              { l: "Bajarilmagan", v: String(r.month.missed), c: r.month.missed ? "#ff8a8a" : "#7ddc5a" },
              { l: "Kech bajarilgan", v: String(r.month.late), c: r.month.late ? "#FAB219" : "#7ddc5a" },
            ].map((x) => (
              <div key={x.l} className="rounded-xl bg-white/[0.04] px-2 py-3">
                <p className="text-2xl font-black tabular-nums" style={{ color: x.c }}>
                  {x.v}
                </p>
                <p className="text-[11px] font-bold text-neutral-500">{x.l}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-neutral-400">Oxirgi 30 kunda kunlik vazifa bo‘lmagan.</p>
        )}
        {r.selfPaced ? (
          <p className="mt-3 text-sm text-neutral-300">
            🎙 Speaking mavzulari: <b>{r.selfPaced.done}</b> / {r.selfPaced.total} tasi topshirilgan
          </p>
        ) : null}
      </section>

      {/* KURSLARIMIZ */}
      <section className="rounded-2xl border border-[#7ddc5a]/25 bg-gradient-to-br from-[#14231b] to-[#121a17] p-5">
        <p className="text-xs font-bold text-[#7ddc5a]">📚 NSP LANGUAGE CENTER KURSLARI</p>
        <p className="mt-1 text-sm text-neutral-300">Ingliz tili, kimyo, biologiya va turk tili. Saytimizdagi ingliz tili kurslari:</p>
        <ul className="mt-3 space-y-2">
          {r.courses.map((c) => (
            <li key={c.name} className="rounded-xl bg-white/[0.04] px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <b className="text-sm">{c.name}</b>
                {c.level ? <span className="rounded-full bg-[#7ddc5a]/15 px-2 py-0.5 text-[11px] font-black text-[#7ddc5a]">{c.level}</span> : null}
              </div>
              {c.text ? <p className="text-xs text-neutral-400">{c.text}</p> : null}
              <p className="mt-0.5 text-[11px] text-neutral-500">
                {c.levels ? `Darajalar: ${c.levels.join(", ")} · ` : ""}
                {c.lessons ? `${c.lessons} ta dars` : "Tez orada"} · AI tekshiruvi, ovozli speaking, kunlik nazorat
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-neutral-400">Boshqa farzandingizni ham yozdirmoqchimisiz? O‘qituvchiga murojaat qiling.</p>
      </section>

      <p className="pb-4 text-center text-[11px] text-neutral-600">
        Bu sahifa faqat siz uchun. Havolani boshqalarga bermang. Savollar bo‘lsa — o‘qituvchiga murojaat qiling.
      </p>
    </main>
  );
}
