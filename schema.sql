create table users(id uuid primary key default gen_random_uuid(),email text unique not null, name text not null, hash text not null,role text default 'FAN' check(role in ('FAN','ADMIN')), active boolean default true);
create table sessions(token text primary key, uid uuid references users, family uuid not null, expires timestamptz default now()+interval '7 days', used boolean default false);
create table teams(id uuid primary key default gen_random_uuid(), name text unique not null, xi text[] not null check(cardinality(xi)=11));
create table matches(id uuid primary key default gen_random_uuid(), a uuid references teams not null,b uuid references teams not null, venue text not null, scheduled timestamptz not null, state jsonb not null, version int default 0, running boolean default false, speed int default 1 check(speed in(1,2,5,10)), due timestamptz default now(),check(a<>b));
create index jobs on matches(due) where running;
create table deliveries(match uuid references matches,seq int, ball jsonb not null, created timestamptz default now(),primary key(match,seq));
create table commands(uid uuid references users,key text,match uuid references matches,action text,response jsonb,created timestamptz default now(),primary key(uid,key));
create table outbox(id bigserial primary key,match uuid references matches,version int, unique(match,version));
create table questions(id uuid primary key default gen_random_uuid(), match uuid references matches, innings int, idx int, baseline int, closes timestamptz not null,result text,unique(match,innings,idx));
create table picks(id uuid primary key default gen_random_uuid(), uid uuid references users,question uuid references questions, choice text not null,unique(uid,question));
create table points(pick uuid primary key references picks,delta int check(delta=10),created timestamptz default now());
create table messages(id uuid primary key default gen_random_uuid(),uid uuid references users,match uuid references matches,nonce uuid, body text not null,hidden boolean default false,created timestamptz default now(),unique(uid,nonce));
create index room on messages(match,created desc);
create table saved(uid uuid references users,match uuid references matches,kind text,primary key(uid,match,kind));
create table news(id uuid primary key default gen_random_uuid(),title text unique not null,content text not null,published boolean default false,created timestamptz default now());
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
alter table questions add column kind text not null default 'OVER' check(kind in ('OVER','WINNER','FINAL_SCORE')),
 add column options text[] not null default array['0–5','6–9','10+'],
 add column evaluated timestamptz,
 add column cancellation text;
alter table audit drop constraint audit_actor_fkey,add constraint audit_actor_fkey foreign key(actor) references users on delete set null;
alter table picks add column submitted timestamptz not null default clock_timestamp();
update questions set evaluated=closes where result is not null;
create table settings(id int primary key check(id=1),window_seconds int not null check(window_seconds between 5 and 120),changed timestamptz default now());
