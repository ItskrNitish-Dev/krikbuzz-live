import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import { useData } from "./api";
export function Card({ m }: { m: any }) {
  return (
    <Link className="card" to={"/matches/" + m.id + "/live"}>
      <small className={m.state.status}>
        {m.state.status.replace("_", " ")} • {m.state.format}{" "}
        {m.state.format !== "TEST" &&
        m.state.limit !== (m.state.format === "ODI" ? 300 : 120)
          ? m.state.limit / 6 + " overs"
          : ""}{" "}
        · {m.venue}
      </small>
      {[m.home, m.away].map((t) => {
        const i = m.innings.filter((x: any) => x.team === t.id).at(-1);
        return (
          <div className="row" key={t.id}>
            <b>
              <i>{t.name[0]}</i>
              {t.name}
            </b>
            <strong>
              {i && m.state.status !== "UPCOMING"
                ? i.runs + "/" + i.wickets + " (" + i.overs + ")"
                : "—"}
            </strong>
          </div>
        );
      })}
      <small>
        {m.winner && m.winner + " · "}
        {m.state.result || new Date(m.scheduled).toLocaleString()}
      </small>
    </Link>
  );
}
export function News({ id }: { id?: string }) {
  const { data, isError } = useData("/news");
  return (
    <section>
      <h2>Cricket News</h2>
      {isError
        ? "News unavailable"
        : data
            ?.filter((n: any) => !id || n.id === id)
            .map((n: any, j: number) => (
              <article key={n.id}>
                <Link to={"/news/" + n.id}>
                  <small>FIELD NOTES / 0{j + 1}</small>
                  <h3>{n.title}</h3>
                </Link>
                {n.content}
              </article>
            ))}
    </section>
  );
}
export function Board() {
  const [p, set] = useState("");
  const { data } = useData("/leaderboard" + p, true);
  return (
    <section>
      <h2>Leaderboard</h2>
      <select aria-label="Period" onChange={(e) => set(e.target.value)}>
        <option value="">All time</option>
        <option value="?period=week">Weekly</option>
        <option value="?period=month">Monthly</option>
      </select>
      {data?.length ? (
        data.map((u: any, j: number) => (
          <p className="row" key={u.id}>
            {j + 1}. {u.name} · {u.accuracy}%<b>{u.points} pts</b>
          </p>
        ))
      ) : (
        <p>No points awarded yet.</p>
      )}
    </section>
  );
}
export function Home({ matches }: { matches: any[] }) {
  const [ref, slider] = useEmblaCarousel({ align: "start" });
  const [j, set] = useState(0),
    [paused, pause] = useState(false);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const t = setInterval(() => set((x) => (x + 1) % 4), 7500);
    return () => clearInterval(t);
  }, [paused]);
  const live = matches.length ? "/matches/" + matches[0].id : "/matches";
  const [title, body, label, path, second, url] = [
    [
      "Experience Cricket Like Never Before.",
      "Live scores, match insights, real-time commentary and predictions — all in one place.",
      "Explore Live Matches",
      "/matches?status=LIVE",
      "View All Matches",
      "/matches",
    ],
    [
      "Never Miss a Single Delivery.",
      "Follow every run, wicket, boundary and turning point with real-time cricket updates.",
      "Watch Live Scores",
      live + "/live",
      "View Commentary",
      live + "/commentary",
    ],
    [
      "Predict. Compete. Become a Champion.",
      "Make live cricket predictions, earn points and climb the fan leaderboard.",
      "Explore Predictions",
      live + "/prediction",
      "View Leaderboard",
      "/leaderboard",
    ],
    [
      "Stay Ahead of the Game.",
      "Discover the latest cricket stories, match reports, player insights and statistics.",
      "Explore Cricket News",
      "/news",
    ],
  ][j];
  return (
    <>
      <div className="rail">
        <button
          aria-label="Previous matches"
          onClick={() => slider?.scrollPrev()}
        >
          ‹
        </button>
        <div ref={ref} style={{ overflow: "hidden" }}>
          <div className="track">
            {matches.map((m) => (
              <Card key={m.id} m={m} />
            ))}
          </div>
        </div>
        <button aria-label="More matches" onClick={() => slider?.scrollNext()}>
          ›
        </button>
      </div>
      <div
        className="hero"
        onMouseEnter={() => pause(true)}
        onMouseLeave={() => pause(false)}
        onFocus={() => pause(true)}
      >
        <small>EVERY BALL. EVERY MOMENT.</small>
        <h1>{title}</h1>
        <p>{body}</p>
        <Link className="btn" to={path}>
          {label}
        </Link>{" "}
        {second && <Link to={url}>{second}</Link>}
        <div className="dots">
          <button aria-label="Previous slide" onClick={() => set((j + 3) % 4)}>
            ‹
          </button>
          {[0, 1, 2, 3].map((k) => (
            <button
              key={k}
              aria-label={"Slide " + (k + 1)}
              onClick={() => set(k)}
            >
              {j === k ? "●" : "○"}
            </button>
          ))}
          <button aria-label="Next slide" onClick={() => set((j + 1) % 4)}>
            ›
          </button>
          <button onClick={() => pause(!paused)}>
            {paused ? "Play" : "Pause"}
          </button>
        </div>
      </div>
      <div className="columns">
        <section>
          <h2>Quick Links</h2>
          {[
            "Live Matches",
            "Upcoming Fixtures",
            "Recent Results",
            "Leaderboard",
            "Match Predictions",
            "Chat Rooms",
            "Teams",
          ].map((t, k) => (
            <p key={t}>
              <Link
                to={
                  [
                    "/matches?status=LIVE",
                    "/matches?status=UPCOMING",
                    "/matches?status=COMPLETED",
                    "/leaderboard",
                    live + "/prediction",
                    "/chat",
                    "/teams",
                  ][k]
                }
              >
                {t}
              </Link>
            </p>
          ))}
        </section>
        <News />
        <aside>
          <Board />
          {matches[0] && <Card m={matches[0]} />}
        </aside>
      </div>
    </>
  );
}
