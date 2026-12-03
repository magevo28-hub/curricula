alter table cvs
  add column if not exists accent_color text not null default '#3a6ea5';
