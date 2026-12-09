"use client";

import { useState, useTransition } from "react";
import { getParentLink } from "@/app/actions/parent";
import { btn } from "@/components/ui";

/** "Ota-ona havolasi": maxsus havolani olish, nusxalash va Telegram orqali yuborish. */
export function ParentLinkButton({ studentId, name }: { studentId: string; name: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const load = (renew = false) =>
    start(async () => {
      const r = await getParentLink(studentId, renew);
      if (r.error || !r.token) return setMsg(r.error ?? "Xato.");
      setUrl(`${window.location.origin}/ota-ona/${r.token}`);
      setMsg(renew ? "✓ Yangi havola tayyor. Eski havola endi ochilmaydi." : null);
    });

  if (!url)
    return (
      <button type="button" className={btn.secondary} disabled={pending} onClick={() => load()}>
        {pending ? "…" : "👨‍👩‍👧 Ota-ona havolasi"}
      </button>
    );

  const text = `Assalomu alaykum! ${name}ning NSP saytidagi kunlik uy vazifalari va natijalarini shu havola orqali kuzatishingiz mumkin:`;
  return (
    <div className="w-full space-y-2 rounded-xl border border-brand-200 bg-surface p-3 sm:w-[420px]">
      <p className="text-xs font-bold text-neutral-500">👨‍👩‍👧 Ota-ona havolasi — parolsiz, faqat shu o‘quvchi uchun</p>
      <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="h-10 w-full rounded-lg border border-brand-200 bg-transparent px-2 text-xs" />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btn.small}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setMsg("✓ Nusxalandi");
            } catch {
              setMsg("Nusxalab bo‘lmadi — havolani qo‘lda belgilab oling.");
            }
          }}
        >
          📋 Nusxalash
        </button>
        <a className={btn.small} target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`}>
          ✈️ Telegram orqali yuborish
        </a>
        <a className={btn.small} target="_blank" rel="noreferrer" href={url}>
          👁 Ko‘rish
        </a>
        <button
          type="button"
          className={btn.smallDanger}
          disabled={pending}
          onClick={() => {
            if (window.confirm("Eski havola bekor qilinadi va yangisi beriladi. Davom etasizmi?")) load(true);
          }}
        >
          ↻ Yangi havola
        </button>
      </div>
      {msg ? <p className="text-xs text-neutral-500">{msg}</p> : null}
    </div>
  );
}
