create table if not exists cvs (
  id text primary key,
  full_name text not null,
  email text not null default '',
  phone text not null default '',
  location text not null default '',
  headline text not null default '',
  summary text not null default '',
  skills text[] not null default '{}',
  experience jsonb not null default '[]',
  education jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cvs_full_name_lower_idx on cvs (lower(full_name));
