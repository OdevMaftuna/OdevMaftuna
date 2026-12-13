"use client";

import { useEffect, useState, type ReactNode } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

/** v2: eski "yopdim" belgisi hisobga olinmasin — karta hamma uchun qayta chiqadi. */
const HIDE_KEY = "nsp-install-hidden-v2";
const HIDE_DAYS = 3;

/** Service worker'ni ro'yxatdan o'tkazadi (o'rnatish uchun shart). Root layout'da bir marta. */
export function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);
  return null;
}

/**
 * Qaysi muhitda ochilgan:
 *  - "inapp-android" / "inapp-ios": Telegram, Instagram, Facebook ichidagi brauzer — o'rnatib bo'lmaydi, tashqi brauzerda ochish kerak.
 *  - "ios-safari": Ulashish → Bosh ekranga qo'shish.
 *  - "ios-other": iPhone'dagi Chrome/Firefox — faqat Safari o'rnata oladi.
 *  - "other": Android Chrome, Samsung, kompyuter — tizim tugmasi kelmasa, brauzer menyusi orqali.
 */
type Env = "inapp-android" | "inapp-ios" | "ios-safari" | "ios-other" | "android" | "other";

function detectEnv(): Env {
  const ua = navigator.userAgent;
  const w = window as Window & { TelegramWebview?: unknown; TelegramWebviewProxy?: unknown };
  const isIos = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const inApp = /Telegram|Instagram|FBAN|FBAV|FB_IAB|Line\/|wv\)/i.test(ua) || w.TelegramWebview !== undefined || w.TelegramWebviewProxy !== undefined;
  if (inApp) return isIos ? "inapp-ios" : "inapp-android";
  if (isIos) return /crios|fxios|edgios|opios/i.test(ua) ? "ios-other" : "ios-safari";
  // Android: ko'p ilovalar (video yuklovchilar va h.k.) ichki brauzerini oddiy Chrome deb tanishtiradi —
  // shuning uchun o'rnatish oynasi kelmasa, doim "Chrome'da ochish" taklif qilinadi.
  if (/android/i.test(ua)) return "android";
  return "other";
}

const BTN = "relative mt-3 w-full rounded-2xl py-2.5 text-sm font-black text-[#1d1608] [background:linear-gradient(135deg,#fff3c4,#F5C76A,#f1a93b)]";
const BTN2 = "relative mt-2 w-full rounded-2xl border border-white/15 bg-white/5 py-2.5 text-sm font-bold text-white/85";
const STEPS = "relative mt-3 space-y-1.5 rounded-2xl bg-black/30 p-3 text-[13px] text-white/85";

/**
 * "📲 Bosh ekranga qo'shish" kartasi — har doim chiqadi (ilova sifatida ochilmagan va yopilmagan bo'lsa).
 *  - Brauzer o'rnatish oynasini taklif qilsa: bitta tugma.
 *  - Aks holda — shu qurilma/brauzer uchun qo'lda ko'rsatma.
 */
