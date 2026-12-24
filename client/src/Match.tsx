import React, { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { choices } from "../../packages/contracts";
import { session, useData, act } from "./api";
import { Card } from "./Home";
function Prediction({ question: q }: { question: any }) {
  const [now, set] = useState(Date.now()),
    user = session((s) => s.user);
  const { data } = useData(user ? "/me/predictions" : "");
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);
  const pick = data?.find((p: any) => p.id === q?.id);
  const seconds = q
    ? Math.max(0, Math.ceil((Date.parse(q.closes) - now) / 1000))
    : 0;
  return (
    <section>
      {q ? (
        <>
          <h2>
            {q.kind === "WINNER"
              ? "Who will win?"
              : q.kind === "FINAL_SCORE"
                ? "Last innings total"
                : "Over " + (q.idx + 1) + " • How many runs?"}
          </h2>
          <p>
            {q.kind === "WINNER" ? "Match result" : "Including extras"} · +10
            virtual points · {seconds ? seconds + "s left" : "Locked"}
          </p>
          {q.result ? (
            <p>Result · {q.result}</p>
          ) : !user ? (
            <Link to="/login">Sign in to predict</Link>
          ) : pick ? (
            "Your call · " + pick.choice
          ) : (
            (q.options ?? choices).map((optionId: string) => (
              <button
                key={optionId}
                disabled={!seconds}
                onClick={() =>
                  act("/predictions/" + q.id + "/submissions", { optionId })
                }
              >
                {optionId}
              </button>
            ))
          )}
        </>
      ) : (
        "No open question"
      )}
    </section>
  );
}
export function Table({ rows }: { rows: any[] }) {
  return rows?.length ? (
    <div style={{ overflow: "auto" }}>
      <table>
        <thead>
          <tr>
            {Object.keys(rows[0]).map((k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((x, j) => (
            <tr key={j}>
              {Object.entries(x).map(([k, v]) => (
                <td key={k}>{String(v ?? "—")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p>No records yet</p>
  );
}
export function Match({ id, view }: { id: string; view: string }) {
  const [filter, setFilter] = useState("");
  const { data: m, isError } = useData("/matches/" + id, true);
  const user = session((s) => s.user);
  const saved = useData(user ? "/me/dashboard" : "").data;
  if (!m) return <p>{isError ? "Match unavailable" : "Loading…"}</p>;
  const tabs = [
    "overview",
    "live",
    "scorecard",
    "commentary",
    "squads",
    "highlights",
    "stats",
    "prediction",
  ];
  const teams = [m.home, m.away],
    i = m.innings.at(-1),
    team = teams.find((t) => t.id === i.team);
  return (
    <>
      <Card m={m} />
      <nav>
        {tabs.map((t) => (
          <NavLink key={t} to={"/matches/" + id + "/" + t}>
            {t}
          </NavLink>
        ))}
      </nav>
      {user && (
        <div>
          {["bookmarks", "followed-matches"].map((kind, j) => {
            const has = saved?.some(
              (x: any) => x.match === id && x.kind === kind,
            );
            return (
              <button
                key={kind}
                onClick={() =>
                  act("/me/" + kind + "/" + id, {}, has ? "DELETE" : "PUT")
                }
              >
                {has ? "Remove " : ""}
                {j ? "Follow" : "Bookmark"}
              </button>
            );
          })}{" "}
          <Link to={"/chat/" + id}>Chat</Link>
        </div>
      )}
      {view === "overview" && (
        <section>
          {m.venue} · {m.state.format} ·{" "}
          {teams.find((t) => t.id === m.state.first).name} bat first
        </section>
      )}
      {view === "squads" &&
        teams.map((t) => (
          <section key={t.id}>
            <h2>{t.name}</h2>
            {t.xi.map((x: string, k: number) => (
              <p key={x}>
                {k + 1}. {x}
                {(k === (t.captain ?? 0) ? " (C)" : "") +
                  (k === (t.keeper ?? 1) ? " (WK)" : "")}
              </p>
            ))}
          </section>
        ))}
      {view === "prediction" && (
        <>
          <p>
            Home · {m.home.name} / Away · {m.away.name}
          </p>
          {(m.question || !m.specials?.length) && (
            <Prediction question={m.question} />
          )}
          {m.specials?.map((q: any) => (
            <Prediction key={q.id} question={q} />
          ))}
        </>
      )}
      {view === "scorecard" &&
        m.scorecard.map((s: any, j: number) => (
          <section key={j}>
            <h2>
              {teams.find((t) => t.id === m.innings[j].team).name} · Innings{" "}
              {j + 1} {m.innings[j].declared ? "(declared)" : ""} · Extras{" "}
              {s.extras}
            </h2>
            <Table rows={s.batting} />
            <Table rows={s.bowling} />
            <h3>Fall of wickets</h3>
            <Table rows={s.wickets} />
            <h3>Partnerships</h3>
            <Table rows={s.partnerships} />
          </section>
        ))}
      {["live", "stats"].includes(view) && (
        <section>
          <h2>
            {team.name} · {i.runs}/{i.wickets} ({i.overs})
          </h2>
          {m.session && (
            <p>
              Simulated Test · Session {m.session}/15 · {m.left} balls remaining
            </p>
          )}
          CRR {m.crr ?? "—"} · RRR {m.rrr ?? "—"}{" "}
          {m.target &&
            " · Target " + m.target + " · " + m.need + " from " + m.left}
          <p>
            {m.state.status === "LIVE" &&
              team.xi[i.striker] + " *  /  " + team.xi[i.partner]}
          </p>
          {m.balls
            .slice(0, 6)
            .reverse()
            .map((b: any) => (
              <i key={b.seq}>{b.code}</i>
            ))}
        </section>
      )}
      {view === "stats" &&
        m.scorecard.map((s: any, j: number) => (
          <section key={j}>
            <h2>Innings {j + 1} · Milestones</h2>
            <Table rows={s.milestones} />
            <h3>Over totals</h3>
            <Table
              rows={s.summary.map((o: any) => ({
                ...o,
                bowler: teams.find((t) => t.id !== m.innings[j].team).xi[
                  o.bowler
                ],
              }))}
            />
          </section>
        ))}
      {["live", "commentary", "highlights"].includes(view) && (
        <section>
          <h2>{view === "highlights" ? "Highlights" : "Ball by ball"}</h2>
          {view === "commentary" && (
            <select
              aria-label="Event filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">All events</option>
              <option>Boundaries</option>
              <option>Wickets</option>
              <option>Extras</option>
            </select>
          )}
          {m.balls
            .filter(
              (b: any) =>
                view !== "commentary" ||
                !filter ||
                (filter === "Wickets"
                  ? b.wicket
                  : filter === "Boundaries"
                    ? b.bat >= 4
                    : b.extra),
            )
            .filter((b: any) => view !== "highlights" || b.wicket || b.bat >= 4)
            .slice(0, view === "live" ? 10 : undefined)
            .map((b: any) => {
              const t = m.innings[b.inning - 1].team;
              return (
                <article key={b.seq}>
                  <small>
                    {b.inning} · {b.label}
                  </small>{" "}
                  <i>{b.code}</i>
                  {teams.find((x) => x.id !== t).xi[b.bowler]} to{" "}
                  {teams.find((x) => x.id === t).xi[b.striker]} —{" "}
                  {b.wicket ? "OUT" : b.total + " runs"} · {b.score}
                </article>
              );
            })}
        </section>
      )}
    </>
  );
}
