-- PhytoVigie : base de données complète (Supabase / PostgreSQL 14+).
-- À coller dans Supabase > SQL Editor, puis « Run ». Peut être relancé sans perte de données.
--
-- Principe de sécurité : les tables sont dans le schéma privé « phyto », invisible de l'API.
-- L'application n'atteint que les fonctions public.phyto_*, qui vérifient la session,
-- le rôle et l'entreprise à chaque appel. La clé publique du site ne donne donc aucun accès seule.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists phyto;
revoke all on schema phyto from public;

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;

-- ───────────── Tables ─────────────
create table if not exists phyto.companies (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9][a-z0-9-]{1,29}$'),
  name text not null check (length(name) between 1 and 80),
  active boolean not null default true,
  is_admin boolean not null default false,
  rev bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists phyto.users (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references phyto.companies(id),
  name text not null check (length(btrim(name)) between 1 and 60),
  role text not null check (role in ('admin','principal','agent')),
  pass_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists users_name on phyto.users (company_id, lower(btrim(name)));

create table if not exists phyto.sessions (
  token_hash bytea primary key,
  user_id uuid not null references phyto.users(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_user on phyto.sessions (user_id);

create table if not exists phyto.login_failures (key text not null, at timestamptz not null default now());
create index if not exists login_failures_key on phyto.login_failures (key, at);

create table if not exists phyto.ops (
  company_id uuid not null references phyto.companies(id),
  id uuid not null,
  at timestamptz not null default now(),
  primary key (company_id, id)
);

create table if not exists phyto.plots (
  id uuid primary key,
  company_id uuid not null references phyto.companies(id),
  name text not null check (length(btrim(name)) between 1 and 80),
  kind text not null check (kind in ('serre','champ')),
  crop text not null check (length(crop) <= 40),
  variety text check (length(variety) <= 80),
  area_ha numeric check (area_ha >= 0 and area_ha < 100000),
  rows int not null default 20 check (rows between 1 and 500),
  planted date,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  archived boolean not null default false,
  rev bigint not null
);
-- Secteurs (1 = parcelle complète) et suppression : ajoutés après la première version.
alter table phyto.plots add column if not exists sectors int not null default 1 check (sectors between 1 and 50);
alter table phyto.plots add column if not exists deleted boolean not null default false;
alter table phyto.plots add column if not exists deleted_by text;
alter table phyto.plots add column if not exists deleted_at timestamptz;
create index if not exists plots_rev on phyto.plots (company_id, rev);

create table if not exists phyto.observations (
  id uuid primary key,
  company_id uuid not null references phyto.companies(id),
  plot_id uuid not null references phyto.plots(id),
  date date not null,
  category text not null check (category in ('maladie','ravageur','virus','carence','exces','anomalie')),
  problem text check (length(problem) <= 60),
  problem_text text check (length(problem_text) <= 120),
  severity int not null check (severity between 1 and 5),
  affected int check (affected between 0 and 10000000),
  checked int check (checked between 0 and 10000000),
  organs text[] not null default '{}' check (cardinality(organs) <= 12),
  notes text check (length(notes) <= 4000),
  x double precision check (x between 0 and 1),
  y double precision check (y between 0 and 1),
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  place text check (length(place) <= 120),
  status text not null default 'actif' check (status in ('actif','traite','resolu')),
  cur_severity int not null check (cur_severity between 1 and 5),
  last_seen date not null,
  deleted boolean not null default false,
  author_id uuid not null references phyto.users(id),
  author_name text not null,
  created_at timestamptz not null default now(),
  rev bigint not null,
  check (affected is null or checked is null or affected <= checked)
);
create index if not exists observations_rev on phyto.observations (company_id, rev);

-- Suivis, corrections et suppressions : rien n'est jamais effacé de cette table.
create table if not exists phyto.events (
  id uuid primary key,
  company_id uuid not null references phyto.companies(id),
  obs_id uuid not null references phyto.observations(id),
  kind text not null check (kind in ('suivi','correction','suppression')),
  date date not null,
  severity int check (severity between 1 and 5),
  status text check (status in ('actif','traite','resolu')),
  note text check (length(note) <= 4000),
  changes jsonb,
  author_name text not null,
  created_at timestamptz not null default now(),
  rev bigint not null
);
create index if not exists events_rev on phyto.events (company_id, rev);
create index if not exists events_obs on phyto.events (obs_id);

create table if not exists phyto.photos (
  id uuid primary key,
  company_id uuid not null references phyto.companies(id),
  obs_id uuid not null references phyto.observations(id),
  event_id uuid,
  thumb text not null check (length(thumb) < 40000 and thumb ~ '^data:image/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$'),
  mime text not null check (mime in ('image/jpeg','image/webp','image/png')),
  data bytea not null check (octet_length(data) between 1 and 900000),
  author_name text not null,
  created_at timestamptz not null default now(),
  rev bigint not null
);
create index if not exists photos_rev on phyto.photos (company_id, rev);
create index if not exists photos_obs on phyto.photos (obs_id);

-- Deuxième barrière : même si le schéma était exposé un jour, aucune ligne n'est lisible.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'phyto' loop
    execute format('alter table phyto.%I enable row level security', t);
  end loop;
end $$;

-- ───────────── Fonctions internes ─────────────
create or replace function phyto.next_rev(p_company uuid) returns bigint
language sql set search_path = phyto, pg_temp as
$$ update phyto.companies set rev = rev + 1 where id = p_company returning rev $$;

create or replace function phyto.hash_password(p text) returns text
language plpgsql set search_path = phyto, extensions, pg_temp as $$
begin
  -- bcrypt ignore ce qui dépasse 72 octets : on le refuse plutôt que de le tronquer.
  if p is null or length(p) < 8 or octet_length(p) > 72 then raise exception 'WEAK_PASSWORD'; end if;
  return crypt(p, gen_salt('bf', 10));
end $$;

create or replace function phyto.auth(p_token text) returns phyto.users
language plpgsql set search_path = phyto, pg_temp as $$
declare u phyto.users;
begin
  select us.* into u from phyto.sessions s
    join phyto.users us on us.id = s.user_id
    join phyto.companies c on c.id = us.company_id
   where s.token_hash = sha256(convert_to(coalesce(p_token,''),'UTF8'))
     and s.expires_at > now() and us.active and c.active;
  if u.id is null then raise exception 'SESSION'; end if;
  return u;
end $$;

-- À lancer une seule fois dans le SQL Editor (ou plus tard pour réinitialiser le mot de passe) :
--   select phyto.install_admin('Votre nom', 'votre mot de passe');
create or replace function phyto.install_admin(p_name text, p_password text, p_code text default 'iainas') returns text
language plpgsql set search_path = phyto, pg_temp as $$
declare c uuid; uid uuid;
begin
  select id into c from phyto.companies where is_admin;
  if c is null then
    insert into phyto.companies(code, name, is_admin) values (lower(p_code), 'Administration', true) returning id into c;
  end if;
  select id into uid from phyto.users where company_id = c and lower(btrim(name)) = lower(btrim(p_name));
  if uid is null then
    insert into phyto.users(company_id, name, role, pass_hash) values (c, btrim(p_name), 'admin', phyto.hash_password(p_password));
  else
    update phyto.users set pass_hash = phyto.hash_password(p_password), active = true where id = uid;
    delete from phyto.sessions where user_id = uid;
  end if;
  return 'Administrateur prêt. Code entreprise : ' || (select code from phyto.companies where id = c);
end $$;

-- ───────────── API : connexion ─────────────
create or replace function public.phyto_login(p_code text, p_name text, p_password text) returns jsonb
language plpgsql security definer set search_path = phyto, extensions, pg_temp as $$
declare u phyto.users; c phyto.companies; k text; tok text; ok boolean;
begin
  k := left(lower(btrim(coalesce(p_code,''))) || '/' || lower(btrim(coalesce(p_name,''))), 120);
  perform pg_advisory_xact_lock(hashtextextended('phyto:' || k, 0));
  delete from login_failures where at < now() - interval '15 minutes';
  if (select count(*) from login_failures where key = k) >= 8 then
    return jsonb_build_object('error', 'LOCKED');
  end if;
  select * into c from companies where code = lower(btrim(p_code));
  select * into u from users where company_id = c.id and lower(btrim(name)) = lower(btrim(p_name));
  -- Même calcul si le compte n'existe pas, pour ne pas révéler les noms valides par le temps de réponse.
  ok := crypt(coalesce(p_password,''), coalesce(u.pass_hash, gen_salt('bf', 10))) = u.pass_hash;
  if ok is not true or octet_length(p_password) > 72 then
    insert into login_failures(key) values (k);
    return jsonb_build_object('error', 'LOGIN');
  end if;
  if not u.active or not c.active then return jsonb_build_object('error', 'DISABLED'); end if;
  delete from login_failures where key = k;
  delete from sessions where expires_at < now();
  tok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into sessions(token_hash, user_id, expires_at)
    values (sha256(convert_to(tok,'UTF8')), u.id, now() + interval '90 days');
  return jsonb_build_object('token', tok,
    'user', jsonb_build_object('id', u.id, 'name', u.name, 'role', u.role),
    'company', jsonb_build_object('id', c.id, 'code', c.code, 'name', c.name));
end $$;

create or replace function public.phyto_logout(p_token text) returns jsonb
language plpgsql security definer set search_path = phyto, pg_temp as $$
begin
  delete from sessions where token_hash = sha256(convert_to(coalesce(p_token,''),'UTF8'));
  return '{"ok":true}';
end $$;

create or replace function public.phyto_password(p_token text, p_old text, p_new text) returns jsonb
language plpgsql security definer set search_path = phyto, extensions, pg_temp as $$
declare u phyto.users := phyto.auth(p_token);
begin
  if crypt(coalesce(p_old,''), u.pass_hash) <> u.pass_hash then raise exception 'BAD_PASSWORD'; end if;
  update users set pass_hash = phyto.hash_password(p_new) where id = u.id;
  delete from sessions where user_id = u.id and token_hash <> sha256(convert_to(p_token,'UTF8'));
  return '{"ok":true}';
end $$;

-- ───────────── API : entreprises et comptes ─────────────
create or replace function public.phyto_companies(p_token text) returns jsonb
language plpgsql security definer set search_path = phyto, pg_temp as $$
declare u phyto.users := phyto.auth(p_token);
begin
  if u.role <> 'admin' then raise exception 'FORBIDDEN'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'code', c.code, 'name', c.name, 'active', c.active,
      'users', (select count(*) from users x where x.company_id = c.id),
      'observations', (select count(*) from observations o where o.company_id = c.id and not o.deleted and not exists (select 1 from plots pl where pl.id = o.plot_id and pl.deleted))) order by lower(c.name))
    from companies c where not c.is_admin), '[]');
