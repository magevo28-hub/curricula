alter table cvs
  add column if not exists include_references boolean not null default false;

alter table cvs
  add column if not exists cv_references jsonb not null default '[]';
