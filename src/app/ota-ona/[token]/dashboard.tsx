import type { GroupUnits, ParentWeek, UnitKind, UnitTopic } from "@/lib/parent";

/** OTA-ONA DASHBOARDI: shkalalar, haftalik/oylik grafiklar va unitlar bo'yicha grammatika / lug'at holati. */

export const tone = (p: number) => (p >= 80 ? "#7ddc5a" : p >= 50 ? "#FAB219" : "#ff8a8a");
const MON = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"];
const MONTHS_FULL = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
export const weekLabel = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${d.getUTCDate()}-${MON[d.getUTCMonth()]}`;
};
export const monthLabel = (ym: string) => MONTHS_FULL[Number(ym.slice(5, 7)) - 1] ?? ym;

const C_GRAM = "#60a5fa";
const C_VOCAB = "#c084fc";
const C_OTHER = "#FAB219";

/* ------------------------------------------------------------------ */
/* SHKALA (yarim doira, strelkali)                                     */
/* ------------------------------------------------------------------ */
export function Gauge({ value, label, sub, color }: { value: number | null; label: string; sub?: string; color?: string }) {
  const cx = 60, cy = 58, r = 46;
  const len = Math.PI * r;
  const v = value == null ? 0 : Math.max(0, Math.min(100, value));
  const c = value == null ? "#525252" : (color ?? tone(v));
  const ang = Math.PI * (1 - v / 100);
  const nx = cx + (r - 10) * Math.cos(ang);
  const ny = cy - (r - 10) * Math.sin(ang);
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  return (
    <div className="flex flex-col items-center rounded-2xl bg-white/[0.04] px-2 pb-2.5 pt-2">
      <svg viewBox="0 0 120 84" className="w-full max-w-[150px]" role="img" aria-label={`${label}: ${value ?? "—"}%`}>
        {/* Rangli zonalar: qizil / sariq / yashil */}
        <path d={arc} fill="none" stroke="#ff8a8a" strokeOpacity="0.16" strokeWidth="10" strokeDasharray={`${len * 0.5} ${len}`} />
        <path d={arc} fill="none" stroke="#FAB219" strokeOpacity="0.16" strokeWidth="10" strokeDasharray={`0 ${len * 0.5} ${len * 0.3} ${len}`} />
        <path d={arc} fill="none" stroke="#7ddc5a" strokeOpacity="0.16" strokeWidth="10" strokeDasharray={`0 ${len * 0.8} ${len * 0.2} ${len}`} />
        <path d={arc} fill="none" stroke={c} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${Math.max(0.01, (len * v) / 100)} ${len}`} />
        {Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI * (1 - i / 10);
          const r1 = r + 7, r2 = r + (i % 5 ? 9 : 11);
          return <line key={i} x1={cx + r1 * Math.cos(a)} y1={cy - r1 * Math.sin(a)} x2={cx + r2 * Math.cos(a)} y2={cy - r2 * Math.sin(a)} stroke="#ffffff" strokeOpacity={i % 5 ? 0.18 : 0.4} strokeWidth="1" />;
        })}
        {value != null ? (
          <>
            <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx={cx} cy={cy} r="4" fill="#ffffff" />
          </>
        ) : null}
        <text x={cx} y={cy + 21} fontSize="17" fontWeight="900" fill={c} textAnchor="middle">
          {value == null ? "—" : `${value}%`}
        </text>
      </svg>
      <p className="-mt-0.5 text-center text-[12px] font-black leading-tight">{label}</p>
      {sub ? <p className="text-center text-[10.5px] leading-tight text-neutral-500">{sub}</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DAVR GRAFIGI: ustun — o'rtacha baho, chiziq — bajarilgan vazifalar % */
/* ------------------------------------------------------------------ */
export function PeriodChart({ data, label, unit }: { data: ParentWeek[]; label: (s: string) => string; unit: string }) {
  if (!data.some((w) => w.total)) return <p className="text-sm text-neutral-500">Bu davrda kunlik vazifa bo‘lmagan.</p>;
  const W = 320, H = 178, L = 26, R = 8, T = 16, B = 132;
  const slot = (W - L - R) / data.length;
  const y = (v: number) => B - ((B - T) * v) / 100;
  const pts = data.map((w, i) => (w.total ? { x: L + slot * i + slot / 2, y: y((w.done / w.total) * 100) } : null)).filter((p): p is { x: number; y: number } => Boolean(p));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${unit} natijalar grafigi`}>
      <defs>
        <linearGradient id={`pc-${unit}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#ffffff" strokeOpacity={v ? 0.06 : 0.2} />
          {v % 50 === 0 ? (
            <text x={L - 4} y={y(v) + 3} fontSize="8" fill="#737373" textAnchor="end">
              {v}%
            </text>
          ) : null}
        </g>
      ))}
      {data.map((w, i) => {
        const bw = Math.min(slot * 0.58, 30);
        const x = L + slot * i + (slot - bw) / 2;
        return (
          <g key={i}>
            {w.avg != null ? (
              <>
                <rect x={x} y={y(w.avg)} width={bw} height={Math.max(1, B - y(w.avg))} rx="4" fill={tone(w.avg)} fillOpacity="0.85" />
                <rect x={x} y={y(w.avg)} width={bw} height={Math.max(1, B - y(w.avg))} rx="4" fill={`url(#pc-${unit})`} />
                <text
                  x={x + bw / 2}
                  y={B - y(w.avg) > 18 ? y(w.avg) + 12 : y(w.avg) - 3}
                  fontSize="8.5"
                  fontWeight="900"
                  fill={B - y(w.avg) > 18 ? "#0b120e" : tone(w.avg)}
                  textAnchor="middle"
                >
                  {w.avg}
                </text>
              </>
            ) : (
              <text x={x + bw / 2} y={B - 4} fontSize="8" fill="#525252" textAnchor="middle">
                —
              </text>
            )}
            <text x={x + bw / 2} y={B + 12} fontSize="7.5" fill="#a3a3a3" textAnchor="middle">
              {label(w.start)}
            </text>
            <text x={x + bw / 2} y={B + 22} fontSize="7" fill="#737373" textAnchor="middle">
              {w.total ? `${w.done}/${w.total}` : ""}
            </text>
          </g>
        );
      })}
      {pts.length > 1 ? <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.6" strokeDasharray="3 3" /> : null}
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2.8" fill="#ffffff" />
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

/* ------------------------------------------------------------------ */
/* MASHQLAR: davr bo'yicha ishlangan grammatika / lug'at mavzulari     */
/* ------------------------------------------------------------------ */
export function PracticeChart({ data, label }: { data: ParentWeek[]; label: (s: string) => string }) {
  const sum = (w: ParentWeek) => w.gram + w.vocab + w.other;
  const max = Math.max(...data.map(sum));
  if (!max) return <p className="text-sm text-neutral-500">Bu davrda grammatika yoki lug‘at mashqi ishlanmagan.</p>;
  const hasOther = data.some((w) => w.other);
  const W = 320, H = 150, L = 10, R = 10, T = 14, B = 116;
  const slot = (W - L - R) / data.length;
  const h = (v: number) => ((B - T) * v) / max;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Mashq mavzulari grafigi">
      <line x1={L} x2={W - R} y1={B} y2={B} stroke="#ffffff" strokeOpacity="0.2" />
      {data.map((w, i) => {
        const bw = Math.min(slot * 0.58, 30);
        const x = L + slot * i + (slot - bw) / 2;
        let top = B;
        const segs = [
          { v: w.gram, c: C_GRAM },
          { v: w.vocab, c: C_VOCAB },
          { v: w.other, c: C_OTHER },
        ].filter((s) => s.v);
        return (
          <g key={i}>
            {segs.map((s, j) => {
              top -= h(s.v);
              return <rect key={j} x={x} y={top} width={bw} height={Math.max(1, h(s.v) - 1)} rx="3" fill={s.c} fillOpacity="0.9" />;
            })}
            {sum(w) ? (
              <text x={x + bw / 2} y={top - 3} fontSize="8.5" fontWeight="800" fill="#e5e5e5" textAnchor="middle">
                {sum(w)}
              </text>
            ) : (
              <text x={x + bw / 2} y={B - 4} fontSize="8" fill="#525252" textAnchor="middle">
                0
              </text>
            )}
            <text x={x + bw / 2} y={B + 12} fontSize="7.5" fill="#a3a3a3" textAnchor="middle">
              {label(w.start)}
            </text>
          </g>
        );
      })}
      <g fontSize="8" fill="#a3a3a3">
        <rect x={L} y={H - 11} width="8" height="8" rx="2" fill={C_GRAM} />
        <text x={L + 12} y={H - 4}>grammatika</text>
        <rect x={L + 66} y={H - 11} width="8" height="8" rx="2" fill={C_VOCAB} />
        <text x={L + 78} y={H - 4}>lug‘at</text>
        {hasOther ? (
          <>
            <rect x={L + 112} y={H - 11} width="8" height="8" rx="2" fill={C_OTHER} />
            <text x={L + 124} y={H - 4}>phrasal / reading</text>
          </>
        ) : null}
      </g>
    </svg>
  );
}