end $$;

create or replace function public.phyto_company_save(p_token text, p_id uuid, p_code text, p_name text, p_active boolean) returns jsonb
language plpgsql security definer set search_path = phyto, pg_temp as $$
declare u phyto.users := phyto.auth(p_token); cid uuid := p_id;
begin
  if u.role <> 'admin' then raise exception 'FORBIDDEN'; end if;
  if cid is null then
    insert into companies(code, name) values (lower(btrim(p_code)), btrim(p_name)) returning id into cid;
  else
    -- Le code ne change jamais : les équipes s'en servent pour se connecter.
    update companies set name = btrim(p_name), active = p_active where id = cid and not is_admin;
    if not found then raise exception 'FORBIDDEN'; end if;
    if not p_active then delete from sessions where user_id in (select id from users where company_id = cid); end if;
  end if;
  return jsonb_build_object('id', cid);
exception when unique_violation then raise exception 'DUPLICATE';
  when check_violation or not_null_violation then raise exception 'INVALID';
end $$;

-- L'administrateur choisit l'entreprise ; un compte principal ne voit que la sienne.
create or replace function phyto.target_company(u phyto.users, p_company uuid) returns uuid
language plpgsql set search_path = phyto, pg_temp as $$
begin
  if u.role = 'admin' then
    if p_company is null then raise exception 'INVALID'; end if;
    return p_company;
  end if;
  if u.role <> 'principal' or (p_company is not null and p_company <> u.company_id) then raise exception 'FORBIDDEN'; end if;
  return u.company_id;
