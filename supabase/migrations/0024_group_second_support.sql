-- 0024: guruhga IKKINCHI support (yordamchi) biriktirish imkoni.
--   class_groups.support2_id — ikkinchi mas'ul support. Ikkalasi ham guruhni ko'radi va ishlaydi.
alter table public.class_groups
  add column if not exists support2_id uuid references public.profiles (id) on delete set null;

alter table public.class_groups
  drop constraint if exists class_groups_support2_distinct;
alter table public.class_groups
  add constraint class_groups_support2_distinct check (support2_id is null or support2_id is distinct from support_id);