/** Test savollarida to'g'ri javoblar ulushi — davr bo'yicha chiziqli shkalalar. */
export function AccuracyStrip({ data, label }: { data: ParentWeek[]; label: (s: string) => string }) {
  if (!data.some((w) => w.acc != null)) return null;
  return (
    <div className="flex items-end gap-1.5">
      {data.map((w, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <span className="text-[10px] font-black tabular-nums" style={{ color: w.acc == null ? "#525252" : tone(w.acc) }}>
            {w.acc == null ? "—" : `${w.acc}%`}
          </span>
          <div className="flex h-14 w-full max-w-[22px] items-end rounded-md bg-white/[0.06]">
            <div className="w-full rounded-md" style={{ height: `${w.acc ?? 0}%`, background: w.acc == null ? "transparent" : tone(w.acc) }} />
          </div>
          <span className="text-[9px] text-neutral-500">{label(w.start)}</span>
        </div>
      ))}
    </div>
  );
}

/** Davr xulosasi: bajarildi, o'rtacha baho, mashq mavzulari (oxirgi davr). */
export function PeriodSummary({ data, name }: { data: ParentWeek[]; name: string }) {
  const last = data[data.length - 1];
  const prev = data.length > 1 ? data[data.length - 2] : null;
  if (!last) return null;
  const diff = last.avg != null && prev?.avg != null ? last.avg - prev.avg : null;
  const cells: { l: string; v: string; c: string; d?: number | null }[] = [
    { l: `Vazifalar (${name})`, v: last.total ? `${last.done}/${last.total}` : "—", c: last.total ? tone(Math.round((last.done / last.total) * 100)) : "#a3a3a3" },
    { l: "O‘rtacha baho", v: last.avg == null ? "—" : `${last.avg}%`, c: last.avg == null ? "#a3a3a3" : tone(last.avg), d: diff },
    { l: "Grammatika", v: String(last.gram), c: C_GRAM },
    { l: "Lug‘at", v: String(last.vocab), c: C_VOCAB },
  ];
  return (
    <div className="grid grid-cols-4 gap-1.5 text-center">
      {cells.map((x) => (
        <div key={x.l} className="rounded-xl bg-white/[0.04] px-1 py-2">
          <p className="text-lg font-black tabular-nums leading-none" style={{ color: x.c }}>
            {x.v}
          </p>
          {x.d != null && x.d !== 0 ? (
            <p className="text-[10px] font-black" style={{ color: x.d > 0 ? "#7ddc5a" : "#ff8a8a" }}>
              {x.d > 0 ? `▲ +${x.d}` : `▼ ${x.d}`}
            </p>
          ) : null}
          <p className="mt-0.5 text-[10px] font-bold leading-tight text-neutral-500">{x.l}</p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UNITLAR                                                              */
/* ------------------------------------------------------------------ */
const ST: Record<UnitTopic["status"], { icon: string; text: string; color: string; bg: string }> = {
  mastered: { icon: "✅", text: "o‘zlashtirdi", color: "#7ddc5a", bg: "rgba(125,220,90,0.10)" },
  done: { icon: "🟡", text: "ishladi", color: "#FAB219", bg: "rgba(250,178,25,0.10)" },
  started: { icon: "✏️", text: "boshlagan", color: "#93c5fd", bg: "rgba(147,197,253,0.08)" },
  todo: { icon: "⚪", text: "ishlanmagan", color: "#737373", bg: "rgba(255,255,255,0.03)" },
};
const KIND_LABEL: Record<UnitKind, { label: string; icon: string; color: string }> = {
  grammar: { label: "Grammatika", icon: "📐", color: C_GRAM },
  vocab: { label: "Lug‘at", icon: "📖", color: C_VOCAB },
  phrasal: { label: "Phrasal verbs", icon: "🔗", color: C_OTHER },
  reading: { label: "Reading", icon: "📰", color: C_OTHER },
};
const KIND_ORDER: UnitKind[] = ["grammar", "vocab", "phrasal", "reading"];

function TopicList({ kind, items }: { kind: UnitKind; items: UnitTopic[] }) {
  if (!items.length) return null;
  const k = KIND_LABEL[kind];
  const done = items.filter((t) => t.pct != null).length;
  return (
    <div>
      <p className="mb-1 flex items-center justify-between text-[11px] font-black" style={{ color: k.color }}>
        <span>
          {k.icon} {k.label.toUpperCase()}
        </span>
        <span className="tabular-nums text-neutral-400">
          {done}/{items.length} ishlangan
        </span>
      </p>
      <ul className="space-y-1">
        {items.map((t) => {
          const s = ST[t.status];
          return (
            <li key={t.code} className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5" style={{ background: s.bg }}>
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-bold">
                  <span className="mr-1 text-neutral-500">{t.code}</span>
                  {t.title}
                </p>
                {t.titleUz ? <p className="truncate text-[10.5px] text-neutral-500">{t.titleUz}</p> : null}
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[11px] font-black" style={{ color: s.color }}>
                  {s.icon} {t.pct != null ? `${t.pct}%` : s.text}
                </p>
                {t.tries > 1 ? <p className="text-[9.5px] text-neutral-500">{t.tries} marta</p> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function MiniBar({ done, mastered, total, color }: { done: number; mastered: number; total: number; color: string }) {
  return (
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
      <div className="absolute inset-y-0 left-0 rounded-full opacity-40" style={{ width: `${(done / total) * 100}%`, background: color }} />
      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(mastered / total) * 100}%`, background: color }} />
    </div>
  );
}

export function UnitsBoard({ data }: { data: GroupUnits }) {
  const kinds = KIND_ORDER.filter((k) => data.totals[k].total);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-base font-black">
            {data.course}
            {data.level ? <span className="ml-1.5 rounded-full bg-[#7ddc5a]/15 px-1.5 py-0.5 text-[10px] font-black text-[#7ddc5a]">{data.level}</span> : null}
          </p>
          {data.groups.length ? <p className="text-[11px] text-neutral-500">Guruh: {data.groups.join(", ")}</p> : null}
        </div>
        {data.currentUnit != null ? (
          <span className="rounded-full bg-[#7ddc5a] px-2.5 py-1 text-[11px] font-black text-[#0b120e]">📍 Guruh hozir: Unit {data.currentUnit}</span>
        ) : null}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {kinds.map((k) => {
          const t = data.totals[k];
          const pc = Math.round((t.done / t.total) * 100);
          return (
            <div key={k} className="rounded-xl bg-white/[0.04] px-3 py-2.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-black" style={{ color: KIND_LABEL[k].color }}>
                  {KIND_LABEL[k].icon} {KIND_LABEL[k].label}
                </span>
                <span className="tabular-nums text-neutral-300">
                  <b className="text-white">{t.done}</b>/{t.total} · {pc}%
                </span>
              </div>
              <div className="mt-1.5">
                <MiniBar {...t} color={KIND_LABEL[k].color} />
              </div>
              <p className="mt-1 text-[10.5px] text-neutral-500">
                {t.mastered} tasi o‘zlashtirilgan (80%+), {t.done - t.mastered} tasini qayta ishlash kerak
              </p>
            </div>
          );
        })}
      </div>

      {/* Unit xaritasi: har bir mavzu — bitta katakcha */}
      <div className="rounded-xl bg-white/[0.03] p-2.5">
        <p className="mb-1.5 text-[11px] font-bold text-neutral-500">UNIT XARITASI — har katak bitta mavzu</p>
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-1">
          {data.units.map((u) => (
            <div key={u.unit} className="contents">
              <span className={`text-[10.5px] font-black tabular-nums ${u.unit === data.currentUnit ? "text-[#7ddc5a]" : "text-neutral-400"}`}>
                {u.unit === 0 ? "Kirish" : u.unit === 99 ? "Fe’llar" : `U${u.unit}`}
              </span>
              <div className="flex flex-wrap gap-0.5">
                {KIND_ORDER.flatMap((k) =>
                  u[k].map((t) => (
                    <span
                      key={`${k}-${t.code}`}
                      title={`${KIND_LABEL[k].label}: ${t.title} — ${t.pct != null ? `${t.pct}%` : ST[t.status].text}`}
                      className="h-3.5 w-3.5 rounded-[4px] border"
                      style={{
                        borderColor: KIND_LABEL[k].color,
                        background: t.status === "todo" ? "transparent" : t.status === "started" ? `${KIND_LABEL[k].color}33` : t.status === "done" ? `${KIND_LABEL[k].color}88` : KIND_LABEL[k].color,
                      }}
                    />
                  )),
                )}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-neutral-500">
          <span>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style={{ background: C_GRAM }} />
            grammatika
          </span>
          <span>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style={{ background: C_VOCAB }} />
            lug‘at
          </span>
          <span>to‘q — o‘zlashtirdi · och — ishladi · bo‘sh — ishlanmagan</span>
        </p>
      </div>

      <div className="space-y-1.5">
        {data.units.map((u) => {
          const all = KIND_ORDER.flatMap((k) => u[k]);
          const done = all.filter((t) => t.pct != null).length;
          const pc = all.length ? Math.round((done / all.length) * 100) : 0;
          const isCur = u.unit === data.currentUnit;
          return (
            <details key={u.unit} open={isCur} className={`group rounded-xl border ${isCur ? "border-[#7ddc5a]/40 bg-[#7ddc5a]/[0.05]" : "border-white/[0.06] bg-white/[0.02]"}`}>
              <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-2.5">
                <span className="w-14 shrink-0 text-sm font-black">{u.unit === 0 ? "Kirish" : `Unit ${u.unit}`}</span>
                <div className="flex-1">
                  <div className="h-1.5 rounded-full bg-white/[0.07]">
                    <div className="h-1.5 rounded-full" style={{ width: `${pc}%`, background: tone(pc) }} />
                  </div>
                </div>
                <span className="w-24 shrink-0 text-right text-[11px] tabular-nums text-neutral-400">
                  {KIND_ORDER.filter((k) => u[k].length)
                    .map((k) => `${KIND_LABEL[k].icon}${u[k].filter((t) => t.pct != null).length}/${u[k].length}`)
                    .join(" ")}
                </span>
                <span className="text-neutral-500 transition group-open:rotate-90">›</span>
              </summary>
              <div className="space-y-3 px-3 pb-3">
                {isCur ? <p className="text-[11px] font-bold text-[#7ddc5a]">📍 Guruh kunlik darslarda hozir shu unitda</p> : null}
                {KIND_ORDER.map((k) => (
                  <TopicList key={k} kind={k} items={u[k]} />
                ))}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
