import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDateTime } from "@/lib/datetime";
import { loadParentReport, type ParentDay } from "@/lib/parent";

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

      {/* OXIRGI 7 KUN */}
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
