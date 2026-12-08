import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * BLOKLANGAN O'QUVCHILAR (0025): "kiritmaslik" belgisi.
 * Bloklangan telefon, email yoki hisob bilan saytda qayta ro'yxatdan o'tib ham,
 * guruhga qo'shib ham bo'lmaydi. Jadval faqat server orqali o'qiladi.
 */
export async function isBlocked(by: { phone?: string | null; email?: string | null; studentId?: string | null }): Promise<boolean> {
  const or: string[] = [];
  if (by.phone) or.push(`phone.eq.${by.phone}`);
  if (by.email) or.push(`email.eq.${by.email.toLowerCase()}`);
  if (by.studentId) or.push(`student_id.eq.${by.studentId}`);
  if (!or.length) return false;
  const { data, error } = await createAdminClient().from("blocked_contacts").select("id").or(or.join(",")).limit(1);
  if (error) return false;
  return (data ?? []).length > 0;
}

export const BLOCKED_MSG = "🚫 Bu o‘quvchi bloklangan (kiritilmaydi). Avval blokdan chiqaring.";