end $$;

create or replace function public.phyto_users(p_token text, p_company uuid) returns jsonb
language plpgsql security definer set search_path = phyto, pg_temp as $$
declare u phyto.users := phyto.auth(p_token); cid uuid := phyto.target_company(u, p_company);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'role', x.role, 'active', x.active)
    order by x.role desc, lower(x.name)) from users x where x.company_id = cid), '[]');
end $$;

create or replace function public.phyto_user_save(p_token text, p_company uuid, p_id uuid, p_name text, p_role text, p_password text, p_active boolean) returns jsonb
language plpgsql security definer set search_path = phyto, pg_temp as $$
declare u phyto.users := phyto.auth(p_token); cid uuid := phyto.target_company(u, p_company); t phyto.users; uid uuid := p_id;
begin
  if p_role is null or p_role not in ('principal','agent') then raise exception 'INVALID'; end if;
  if not exists (select 1 from companies where id = cid and not is_admin) then raise exception 'FORBIDDEN'; end if;
  -- Un compte principal gère ses collègues ; seul l'administrateur nomme les comptes principaux.
  if u.role = 'principal' and p_role <> 'agent' then raise exception 'FORBIDDEN'; end if;
  if uid is null then
    insert into users(company_id, name, role, pass_hash)
      values (cid, btrim(p_name), p_role, phyto.hash_password(p_password)) returning id into uid;
  else
    select * into t from users where id = uid and company_id = cid;
    if t.id is null or (u.role = 'principal' and t.role <> 'agent') then raise exception 'FORBIDDEN'; end if;
    update users set name = btrim(p_name), role = p_role, active = p_active,
      pass_hash = case when coalesce(p_password,'') = '' then pass_hash else phyto.hash_password(p_password) end
     where id = uid;
    if not p_active or coalesce(p_password,'') <> '' then delete from sessions where user_id = uid; end if;
  end if;
  return jsonb_build_object('id', uid);
