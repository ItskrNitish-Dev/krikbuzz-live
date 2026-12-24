import { Directory, Settings, Inbox } from "./Personal";
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { act, useData, session } from "./api";
import { Card } from "./Home";
import { Table } from "./Match";
export function Login({ register }: { register: boolean }) {
  const go = useNavigate();
  return (
    <section>
      <h2>{register ? "Create account" : "Sign In"}</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            await act(
              "/auth/" + (register ? "register" : "login"),
              Object.fromEntries(new FormData(e.currentTarget)),
            )
          )
            go(
              session.getState().user?.role === "ADMIN"
                ? "/admin/dashboard"
                : "/fan/dashboard",
            );
        }}
      >
        {register && <input required name="fullName" placeholder="Full name" />}
        <input required type="email" name="email" placeholder="Email" />
        <input
          required
          minLength={10}
          type="password"
          name="password"
          placeholder="Password · 10+ characters"
        />
        <button>Continue</button>
      </form>
      {!register && (
        <p>
          <Link to="/forgot-password">Forgot password?</Link>
        </p>
      )}
      <Link to={register ? "/login" : "/register"}>
        {register ? "Sign In" : "Create account"}
      </Link>
    </section>
  );
}
export function Fan({ page, matches }: { page: string; matches: any[] }) {
  const saved = useData("/me/dashboard").data,
    picks = useData("/me/predictions", true).data;
  return (
    <>
      <nav>
        {[
          "dashboard",
          "profile",
          "settings",
          "notifications",
          "favourite-teams",
          "favourite-players",
          "bookmarks",
          "following-matches",
          "predictions",
        ].map((k) => (
          <Link key={k} to={"/fan/" + k}>
            {k}
          </Link>
        ))}
      </nav>
      <section>
        <h2>{page}</h2>
        {page === "settings" ? (
          <Settings />
        ) : page === "notifications" ? (
          <Inbox />
        ) : page.startsWith("favourite-") ? (
          <Directory only kind={page.slice(10)} />
        ) : page === "profile" ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await act(
                  "/me/profile",
                  Object.fromEntries(new FormData(e.currentTarget)),
                  "PATCH",
                )
              )
                location.reload();
            }}
          >
            <input name="fullName" required placeholder="Display name" />
            <button>Update profile</button>
          </form>
        ) : (
          <>
            {page !== "predictions" && (
              <>
                <h3>Saved matches</h3>
                {matches
                  .filter((m) =>
                    saved?.some(
                      (x: any) =>
                        x.match === m.id &&
                        (page === "dashboard" ||
                          x.kind === page.replace("following", "followed")),
                    ),
                  )
                  .map((m) => (
                    <Card key={m.id} m={m} />
                  ))}
                <Link to="/matches">Browse matches</Link>
              </>
            )}
            {["predictions", "dashboard"].includes(page) && (
              <>
                <h3>My predictions</h3>
                <Table
                  rows={picks?.map((x: any) => ({
                    question:
                      x.kind === "OVER" ? "Over " + (x.idx + 1) : x.kind,
                    choice: x.choice,
                    result: x.result,
                    points: x.points,
                  }))}
                />
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}
export function Chat({ id, matches }: { id?: string; matches: any[] }) {
  const url = "/chat/rooms/" + id + "/messages",
    data = useData(id ? url : "", true).data;
  const admin = session((s) => s.user?.role === "ADMIN");
  return (
    <section>
      <h2>Chat Rooms</h2>
      <nav>
        {matches.map((m) => (
          <Link key={m.id} to={"/chat/" + m.id}>
            {m.home.name} v {m.away.name}
          </Link>
        ))}
      </nav>
      {id && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget;
            if (
              await act(url, {
                body: new FormData(f).get("body"),
                clientMessageId: crypto.randomUUID(),
              })
            )
              f.reset();
          }}
        >
          <input name="body" required maxLength={500} placeholder="Message" />
          <button>Send</button>
        </form>
      )}
      {data?.map((x: any) => (
        <p key={x.id}>
          <b>{x.name}</b> {x.body}{" "}
          <button
            aria-label="Applaud"
            aria-pressed={x.liked}
            onClick={() =>
              act(
                "/chat/messages/" +
                  x.id +
                  "/reactions" +
                  (x.liked ? "/👏" : ""),
                { emoji: "👏" },
                x.liked ? "DELETE" : "POST",
              )
            }
          >
            👏 {x.likes}
          </button>
          <button
            onClick={async () => {
              const reason = prompt("Why are you reporting this message?");
              if (
                reason &&
                (await act("/chat/messages/" + x.id + "/reports", { reason }))
              )
                alert("Report submitted");
            }}
          >
            Report
          </button>
          {admin && (
            <button
              onClick={() => act("/admin/messages/" + x.id, {}, "DELETE")}
            >
              Hide
            </button>
          )}
        </p>
      ))}
    </section>
  );
}
