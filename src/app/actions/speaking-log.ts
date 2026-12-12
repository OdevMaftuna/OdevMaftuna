"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { requireStudent } from "@/lib/auth";
import { SPEAKING_BUCKET } from "@/lib/config";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Speaking yozuvida muammo bo'lsa (mikrofon, brauzer, ovozni o'qib bo'lmadi, juda jim...) —
 * o'qituvchi sababini ko'rishi uchun qisqa qayd: speaking/_logs/<o'quvchi>/<vaqt>.json
 * (brauzer nomi bilan). Faqat server yozadi; 3 kundan keyin tozalanadi.
 */
export async function logSpeakingProblem(assignmentId: string, stage: string, message: string): Promise<void> {
  try {
    const profile = await requireStudent();
    if (!z.uuid().safeParse(assignmentId).success) return;
    const h = await headers();
    const body = JSON.stringify({
      at: new Date().toISOString(),
      student: profile.id,
      assignmentId,
      stage: stage.slice(0, 40),
      message: message.slice(0, 500),
      userAgent: (h.get("user-agent") ?? "").slice(0, 400),
    });
    await createAdminClient()
      .storage.from(SPEAKING_BUCKET)
      .upload(`_logs/${profile.id}/${Date.now()}.json`, new Blob([body], { type: "application/json" }), {
        contentType: "application/json",
        upsert: true,
      });
  } catch {
    // qayd yozilmasa ham o'quvchi ishlayveradi
  }
}
