create table users(id uuid primary key default gen_random_uuid(),email text unique not null, name text not null, hash text not null,role text default 'FAN' check(role in ('FAN','ADMIN')), active boolean default true);
create table sessions(token text primary key, uid uuid references users, family uuid not null, expires timestamptz default now()+interval '7 days', used boolean default false);
create table teams(id uuid primary key default gen_random_uuid(), name text unique not null, xi text[] not null check(cardinality(xi)=11));
create table matches(id uuid primary key default gen_random_uuid(), a uuid references teams not null,b uuid references teams not null, venue text not null, scheduled timestamptz not null, state jsonb not null, version int default 0, running boolean default false, speed int default 1 check(speed in(1,2,5,10)), due timestamptz default now(),check(a<>b));
create index jobs on matches(due) where running;
create table deliveries(match uuid references matches,seq int, ball jsonb not null, created timestamptz default now(),primary key(match,seq));
create table commands(uid uuid references users,key text,match uuid references matches,action text,response jsonb,created timestamptz default now(),primary key(uid,key));
create table outbox(id bigserial primary key,match uuid references matches,version int, unique(match,version));
