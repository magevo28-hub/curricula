alter table cvs
  add column if not exists owner_id text not null default '';

create index if not exists cvs_owner_id_idx on cvs (owner_id);
