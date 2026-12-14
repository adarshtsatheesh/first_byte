create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  name text not null, class text not null,
  username text unique not null, password text not null,
  coding_q int not null,
  status text not null default 'new',        -- new | in_progress | submitted
  started_at timestamptz, submitted_at timestamptz, r1_done_at timestamptz,
  runs int not null default 0,
  mcq jsonb, mcq_score int not null default 0,
  code text, coding_score int not null default 0, coding_detail jsonb,
  created_at timestamptz not null default now()
);
alter table students enable row level security; -- no policies: only the server (service key) can access
