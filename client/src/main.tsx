import { Assistant } from "./Assistant";
import { Directory, Recovery } from "./Personal";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  useLocation,
  Navigate,
} from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Moon, Sun, Radio, Search } from "lucide-react";
import { act, session, cache, refresh, useData } from "./api";
import { Home, Card, News, Board } from "./Home";
import { Match } from "./Match";
import { Login, Fan, Chat } from "./Accounts";
import { Admin } from "./Admin";
import "./style.css";
void refresh();
function App() {
  const [menu, toggleMenu] = useState(false);
  const { user, ready, error } = session(),
    loc = useLocation();
  const [, route, id, tab] = loc.pathname.split("/");
  const [theme, set] = useState(localStorage.theme || "light"),
    [search, find] = useState("");
  const { data: matches, isError } = useData("/matches"),
    results = useData(
      route === "search" && search.trim()
        ? "/search?q=" + encodeURIComponent(search.trim())
        : "",
    ).data;
  const [format, setFormat] = useState("");
  const status = new URLSearchParams(loc.search).get("status");
  function page() {
    if (!ready || !matches) return isError ? "Scores unavailable" : "Loading…";
    if (route === "search")
      return (
        <section>
          <h2>Search cricket</h2>
          <input
            type="search"
            aria-label="Search cricket"
            placeholder="Team, player, venue or headline"
            value={search}
            maxLength={80}
            onChange={(e) => find(e.target.value)}
          />
          {results?.length === 0 && <p>No matches found</p>}
          {results?.map((x: any) => (
            <article key={x.id}>
              <small>{x.kind} · </small>
              <Link to={"/" + x.kind + "/" + x.id}>{x.name}</Link>
            </article>
          ))}
        </section>
      );
    if (!route) return <Home matches={matches} />;
    if (route === "matches")
      return id ? (
        <Match id={id} view={tab || "overview"} />
      ) : (
        <>
          <nav>
            {["All", "LIVE", "UPCOMING", "COMPLETED"].map((x) => (
              <Link
                key={x}
                to={x === "All" ? "/matches" : "/matches?status=" + x}
              >
                {x}
              </Link>
            ))}
          </nav>
          <input
            type="search"
            placeholder="Find team or venue"
            value={search}
            onChange={(e) => find(e.target.value)}
          />
          <select
            aria-label="Format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
          >
            <option value="">All formats</option>
            <option>T20</option>
            <option>ODI</option>
            <option>TEST</option>
          </select>
          <div className="grid">
            {matches
              .filter(
                (m: any) =>
                  (!format || m.state.format === format) &&
                  (!status || m.state.status === status) &&
                  [m.home.name, m.away.name, m.venue]
                    .join(" ")
                    .toLowerCase()
                    .includes(search.toLowerCase()),
              )
              .map((m: any) => (
                <Card key={m.id} m={m} />
              ))}
          </div>
        </>
      );
    if (route === "news") return <News id={id} />;
    if (route === "teams" || route === "players")
      return <Directory kind={route} id={id} />;
    if (route === "forgot-password" || route === "reset-password")
      return <Recovery key={route} reset={route === "reset-password"} />;
    if (["login", "register"].includes(route))
      return <Login register={route === "register"} />;
    if (route === "403") return "403 · Administrator access required";
    if (!["leaderboard", "fan", "admin", "chat"].includes(route))
      return (
        <section>
          <h2>404 · Page unavailable</h2>
          <Link to="/">Back home</Link>
        </section>
      );
    if (!user) return <Navigate to="/login" replace />;
    if (route === "leaderboard") return <Board />;
    if (route === "chat") return <Chat id={id} matches={matches} />;
    if (route === "fan") return <Fan page={id} matches={matches} />;
    if (route === "admin")
      return user.role === "ADMIN" ? (
        <Admin page={id} id={tab} matches={matches} />
      ) : (
        "403 · Administrator access required"
      );
    return "404 · Page unavailable";
  }
  return (
    <div className={theme}>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") toggleMenu(false);
        }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) toggleMenu(false);
        }}
      >
        <div>
          <Link className="brand" to="/">
            <Radio /> Krikbuzz Live
          </Link>
          <button
            className="mobileMenu"
            aria-expanded={menu}
            aria-controls="navigation"
            onClick={() => toggleMenu(!menu)}
          >
            Menu
          </button>
          <NavLink className="wide" to="/">
            Home
          </NavLink>
          <NavLink className="wide" to="/matches">
            Matches
          </NavLink>
          <NavLink className="wide" to="/news">
            News
          </NavLink>
          <span style={{ flex: 1 }} />
          <Link className="wide" aria-label="Search" to="/search">
            <Search size={18} />
          </Link>
          {user && (
            <Link
              className="accountName wide"
              to={user.role === "ADMIN" ? "/admin/dashboard" : "/fan/dashboard"}
            >
              {user.name} · {user.role}
            </Link>
          )}
          <button
            aria-label="Theme"
            onClick={() =>
              set((localStorage.theme = theme === "light" ? "dark" : "light"))
            }
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          {user ? (
            <button
              onClick={async () => {
                if (await act("/auth/logout")) location.assign("/");
              }}
            >
              Sign out
            </button>
          ) : (
            <Link to="/login">Sign In</Link>
          )}
        </div>
        <nav id="navigation" hidden={!menu} aria-label="Mobile navigation">
          <Link to="/matches">Matches</Link>
          <Link to="/news">News</Link>
          <Link to="/search">Search</Link>
          <Link to="/teams">Teams</Link>
          <Link to="/players">Players</Link>
          {user && (
            <Link
              to={user.role === "ADMIN" ? "/admin/dashboard" : "/fan/dashboard"}
            >
              {user.name} · {user.role}
            </Link>
          )}
          {user && <Link to="/chat">Chat Rooms</Link>}
        </nav>
      </header>
      <main>
        <small>SIMULATED CRICKET · ALL SCORES ARE FICTIONAL</small>
        {error && (
          <p role="alert">
            {error}{" "}
            <button onClick={() => session.setState({ error: "" })}>
              Dismiss
            </button>
          </p>
        )}
        {page()}
      </main>
      {route !== "admin" && (
        <Assistant
          key={route === "matches" ? id : "general"}
          matchId={route === "matches" ? id : undefined}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={cache}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </QueryClientProvider>,
);
