import { Catalog, Setup } from "./Setup";
import React from "react";
import { Link } from "react-router-dom";
import { act, useData } from "./api";
import { Table } from "./Match";
import { Board, Card } from "./Home";
export function Admin({
  page,
  matches,
  id,
}: {
  page: string;
  matches: any[];
  id?: string;
}) {
  const series = useData("/series").data,
    venues = useData("/venues").data;
  const teams = useData("/teams").data;
  const data = useData(
    [
      "users",
      "moderation",
      "analytics",
      "predictions",
      "settings",
      "activity-logs",
      "news",
    ].includes(page)
      ? "/admin/" + page
      : "",
  ).data;
  const list = matches.filter((m) => !id || id === "create" || m.id === id);
  return (
    <>
      <nav>
        {[
          "dashboard",
          "matches",
          "simulation",
          "teams",
          "players",
          "venues",
          "series",
          "users",
          "news",
          "moderation",
          "analytics",
          "leaderboard",
          "predictions",
          "settings",
          "activity-logs",
        ].map((k) => (
          <Link key={k} to={"/admin/" + k}>
            {k}
          </Link>
        ))}
      </nav>
      <section>
        <h2>Operations · {page}</h2>
        {["players", "venues", "series"].includes(page) && (
          <Catalog key={page} kind={page} />
        )}
        {page === "dashboard" && (
          <p>
            {matches.length} matches · {matches.filter((m) => m.running).length}{" "}
            running · {teams?.length} teams
          </p>
        )}
        {["matches", "news", "teams"].includes(page) && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.currentTarget,
                d = Object.fromEntries(new FormData(f)) as Record<
                  string,
                  string
                >;
              const body =
                page === "matches"
                  ? {
                      ...d,
                      scheduled: new Date(d.scheduled).toISOString(),
                      first: d[d.toss],
                      seriesId: d.seriesId || undefined,
                      venueId: venues?.find((v: any) => v.name === d.venue)?.id,
                      oversPerInnings: Number(d.oversPerInnings) || undefined,
                    }
                  : page === "teams"
                    ? { name: d.name, xi: d.xi.split("\n") }
                    : d;
              if (await act("/admin/" + page, body)) f.reset();
            }}
          >
            {page === "matches" ? (
              <>
                {["a", "b"].map((k) => (
                  <label key={k}>
                    Team {k}{" "}
                    <select name={k}>
                      {teams?.map((t: any) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
                <label>
                  Bat first after toss{" "}
                  <select name="toss">
                    <option>a</option>
                    <option>b</option>
                  </select>
                </label>
                <select name="format">
                  <option>T20</option>
                  <option>ODI</option>
                  <option>TEST</option>
                </select>
                <select name="seriesId">
                  <option value="">Standalone</option>
                  {series?.map((s: any) => (
                    <option key={s.id} value={s.id}>
                      {s.name} · {s.format}
                    </option>
                  ))}
                </select>
                <input
                  name="oversPerInnings"
                  type="number"
                  min="1"
                  max="50"
                  placeholder="Shortened overs (optional)"
                />
                <input
                  required
                  name="venue"
                  list="grounds"
                  placeholder="Venue"
                />
                <datalist id="grounds">
                  {venues?.map((v: any) => (
                    <option key={v.id}>{v.name}</option>
                  ))}
                </datalist>
                <input required name="scheduled" type="datetime-local" />
              </>
            ) : page === "teams" ? (
              <>
                <input name="name" placeholder="Team name" required />
                <textarea
                  required
                  rows={11}
                  name="xi"
                  placeholder="11 names in batting order, captain first, keeper second, bowlers last five"
                />
              </>
            ) : (
              <>
                <input required name="title" placeholder="Headline" />
                <textarea required name="content" placeholder="Article" />
              </>
            )}
            <button>Create</button>
          </form>
        )}
        {page === "leaderboard" && <Board />}
        {page === "settings" && data && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await act(
                  "/admin/settings",
                  {
                    seconds: Number(
                      new FormData(e.currentTarget).get("seconds"),
                    ),
                  },
                  "PATCH",
                )
              )
                alert("Window saved");
            }}
          >
            <label>
              Prediction window in seconds{" "}
              <input
                required
                name="seconds"
                type="number"
                min="5"
                max="120"
                defaultValue={data.seconds}
              />
            </label>
            <button>Save for future overs</button>
          </form>
        )}
        {page === "predictions" && (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fields = Object.fromEntries(
                  new FormData(e.currentTarget),
                );
                await act("/admin/predictions", {
                  ...fields,
                  closesAt: new Date(String(fields.closesAt)).toISOString(),
                });
              }}
            >
              <select required name="matchId">
                {matches
                  .filter((m) => m.state.status === "UPCOMING")
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.home.name} v {m.away.name}
                    </option>
                  ))}
              </select>
              <select name="type">
                <option value="WINNER">Match winner</option>
                <option value="FINAL_SCORE">Last innings total</option>
              </select>
              <label>
                Close before play{" "}
                <input required type="datetime-local" name="closesAt" />
              </label>
              <button>Open prediction</button>
            </form>
            {data?.map((q: any) => (
              <article key={q.id}>
                {q.venue} ·{" "}
                {q.kind === "OVER" ? "Over " + q.over_number : q.kind} ·{" "}
                {q.picks} picks · {new Date(q.closes).toLocaleString()}{" "}
                {q.result || (
                  <button
                    onClick={() => {
                      const reason = prompt("Reason for cancellation");
                      if (reason)
                        void act("/admin/predictions/" + q.id + "/cancel", {
                          reason,
                        });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </article>
            ))}
          </>
        )}
        {page === "analytics" && <Table rows={data} />}
        {page === "moderation" &&
          (data?.length ? (
            data.map((x: any) => (
              <article key={x.id}>
                <strong>{x.name}</strong> {x.body}
                <p>Report · {x.reason}</p>
                {x.action ||
                  ["hide", "dismiss"].map((action) => (
                    <button
                      key={action}
                      onClick={() =>
                        act("/admin/moderation/" + x.id + "/resolve", {
                          action,
                        })
                      }
                    >
                      {action}
                    </button>
                  ))}
              </article>
            ))
          ) : (
            <p>No reports</p>
          ))}
        {page === "users" &&
          data?.map((u: any) => (
            <p key={u.id}>
              {u.name} · {u.role}{" "}
              {u.role === "FAN" && (
                <button
                  onClick={() =>
                    act(
                      "/admin/users/" +
                        u.id +
                        "/" +
                        (u.muted ? "unmute" : "mute"),
                      { durationSeconds: 3600 },
                    )
                  }
                >
                  {u.muted ? "Unmute" : "Mute for 1 hour"}
                </button>
              )}{" "}
              {u.role === "FAN" && (
                <button
                  onClick={() =>
                    act(
                      "/admin/users/" + u.id + "/status",
                      { active: !u.active },
                      "PATCH",
                    )
                  }
                >
                  {u.active ? "Suspend" : "Restore"}
                </button>
              )}
            </p>
          ))}
        {page === "news" &&
          data?.map((x: any) => (
            <p key={x.id}>
              {x.title}{" "}
              <button
                onClick={() =>
                  act(
                    "/admin/news/" +
                      x.id +
                      "/" +
                      (x.published ? "unpublish" : "publish"),
                  )
                }
              >
                {x.published ? "Unpublish" : "Publish"}
              </button>
            </p>
          ))}
        {page === "activity-logs" && <Table rows={data} />}
        {["matches", "dashboard", "simulation"].includes(page) &&
          list.map((m) => {
            const status = m.state.status;
            const actions =
              status === "UPCOMING"
                ? ["start", "cancel"]
                : status === "INNINGS_BREAK"
                  ? [
                      "next-innings",
                      ...(m.canFollowOn ? ["follow-on"] : []),
                      "cancel",
                    ]
                  : status === "LIVE"
                    ? [
                        ...(m.state.format === "TEST" && m.innings.length < 4
                          ? ["declare"]
                          : []),
                        ...(m.running ? ["pause"] : ["resume", "next-ball"]),
                        "cancel",
                      ]
                    : [];
            const run = (action: string, speed?: number) =>
              act("/admin/simulation/" + m.id + "/" + action, {
                expectedVersion: m.version,
                speed,
              });
            return (
              <article key={m.id}>
                <Card m={m} />
                {status === "UPCOMING" && <Setup m={m} />}
                {m.interrupted && (
                  <p role="alert">
                    Paused after five delivery failures. Check the database
                    before resuming.
                  </p>
                )}
                {actions.map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      if (
                        !["cancel", "declare"].includes(a) ||
                        confirm("Confirm " + a + "?")
                      )
                        void run(a);
                    }}
                  >
                    {a}
                  </button>
                ))}
                {status === "LIVE" &&
                  [1, 2, 5, 10].map((n) => (
                    <button
                      disabled={m.speed === n}
                      key={n}
                      onClick={() => run("speed", n)}
                    >
                      {n}×
                    </button>
                  ))}
              </article>
            );
          })}
      </section>
    </>
  );
}