exception when unique_violation then raise exception 'DUPLICATE';
  when check_violation or not_null_violation then raise exception 'INVALID';
end $$;

-- ───────────── Application d'une modification ─────────────
create or replace function phyto.apply_op(u phyto.users, p_opid uuid, p_op text, d jsonb) returns void
language plpgsql set search_path = phyto, pg_temp as $$
declare o phyto.observations; n phyto.observations; p phyto.plots; e phyto.events; ch jsonb := '{}'; k text; patch jsonb;
  editable constant text[] := array['plot_id','date','category','problem','problem_text','severity','affected','checked','organs','notes','x','y','lat','lng','place'];
begin
  if u.role not in ('principal','agent') then raise exception 'FORBIDDEN'; end if;

  if p_op = 'plot.save' then
    if u.role <> 'principal' then raise exception 'FORBIDDEN'; end if;
    p := jsonb_populate_record(null::phyto.plots, d);
    if exists (select 1 from plots where id = p.id and company_id <> u.company_id) then raise exception 'FORBIDDEN'; end if;
    if exists (select 1 from plots where id = p.id and deleted) then raise exception 'GONE'; end if;
    insert into plots(id, company_id, name, kind, crop, variety, area_ha, rows, sectors, planted, lat, lng, archived, rev)
      values (p.id, u.company_id, btrim(p.name), p.kind, p.crop, p.variety, p.area_ha, coalesce(p.rows,20), coalesce(p.sectors,1), p.planted, p.lat, p.lng, coalesce(p.archived,false), next_rev(u.company_id))
    on conflict (id) do update set name = excluded.name, kind = excluded.kind, crop = excluded.crop, variety = excluded.variety,
      area_ha = excluded.area_ha, rows = excluded.rows,
      -- Une ancienne version de l'application n'envoie pas les secteurs : on garde alors ceux enregistrés.
      sectors = case when d ? 'sectors' then excluded.sectors else plots.sectors end, planted = excluded.planted, lat = excluded.lat, lng = excluded.lng,
      archived = excluded.archived, rev = excluded.rev;
    return;
  end if;

  if p_op = 'plot.delete' then
    if u.role <> 'principal' then raise exception 'FORBIDDEN'; end if;
    -- La parcelle et ses foyers disparaissent de l'application, mais restent dans la base avec l'auteur et la date.
    update plots set deleted = true, deleted_by = u.name, deleted_at = now(), rev = next_rev(u.company_id)
     where id = (d->>'id')::uuid and company_id = u.company_id and not deleted;
    if not found and not exists (select 1 from plots where id = (d->>'id')::uuid and company_id = u.company_id) then raise exception 'GONE'; end if;
    return;
  end if;

  if p_op = 'obs.create' then
    n := jsonb_populate_record(null::phyto.observations, d);
    if exists (select 1 from plots where id = n.plot_id and company_id = u.company_id and deleted) then raise exception 'GONE'; end if;
    if not exists (select 1 from plots where id = n.plot_id and company_id = u.company_id) then raise exception 'FORBIDDEN'; end if;
    insert into observations(id, company_id, plot_id, date, category, problem, problem_text, severity, affected, checked, organs, notes,
        x, y, lat, lng, place, cur_severity, last_seen, author_id, author_name, rev)
      values (n.id, u.company_id, n.plot_id, n.date, n.category, n.problem, n.problem_text, n.severity, n.affected, n.checked, coalesce(n.organs,'{}'), n.notes,
        n.x, n.y, n.lat, n.lng, n.place, n.severity, n.date, u.id, u.name, next_rev(u.company_id));
    return;
  end if;

  select * into o from observations where id = (d->>'obs_id')::uuid and company_id = u.company_id and not deleted for update;
  if o.id is null or exists (select 1 from plots where id = o.plot_id and deleted) then raise exception 'GONE'; end if;

  if p_op = 'obs.followup' then
    e := jsonb_populate_record(null::phyto.events, d);
    if e.severity is null or e.status is null then raise exception 'INVALID'; end if;
    insert into events(id, company_id, obs_id, kind, date, severity, status, note, author_name, rev)
      values (e.id, u.company_id, o.id, 'suivi', e.date, e.severity, e.status, e.note, u.name, next_rev(u.company_id));
    -- Un suivi ancien reçu en retard (hors ligne) ne remplace pas un état plus récent.
    if e.date >= o.last_seen then
      update observations set cur_severity = e.severity, status = e.status, last_seen = e.date, rev = next_rev(u.company_id) where id = o.id;
    end if;
    return;
  end if;

  if u.role <> 'principal' and o.author_id <> u.id then raise exception 'FORBIDDEN'; end if;
  if length(btrim(coalesce(d->>'reason',''))) < 3 then raise exception 'REASON'; end if;

  if p_op = 'obs.update' then
    select jsonb_object_agg(key, value) into patch from jsonb_each(d->'set') where key = any(editable);
    if patch is null then raise exception 'INVALID'; end if;
    n := jsonb_populate_record(o, patch);
    if not exists (select 1 from plots where id = n.plot_id and company_id = u.company_id and not deleted) then raise exception 'FORBIDDEN'; end if;
    for k in select jsonb_object_keys(patch) loop
      if to_jsonb(o)->k is distinct from to_jsonb(n)->k then
        ch := ch || jsonb_build_object(k, jsonb_build_object('old', to_jsonb(o)->k, 'new', to_jsonb(n)->k));
      end if;
    end loop;
    if ch = '{}' then return; end if;
    if not exists (select 1 from events where obs_id = o.id and kind = 'suivi') then
      n.cur_severity := n.severity; n.last_seen := n.date;
    end if;
    update observations set plot_id = n.plot_id, date = n.date, category = n.category, problem = n.problem, problem_text = n.problem_text,
      severity = n.severity, affected = n.affected, checked = n.checked, organs = n.organs, notes = n.notes, x = n.x, y = n.y,
      lat = n.lat, lng = n.lng, place = n.place, cur_severity = n.cur_severity, last_seen = n.last_seen, rev = next_rev(u.company_id)
     where id = o.id;
    insert into events(id, company_id, obs_id, kind, date, note, changes, author_name, rev)
      values (p_opid, u.company_id, o.id, 'correction', current_date, d->>'reason', ch, u.name, next_rev(u.company_id));
  elsif p_op = 'obs.delete' then
    update observations set deleted = true, rev = next_rev(u.company_id) where id = o.id;
    insert into events(id, company_id, obs_id, kind, date, note, author_name, rev)
      values (p_opid, u.company_id, o.id, 'suppression', current_date, d->>'reason', u.name, next_rev(u.company_id));
  else
    raise exception 'INVALID';
  end if;
