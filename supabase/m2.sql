-- Milestone 2: run once on an existing database (Supabase SQL editor)
alter table students add column if not exists violations jsonb not null default '[]';
alter table students add column if not exists violation_count int not null default 0;
