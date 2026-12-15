import { Badge } from "@/components/ui";
import type { StoredFeedback } from "@/lib/ai/feedback";
import { CRITERION_LABELS, SPEAKING_CRITERIA, type SpeakingDetail } from "@/lib/ai/speaking-feedback";
import { SpeakButton } from "./lesson-ui";

/** Batafsil speaking izohi: mezonlar, talaffuz, yaxshiroq gaplar, namuna javob. */

const same = (a: string, b: string) => a.trim().toLowerCase().replace(/[.!?]+$/, "") === b.trim().toLowerCase().replace(/[.!?]+$/, "");

/** Gap ichida xato aytilgan so'zni ajratib ko'rsatadi. */
function Highlight({ sentence, word }: { sentence: string; word: string }) {
  const at = word ? sentence.toLowerCase().indexOf(word.toLowerCase()) : -1;
  if (at < 0) return <>{sentence}</>;
  return (
    <>
      {sentence.slice(0, at)}
      <mark className="rounded bg-red-50 px-1 font-semibold text-red-700">{sentence.slice(at, at + word.length)}</mark>
      {sentence.slice(at + word.length)}
    </>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 leading-relaxed text-neutral-700">
        {items.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

export function SpeakingFeedbackView({ feedback, d, checked }: { feedback: StoredFeedback; d: SpeakingDetail; checked: number[] }) {
  const recNo = (n: number) => checked[n - 1];
  return (
    <div className="space-y-6">
      <div>
        <Badge tone="sun">Ko‘rsatgan darajangiz: {d.level}</Badge>
        <p className="mt-2 leading-relaxed">{feedback.summary}</p>
      </div>

      <div>
        <h3 className="text-sm font-semibold">Mezonlar bo‘yicha baho</h3>
        <ul className="mt-2 space-y-3">
          {SPEAKING_CRITERIA.map((c) => {
            const p = Math.round(Math.min(100, Math.max(0, d.criteria[c].percent)));
            return (
              <li key={c}>
                <div className="flex items-center justify-between">
                  <span className="font-medium">{CRITERION_LABELS[c]}</span>
                  <b className="tabular-nums">{p}%</b>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-neutral-200">
                  <div className={`h-full rounded-full ${p >= 75 ? "bg-emerald-600" : p >= 60 ? "bg-sun-400" : "bg-red-500"}`} style={{ width: `${p}%` }} />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600">{d.criteria[c].comment}</p>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h3 className="text-sm font-semibold">
          🗣 Talaffuz xatolari <span className="font-normal text-neutral-500">({d.pronunciation.length})</span>
        </h3>
        {d.pronunciation.length === 0 ? (
          <p className="mt-1.5 text-emerald-700">Aniq talaffuz xatosi eshitilmadi.</p>
        ) : (
          <ol className="mt-2 space-y-2.5">
            {d.pronunciation.map((p, i) => (
              <li key={i} className="rounded-xl border border-neutral-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div translate="no" className="min-w-0">
                    <p lang="en" className="text-base font-semibold text-emerald-700">
                      {p.word} <span className="text-sm font-normal text-neutral-500">{p.ipa}</span>
                    </p>
                    <p className="mt-0.5">
                      Shunday ayting: <b className="text-emerald-700">{p.say}</b>
                    </p>
                    <p className="text-neutral-600">
                      Sizda eshitildi: <span className="text-red-700">{p.heard}</span>
                    </p>
                  </div>
                  <SpeakButton text={p.word} small />
                </div>
                <p lang="en" translate="no" className="mt-2 border-l-4 border-neutral-200 pl-2 text-neutral-700">
                  <Highlight sentence={p.sentence} word={p.word} />
                </p>
                <p className="mt-2 leading-relaxed text-neutral-600">💡 {p.tip}</p>
                {recNo(p.recording) ? <p className="mt-1 text-xs text-neutral-500">{recNo(p.recording)}-ovoz</p> : null}
              </li>
            ))}
          </ol>
        )}
      </div>

      {d.sentences.length ? (
        <div>
          <h3 className="text-sm font-semibold">✍️ Shunday desangiz yaxshiroq</h3>
          <ol className="mt-2 space-y-2.5">
            {d.sentences.map((s, i) => {
              const wrong = !same(s.original, s.corrected);
              return (
                <li key={i} className="rounded-xl border border-neutral-200 p-3">
                  <div translate="no" className="space-y-1.5">
                    <p>
                      <span className="text-xs text-neutral-500">Siz aytdingiz{recNo(s.recording) ? ` (${recNo(s.recording)}-ovoz)` : ""}:</span>
                      <br />
                      <span lang="en" className={wrong ? "text-red-700" : "text-neutral-700"}>{s.original}</span>
                    </p>
                    {wrong ? (
                      <p>
                        <span className="text-xs text-neutral-500">To‘g‘risi:</span>
                        <br />
                        <span lang="en" className="font-medium text-emerald-700">{s.corrected}</span>
                      </p>
                    ) : null}
                    {same(s.better, s.corrected) ? null : (
                      <div className="flex items-start justify-between gap-2">
                        <p>
                          <span className="text-xs text-neutral-500">Yanada yaxshisi:</span>
                          <br />
                          <span lang="en" className="font-semibold text-sun-700">{s.better}</span>
                        </p>
                        <SpeakButton text={s.better} small />
                      </div>
                    )}
                  </div>
                  <p className="mt-2 leading-relaxed text-neutral-600">{s.explain}</p>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}

      {d.model_answer.trim() ? (
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">⭐ Javobingizning kuchli varianti</h3>
            <SpeakButton text={d.model_answer} small />
          </div>
          <p lang="en" translate="no" className="mt-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 leading-7">{d.model_answer}</p>
          <p className="mt-1 text-xs text-neutral-500">Tinglang, ortidan takrorlang, keyin o‘z so‘zlaringiz bilan qayta ayting.</p>
        </div>
      ) : null}

      <List title="Yaxshi chiqqan joylar" items={feedback.strengths} />
      <List title="Keyingi qadamlar" items={feedback.suggestions} />
      <p className="text-xs text-neutral-500">Bu tahlilni AI tayyorladi, ba’zan xato eshitishi mumkin. Shubha bo‘lsa, ustozingizdan so‘rang.</p>
    </div>
  );
}