end $$;

-- ───────────── API : synchronisation ─────────────
-- Envoie les modifications faites hors ligne, puis renvoie ce qui a changé depuis p_since.
create or replace function public.phyto_sync(p_token text, p_since bigint, p_changes jsonb) returns jsonb
language plpgsql security definer set search_path = phyto, pg_temp as $$
declare u phyto.users := phyto.auth(p_token); c jsonb; rejected jsonb := '[]'; items jsonb; last bigint; n int;
begin
  if u.role = 'admin' then raise exception 'FORBIDDEN'; end if;
  if jsonb_array_length(coalesce(p_changes,'[]')) > 100 then raise exception 'INVALID'; end if;
  -- Un seul envoi à la fois par entreprise : les numéros de révision restent dans l'ordre.
  if jsonb_array_length(coalesce(p_changes,'[]')) > 0 then
    perform 1 from companies where id = u.company_id for update;
  end if;
  for c in select value from jsonb_array_elements(coalesce(p_changes,'[]')) with ordinality order by ordinality loop
    begin
      insert into ops(company_id, id) values (u.company_id, (c->>'op_id')::uuid) on conflict do nothing;
      if found then perform phyto.apply_op(u, (c->>'op_id')::uuid, c->>'op', c->'d'); end if;
    exception when others then
      rejected := rejected || jsonb_build_object('op_id', c->'op_id', 'error',
        case when sqlerrm in ('FORBIDDEN','GONE','REASON','INVALID') then sqlerrm else 'INVALID' end);
    end;
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object('t', t, 'd', d) order by r), '[]'), max(r), count(*) into items, last, n from (
    select * from (
      select 'plot' t, rev r, to_jsonb(tb) - 'company_id' - 'rev' d from plots tb where company_id = u.company_id and rev > p_since
      union all
      select 'obs', rev, to_jsonb(tb) - 'company_id' - 'rev' from observations tb where company_id = u.company_id and rev > p_since
      union all
      select 'event', rev, to_jsonb(tb) - 'company_id' - 'rev' from events tb where company_id = u.company_id and rev > p_since
      union all
      select 'photo', rev, jsonb_build_object('id', id, 'obs_id', obs_id, 'event_id', event_id, 'thumb', thumb, 'author_name', author_name, 'created_at', created_at)
        from photos where company_id = u.company_id and rev > p_since
    ) a order by r limit 300) b;
  return jsonb_build_object('rev', coalesce(last, p_since), 'more', n = 300, 'items', items, 'rejected', rejected,
    'user', jsonb_build_object('id', u.id, 'name', u.name, 'role', u.role),
    'company', (select jsonb_build_object('id', id, 'code', code, 'name', name) from companies where id = u.company_id));
