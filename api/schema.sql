-- One row per drawing. Strokes are stored as text: "x,y,x,y;x,y,…" on a 1000×1000 sheet.
create table if not exists drawings (
  id         bigint generated always as identity primary key,
  word       text not null check (char_length(word) between 1 and 32),
  strokes    text not null check (char_length(strokes) between 3 and 60000),
  name       text not null default '' check (char_length(name) <= 24),
  hidden     boolean not null default false, -- set true to take a drawing down
  created_at timestamptz not null default now()
);
create index if not exists drawings_visible on drawings (id desc) where not hidden;
