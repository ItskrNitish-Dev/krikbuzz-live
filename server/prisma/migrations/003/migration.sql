create table venues(id uuid primary key default gen_random_uuid(),name text unique not null,city text not null,country text not null,timezone text not null);
create table series(id uuid primary key default gen_random_uuid(),name text unique not null,format text not null check(format in ('T20','ODI','TEST')),starts date not null,ends date not null,check(ends>=starts));
alter table matches add column venue_id uuid references venues,add column series_id uuid references series;
alter table players add column role text not null default 'Batter';
update players set role=case when position>6 then 'Bowler' when position=2 then 'Keeper' else 'Batter' end;
create or replace function register_players() returns trigger language plpgsql as $$
begin
insert into players(team,position,name,role) select new.id,ord,player,case when ord>6 then 'Bowler' when ord=2 then 'Keeper' else 'Batter' end from unnest(new.xi) with ordinality x(player,ord);
return new;
end $$;
create index series_matches on matches(series_id);
create index venue_matches on matches(venue_id);
create index message_reports on reports(message);
create table audit(id uuid primary key default gen_random_uuid(),actor uuid references users,action text not null,status int not null,created timestamptz not null default now());
create index recent_audit on audit(created desc);
