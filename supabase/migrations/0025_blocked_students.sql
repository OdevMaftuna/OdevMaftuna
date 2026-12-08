-- 0025: o'quvchini guruhdan chiqarish + "kiritmaslik" (bloklash) belgisi.
--   group_members.blocked — guruhdan chiqarilgan va bloklangan (qayta qo'shib bo'lmaydi).
--   blocked_contacts — bloklangan telefon / email / hisob: bu raqam yoki email bilan saytda
--   qayta ro'yxatdan o'tib ham, guruhga qo'shib ham bo'lmaydi. Faqat server (admin client) o'qiydi.
alter table public.group_members
  add column if not exists blocked boolean not null default false,
  add column if not exists block_reason text;

create table if not exists public.blocked_contacts (
  id uuid primary key default gen_random_uuid(),
  phone text,
  email text,
  student_id uuid references public.profiles (id) on delete set null,
  full_name text,
  reason text,
  blocked_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists blocked_contacts_phone_idx on public.blocked_contacts (phone);
create index if not exists blocked_contacts_email_idx on public.blocked_contacts (lower(email));
create index if not exists blocked_contacts_student_idx on public.blocked_contacts (student_id);

-- Siyosatsiz RLS: brauzerdan hech kim o'qiy olmaydi, faqat server (service role).
alter table public.blocked_contacts enable row level security;
