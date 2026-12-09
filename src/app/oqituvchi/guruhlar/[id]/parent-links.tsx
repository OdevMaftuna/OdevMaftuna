"use client";

import { useState, useTransition } from "react";
import { getGroupParentLinks } from "@/app/actions/parent";

type Row = { name: string; phone: string | null; token: string | null };

/** Guruh bo'yicha ota-ona havolalari: har bir o'quvchi — nusxalash va Telegram orqali yuborish. */
export function ParentLinks({ groupId }: { groupId: string }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const url = (t: string) => `${origin}/ota-ona/${t}`;
  const copy = async (text: string, ok: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMsg(ok);
    } catch {
      setMsg("Nusxalab bo‘lmadi.");
    }
  };

  if (!rows)
    return (
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await getGroupParentLinks(groupId);
            if (r.error || !r.rows) setMsg(r.error ?? "Xato.");
            else setRows(r.rows);
          })
        }
        className="rounded-2xl border border-white/[0.08] bg-[#121a17] px-4 py-3 text-left text-sm font-black text-white hover:border-[#7ddc5a]/60"
      >
        {pending ? "Havolalar tayyorlanmoqda…" : "👨‍👩‍👧 Ota-ona havolalari — butun guruh uchun"}
        {msg ? <span className="ml-2 font-normal text-[#ff8a8a]">{msg}</span> : null}
      </button>
    );

  const withLink = rows.filter((r): r is Row & { token: string } => Boolean(r.token));
  const all = withLink.map((r) => `${r.name}: ${url(r.token)}`).join("\n");
  return (
    <section className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#121a17] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-black text-white">👨‍👩‍👧 Ota-ona havolalari</p>
          <p className="text-xs text-[#808a85]">Har bir havola faqat bitta o‘quvchiniki. Ota-onaga Telegram orqali yuboring — parol kerak emas.</p>
        </div>
        <button type="button" onClick={() => copy(all, `✓ ${withLink.length} ta havola nusxalandi`)} className="rounded-full bg-[#7ddc5a] px-3.5 py-1.5 text-xs font-black text-[#0d1410]">
          📋 Hammasini nusxalash
        </button>
      </div>
      <ul className="divide-y divide-white/[0.06]">
        {rows.map((r) => (
          <li key={`${r.name}-${r.phone}`} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
            <span className="min-w-0">
              <b className="text-white">{r.name}</b>
              {r.phone ? <span className="ml-2 text-xs text-white/40">+{r.phone}</span> : null}
            </span>
            {r.token ? (
              <span className="flex gap-1.5">
                <button type="button" onClick={() => copy(url(r.token!), `✓ ${r.name} havolasi nusxalandi`)} className="rounded-full bg-white/[0.07] px-3 py-1 text-xs font-bold text-white/80 hover:bg-white/[0.12]">
                  📋 Nusxa
                </button>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={`https://t.me/share/url?url=${encodeURIComponent(url(r.token))}&text=${encodeURIComponent(`Assalomu alaykum! ${r.name}ning NSP saytidagi kunlik uy vazifalari va natijalarini shu havola orqali kuzatishingiz mumkin:`)}`}
                  className="rounded-full bg-[#229ED9]/20 px-3 py-1 text-xs font-bold text-[#7cc8ef] hover:bg-[#229ED9]/30"
                >
                  ✈️ Telegram
                </a>
              </span>
            ) : (
              <span className="text-xs text-[#ff8a8a]/80">⛔ Saytda hisobi yo‘q — avval ro‘yxatdan o‘tsin</span>
            )}
          </li>
        ))}
      </ul>
      {msg ? <p className="text-xs text-[#7ddc5a]">{msg}</p> : null}
    </section>
  );
}