end $$;

create or replace function public.phyto_photo_put(p_token text, p_id uuid, p_obs uuid, p_event uuid, p_thumb text, p_mime text, p_data text) returns jsonb
language plpgsql security definer set search_path = phyto, pg_temp as $$
declare u phyto.users := phyto.auth(p_token);
begin
  if length(p_data) > 1250000 then raise exception 'INVALID'; end if;
  perform 1 from companies where id = u.company_id for update;
  if exists (select 1 from photos where id = p_id and company_id = u.company_id) then return '{"ok":true}'; end if;
  if u.role = 'admin' or not exists (select 1 from observations where id = p_obs and company_id = u.company_id and not deleted) then raise exception 'GONE'; end if;
  if (select count(*) from photos where obs_id = p_obs) >= 30 then raise exception 'INVALID'; end if;
  insert into photos(id, company_id, obs_id, event_id, thumb, mime, data, author_name, rev)
    values (p_id, u.company_id, p_obs, p_event, p_thumb, p_mime, decode(p_data,'base64'), u.name, phyto.next_rev(u.company_id));
  return '{"ok":true}';
exception when check_violation or not_null_violation or unique_violation or invalid_parameter_value then raise exception 'INVALID';
end $$;

create or replace function public.phyto_photo_get(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = phyto, pg_temp as $$
declare u phyto.users := phyto.auth(p_token); r jsonb;
begin
  select jsonb_build_object('mime', mime, 'data', translate(encode(data,'base64'), E'\n', '')) into r
    from photos where id = p_id and company_id = u.company_id;
  if r is null then raise exception 'GONE'; end if;
  return r;
end $$;

-- ───────────── Droits ─────────────
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'phyto'::regnamespace loop
    execute format('revoke all on function %s from public', f);
  end loop;
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'phyto\_%' loop
    execute format('revoke all on function %s from public', f);
    execute format('grant execute on function %s to anon, authenticated', f);
  end loop;
end $$;
