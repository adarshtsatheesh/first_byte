-- Milestone 1: run once on an existing database
alter table students add column if not exists r1_done_at timestamptz;
alter table students add column if not exists runs int not null default 0;
