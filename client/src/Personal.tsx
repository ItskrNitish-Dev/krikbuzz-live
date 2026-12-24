import React, { useState } from "react";
import { Link } from "react-router-dom";
import { act, session, useData } from "./api";
export function Directory({
  kind,
  id,
  only = false,
}: {
  kind: string;
  id?: string;
  only?: boolean;
}) {
  const user = session((s) => s.user),
    path = "/me/favorite-" + kind;
  const { data } = useData("/" + kind),
    fav = useData(user ? path : "").data;
  const rows = (only ? fav : data)?.filter((x: any) => !id || x.id === id);
  return (
    <section>
      <h2>
        {only ? "Favourite " : ""}
        {kind}
      </h2>
      <nav>
        <Link to="/teams">Teams</Link>
        <Link to="/players">Players</Link>
      </nav>
      {rows?.length === 0 && <p>No {kind} found.</p>}
      {rows?.map((x: any) => {
        const saved = fav?.some((f: any) => x.id === f.id);
        return (
          <article key={x.id}>
            <Link to={"/" + kind + "/" + x.id}>{x.name}</Link>{" "}
            {user && (
              <button
                onClick={() =>
                  act(path + "/" + x.id, {}, saved ? "DELETE" : "PUT")
                }
              >
                {saved ? "Remove favourite" : "Add favourite"}
              </button>
            )}
            {x.xi ? (
              <p>{x.xi.join(" · ")}</p>
            ) : (
              <p>
                <Link to={"/teams/" + x.team}>{x.club}</Link> · Batting position{" "}
                {x.position}{" "}
                {x.position === 1
                  ? " · Captain"
                  : x.position === 2
                    ? " · Keeper"
                    : x.position > 6
                      ? " · Bowler"
                      : ""}
              </p>
            )}
          </article>
        );
      })}
    </section>
  );
}
export function Recovery({ reset }: { reset: boolean }) {
  const [done, set] = useState(false);
  return (
    <section>
      <h2>{reset ? "Reset password" : "Forgot password"}</h2>
      {done ? (
        <p>
          {reset
            ? "Password changed. Sign in again."
            : "If this account exists, check the development mailbox for a link."}
        </p>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const fields = Object.fromEntries(new FormData(e.currentTarget));
            set(
              await act(
                reset ? "/auth/reset-password" : "/auth/forgot-password",
                reset ? { ...fields, token: location.hash.slice(1) } : fields,
              ),
            );
          }}
        >
          {reset ? (
            <input
              name="password"
              required
              type="password"
              minLength={10}
              placeholder="New password"
            />
          ) : (
            <input name="email" type="email" required placeholder="Email" />
          )}
          <button>{reset ? "Save password" : "Request reset"}</button>
        </form>
      )}
      <Link to="/login">Sign In</Link>
    </section>
  );
}
export function Settings() {
  const user = session((s) => s.user)!;
  const sessions = useData("/me/sessions").data;
  return (
    <>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const d = Object.fromEntries(new FormData(e.currentTarget));
          if (
            await act("/me/preferences", { ...d, alerts: !!d.alerts }, "PATCH")
          ) {
            localStorage.theme = d.theme;
            location.reload();
          }
        }}
      >
        <label>
          Theme{" "}
          <select name="theme" defaultValue={user.theme}>
            <option>light</option>
            <option>dark</option>
          </select>
        </label>
        <label>
          <input type="checkbox" name="alerts" defaultChecked={user.alerts} />
          Match and prediction alerts
        </label>
        <textarea
          name="bio"
          defaultValue={user.bio}
          placeholder="About me"
          maxLength={300}
        />
        <button>Save settings</button>
      </form>
      <h3>Change password</h3>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            await act(
              "/me/change-password",
              Object.fromEntries(new FormData(e.currentTarget)),
            )
          )
            location.assign("/login");
        }}
      >
        <input
          type="password"
          required
          name="currentPassword"
          placeholder="Current password"
        />
        <input
          type="password"
          required
          minLength={10}
          name="newPassword"
          placeholder="New password"
        />
        <button>Change password and sign out</button>
      </form>
      <h3>Active sessions</h3>
      {sessions?.map((x: any) => (
        <p key={x.family}>
          Expires {new Date(x.expires).toLocaleString()}{" "}
          <button onClick={() => act("/me/sessions/" + x.family, {}, "DELETE")}>
            Revoke
          </button>
        </p>
      ))}
    </>
  );
}
export function Inbox() {
  const path = "/me/notifications",
    { data } = useData(path, true);
  return (
    <>
      <button onClick={() => act(path + "/read-all")}>Mark all read</button>
      {!data?.length && <p>No notifications yet</p>}
      {data?.map((n: any) => (
        <article key={n.id}>
          <Link to={"/matches/" + n.match + "/live"}>{n.title}</Link> ·{" "}
          {new Date(n.created).toLocaleString()}
          {!n.read_at && (
            <button
              onClick={() => act(path + "/" + n.id + "/read", {}, "PATCH")}
            >
              Mark read
            </button>
          )}
        </article>
      ))}
    </>
  );
}
