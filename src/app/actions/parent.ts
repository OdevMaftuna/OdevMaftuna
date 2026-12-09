"use server";

import { z } from "zod";
import { requireTeacher } from "@/lib/auth";
import { ensureParentToken, renewParentToken } from "@/lib/parent";

/** O'quvchining ota-ona havolasi (token). renew=true — eski havola bekor qilinib, yangisi beriladi. */
export async function getParentLink(studentId: string, renew = false): Promise<{ token?: string; error?: string }> {
  const me = await requireTeacher();
  if (!z.uuid().safeParse(studentId).success) return { error: "Noto‘g‘ri so‘rov." };
  const token = renew ? await renewParentToken(studentId, me.id) : await ensureParentToken(studentId, me.id);
  return token ? { token } : { error: "Havolani yaratib bo‘lmadi." };
}
