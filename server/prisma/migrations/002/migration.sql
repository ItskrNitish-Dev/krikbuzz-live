alter table users add column muted_until timestamptz, add column theme text default 'light' check(theme in ('light','dark')),add column alerts boolean not null default true,add column bio text default '';
create table resets(token text primary key,uid uuid unique not null references users on delete cascade,expires timestamptz not null);
create table notifications(id uuid primary key default gen_random_uuid(),uid uuid not null references users on delete cascade,match uuid references matches on delete cascade,title text not null,created timestamptz default now(),read_at timestamptz);
create index inbox on notifications(uid,created desc);
create table reports(id uuid primary key default gen_random_uuid(),message uuid not null references messages,reporter uuid not null references users,reason text not null,action text,reviewer uuid references users,created timestamptz default now(),unique(message,reporter));
create table reactions(message uuid references messages,uid uuid references users,emoji text not null,primary key(message,uid,emoji));
create table players(id uuid primary key default gen_random_uuid(),team uuid not null references teams,position int check(position between 1 and 11),name text not null,unique(team,position));
create function register_players() returns trigger language plpgsql as $$
begin
insert into players(team,position,name) select new.id,ord,player from unnest(new.xi) with ordinality x(player,ord);
return new;
end $$;
create trigger team_created after insert on teams for each row execute function register_players();
insert into players(team,position,name) select t.id,ord,player from teams t cross join lateral unnest(t.xi) with ordinality x(player,ord);
create table favorite_players(uid uuid references users on delete cascade, player uuid references players, primary key(uid,player));
create table favorite_teams(uid uuid references users on delete cascade, team uuid references teams,primary key(uid,team));
alter table commands add column payload jsonb;
alter table matches add column failures int not null default 0;
create index sessions_user on sessions(uid,family);
create index predictions_open on questions(match,closes) where result is null;
create index fixtures on matches(scheduled);
create index submissions_by_user on picks(uid);
