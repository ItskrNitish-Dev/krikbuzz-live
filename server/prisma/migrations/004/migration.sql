alter table questions add column kind text not null default 'OVER' check(kind in ('OVER','WINNER','FINAL_SCORE')),
 add column options text[] not null default array['0–5','6–9','10+'],
 add column evaluated timestamptz,
 add column cancellation text;
alter table audit drop constraint audit_actor_fkey,add constraint audit_actor_fkey foreign key(actor) references users on delete set null;
alter table picks add column submitted timestamptz not null default clock_timestamp();
update questions set evaluated=closes where result is not null;
create table settings(id int primary key check(id=1),window_seconds int not null check(window_seconds between 5 and 120),changed timestamptz default now());
