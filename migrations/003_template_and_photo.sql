alter table cvs
  add column if not exists template_id text not null default 'sidebar';

alter table cvs
  add column if not exists photo_data text;

create index if not exists cvs_template_id_idx on cvs (template_id);
