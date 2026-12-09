-- 0026: OTA-ONA HAVOLASI. Har bir o'quvchiga bitta maxsus (taxmin qilib bo'lmaydigan) havola:
-- /ota-ona/<token> — ota-ona parolsiz kirib, farzandining kunlik vazifalarini ko'radi.
-- Jadvalni faqat server (service role) o'qiydi; brauzerdan hech kim ko'ra olmaydi.
create table if not exists public.parent_links (
  token text primary key,
  student_id uuid not null unique references public.profiles (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.parent_links enable row level security;
