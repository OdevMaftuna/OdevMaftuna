"use client";

import { useState, type ReactNode } from "react";

/** Haftalik / Oylik almashtirgich: ikkala grafik serverda chiziladi, bu yerda faqat ko'rsatiladi. */
export function PeriodTabs({ tabs }: { tabs: { key: string; label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.key);
  return (
    <div>
      <div role="tablist" className="flex gap-1 rounded-2xl bg-white/[0.05] p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={active === t.key}
            onClick={() => setActive(t.key)}
            className={`flex-1 rounded-xl px-3 py-2 text-sm font-black transition ${
              active === t.key ? "bg-[#7ddc5a] text-[#0b120e] shadow" : "text-neutral-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} role="tabpanel" hidden={active !== t.key} className="mt-4 space-y-5">
          {t.content}
        </div>
      ))}
    </div>
  );
}
