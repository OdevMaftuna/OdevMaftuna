"use server";

import { z } from "zod";
import { requireTeacher } from "@/lib/auth";
import { ensureParentToken, renewParentToken } from "@/lib/parent";
import { createAdminClient } from "@/lib/supabase/admin";

/** O'quvchining ota-ona havolasi (token). renew=true — eski havola bekor qilinib, yangisi beriladi. */
export async function getParentLink(studentId: string, renew = false): Promise<{ token?: string; error?: string }> {
  const me = await requireTeacher();
  if (!z.uuid().safeParse(studentId).success) return { error: "Noto‘g‘ri so‘rov." };
  const token = renew ? await renewParentToken(studentId, me.id) : await ensureParentToken(studentId, me.id);
  return token ? { token } : { error: "Havolani yaratib bo‘lmadi." };
}

/** Guruhdagi barcha o'quvchilarning ota-ona havolalari (yo'q bo'lsa — yaratiladi). Hisobi yo'qlar token'siz qaytadi. */
export async function getGroupParentLinks(groupId: string): Promise<{ rows?: { name: string; phone: string | null; token: string | null }[]; error?: string }> {
  const me = await requireTeacher();
  if (!z.uuid().safeParse(groupId).success) return { error: "Noto‘g‘ri so‘rov." };
  const { data } = await createAdminClient().from("group_members").select("student_id, full_name, phone").eq("group_id", groupId).eq("status", "approved").order("full_name");
  const list = (data ?? []) as { student_id: string | null; full_name: string; phone: string | null }[];
  const rows = await Promise.all(
    list.map(async (m) => ({ name: m.full_name, phone: m.phone, token: m.student_id ? await ensureParentToken(m.student_id, me.id) : null })),
  );
  return { rows };
}