export function InstallApp() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [env, setEnv] = useState<Env>("other");
  const [hidden, setHidden] = useState(true);
  const [howto, setHowto] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    let dismissed = false;
    try {
      dismissed = Date.now() - Number(window.localStorage.getItem(HIDE_KEY) ?? 0) < HIDE_DAYS * 86_400_000;
    } catch {}
    if (standalone || dismissed) return;
    const t = window.setTimeout(() => {
      setEnv(detectEnv());
      setHidden(false);
    }, 0);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
      setHidden(false);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (hidden) return null;
  const close = () => {
    setHidden(true);
    try {
      window.localStorage.setItem(HIDE_KEY, String(Date.now()));
    } catch {}
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(location.origin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {}
  };
  const openInChrome = () => {
    const { host, pathname, search } = location;
    location.href = `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(location.href)};end`;
  };
  const toggle = (
    <button type="button" onClick={() => setHowto(!howto)} className={BTN}>
      {howto ? "Yopish" : "Qanday o‘rnatiladi?"}
    </button>
  );

  let body: ReactNode;
  if (evt) {
    body = (
      <button
        type="button"
        onClick={async () => {
          await evt.prompt();
          const r = await evt.userChoice.catch(() => null);
          if (r?.outcome === "accepted") setHidden(true);
          setEvt(null);
        }}
        className={BTN}
      >
        📲 O‘rnatish
      </button>
    );
  } else if (env === "inapp-android") {
    body = (
      <>
        <p className="relative mt-3 text-[13px] text-white/75">Sayt boshqa ilova (Telegram va h.k.) ichida ochilgan — bu yerda o‘rnatib bo‘lmaydi. Chrome’da oching:</p>
        <button type="button" onClick={openInChrome} className={BTN}>
          Chrome’da ochish
        </button>
        <button type="button" onClick={copyLink} className={BTN2}>
          {copied ? "✅ Havola nusxalandi" : "Havolani nusxalash"}
        </button>
      </>
    );
  } else if (env === "android") {
    body = (
      <>
        <p className="relative mt-3 text-[13px] text-white/75">
          O‘rnatish uchun sayt <b>Chrome</b> brauzerida ochilgan bo‘lishi kerak. Boshqa ilova ichida ochilgan bo‘lsa — tugmani bosing:
        </p>
        <button type="button" onClick={openInChrome} className={BTN}>
          Chrome’da ochish
        </button>
        <button type="button" onClick={() => setHowto(!howto)} className={BTN2}>
          {howto ? "Yopish" : "Chrome’da turibman — qanday o‘rnataman?"}
        </button>
        {howto ? (
          <ol className={STEPS}>
            <li>
              1. Chrome’ning yuqori o‘ng burchagidagi <b>⋮</b> menyusini bosing
            </li>
            <li>
              2. <b>“Установить приложение” / “Ilovani o‘rnatish”</b> yoki <b>“Добавить на главный экран”</b> ni tanlang
            </li>
            <li>
              3. <b>Установить / O‘rnatish</b> ni bosing — NSP belgisi bosh ekranda paydo bo‘ladi ✅
            </li>
          </ol>
        ) : null}
      </>
    );
  } else if (env === "inapp-ios") {
    body = (
      <>
        <p className="relative mt-3 text-[13px] text-white/75">Sayt Telegram ichida ochilgan — bu yerda o‘rnatib bo‘lmaydi.</p>
        <ol className={STEPS}>
          <li>
            1. Yuqoridagi <b>⋯</b> (yoki pastdagi 🧭) tugmasini bosing
          </li>
          <li>
            2. <b>“Safari’da ochish” / “Open in Safari”</b> ni tanlang
          </li>
          <li>3. Safari’da shu kartadagi ko‘rsatma bo‘yicha o‘rnating</li>
        </ol>
        <button type="button" onClick={copyLink} className={BTN2}>
          {copied ? "✅ Havola nusxalandi — Safari’ga qo‘ying" : "Havolani nusxalash"}
        </button>
      </>
    );
  } else if (env === "ios-other") {
    body = (
      <>
        <p className="relative mt-3 text-[13px] text-white/75">iPhone’da ilovani faqat <b>Safari</b> orqali o‘rnatish mumkin.</p>
        <button type="button" onClick={copyLink} className={BTN}>
          {copied ? "✅ Nusxalandi — Safari’ni ochib qo‘ying" : "Havolani nusxalash"}
        </button>
      </>
    );
  } else if (env === "ios-safari") {
    body = (
      <>
        {toggle}
        {howto ? (
          <ol className={STEPS}>
            <li>
              1. Pastdagi <b>Ulashish</b> tugmasini bosing <span className="rounded bg-white/15 px-1.5">⬆︎</span>
            </li>
            <li>
              2. <b>“На экран «Домой»” / “Add to Home Screen”</b> ni tanlang
            </li>
            <li>
              3. <b>Qo‘shish</b> ni bosing — NSP belgisi bosh ekranda paydo bo‘ladi ✅
            </li>
          </ol>
        ) : null}
      </>
    );
  } else {
    body = (
      <>
        {toggle}
        {howto ? (
          <ol className={STEPS}>
            <li>
              1. Brauzerning yuqori o‘ng burchagidagi <b>⋮</b> menyusini bosing
            </li>
            <li>
              2. <b>“Ilovani o‘rnatish” / “Install app”</b> yoki <b>“Bosh ekranga qo‘shish” / “Add to Home screen”</b> ni tanlang
            </li>
            <li>
              3. <b>O‘rnatish</b> ni bosing — NSP belgisi bosh ekranda paydo bo‘ladi ✅
            </li>
          </ol>
        ) : null}
      </>
    );
  }

  return (
    <div className="relative overflow-clip rounded-[24px] border border-[#F5C76A]/35 p-4" style={{ background: "linear-gradient(120deg,#2c2412 0%,#121a17 60%,#0f1712 100%)" }}>
      <span aria-hidden className="absolute -right-6 -top-8 size-32 rounded-full bg-[#F5C76A] opacity-15 blur-3xl" />
      <div className="relative flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon-192.png" alt="" width={52} height={52} className="size-[52px] shrink-0 rounded-2xl shadow-lg" />
        <div className="min-w-0 flex-1">
          <b className="block text-[15px] text-white">📲 NSP’ni telefoningizga o‘rnating</b>
          <span className="block text-xs text-white/65">Bosh ekranda ilova kabi turadi — bir bosishda ochiladi, brauzer paneli yo‘q.</span>
        </div>
        <button type="button" onClick={close} aria-label="Yopish" className="self-start text-white/40 hover:text-white">
          ✕
        </button>
      </div>
      {body}
    </div>
  );
}
