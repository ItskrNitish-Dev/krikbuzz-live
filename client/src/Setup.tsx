import React, { useState } from "react";
import { act, useData } from "./api";
export function Catalog({ kind }: { kind: string }) {
  const url = "/admin/" + kind,
    rows = useData(url).data,
    teams = useData("/teams").data;
  const [edit, set] = useState<any>({});
  return (
    <>
      <form
        key={edit.id || "create"}
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          if (
            await act(
              url + (edit.id ? "/" + edit.id : ""),
              Object.fromEntries(new FormData(f)),
              edit.id ? "PATCH" : "POST",
            )
          ) {
            set({});
            f.reset();
          }
        }}
      >
        <label>
          Name <input name="name" required defaultValue={edit.name} />
        </label>
        {kind === "venues" ? (
          ["city", "country", "timezone"].map((k) => (
            <label key={k}>
              {k}{" "}
              <input
                name={k}
                defaultValue={edit[k] ?? (k === "timezone" ? "UTC" : "")}
                required
              />
            </label>
          ))
        ) : kind === "series" ? (
          <>
            <select name="format" defaultValue={edit.format}>
              <option>T20</option>
              <option>ODI</option>
              <option>TEST</option>
            </select>
            {["starts", "ends"].map((k) => (
              <label key={k}>
                {k}
                <input
                  type="date"
                  name={k}
                  required
                  defaultValue={edit[k]?.slice(0, 10)}
                />
              </label>
            ))}
          </>
        ) : (
          <>
            <select name="team" defaultValue={edit.team}>
              {teams?.map((x: any) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            <select name="role" defaultValue={edit.role}>
              {["Batter", "Keeper", "Bowler", "All-rounder"].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </>
        )}
        <button>{edit.id ? "Save" : "Create"}</button>
        {edit.id && (
          <button type="button" onClick={() => set({})}>
            Cancel
          </button>
        )}
      </form>
      {rows?.map((x: any) => (
        <article key={x.id}>
          {x.name} · {x.role || x.format || x.city}{" "}
          {!x.position && (
            <>
              <button onClick={() => set(x)}>Edit</button>
              <button
                onClick={() =>
                  confirm("Delete " + x.name + "?") &&
                  act(url + "/" + x.id, {}, "DELETE")
                }
              >
                Delete
              </button>
            </>
          )}
        </article>
      ))}
    </>
  );
}
export function Setup({ m }: { m: any }) {
  const players = useData("/players").data;
  const teams = [m.home, m.away];
  function save(action: string, data: any) {
    return act(
      "/admin/matches/" + m.id + "/" + action,
      { ...data, expectedVersion: m.version },
      "PUT",
    );
  }
  return (
    <details>
      <summary>Schedule, toss and playing XI · v{m.version}</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          void save("schedule", {
            venue: d.get("venue"),
            scheduled: new Date(String(d.get("scheduled"))).toISOString(),
          });
        }}
      >
        <input name="venue" required defaultValue={m.venue} />
        <label>
          New start time{" "}
          <input type="datetime-local" name="scheduled" required />
        </label>
        <button>Reschedule</button>
      </form>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save("toss", Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        <label>
          Toss winner{" "}
          <select name="winnerId" defaultValue={m.state.toss?.winner}>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <select name="decision" defaultValue={m.state.toss?.decision}>
          <option>BAT</option>
          <option>BOWL</option>
        </select>
        <button>Save toss</button>
      </form>
      <form
        key={m.version}
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          void save("playing-xi", {
            teams: teams.map((t) => {
              const battingOrder = d.getAll(t.id);
              return {
                teamId: t.id,
                battingOrder,
                captainId: battingOrder[Number(d.get(t.id + "captain")) - 1],
                keeperId: battingOrder[Number(d.get(t.id + "keeper")) - 1],
              };
            }),
          });
        }}
      >
        <p>
          Select 11 different players. Slots 7–11 must be bowlers or
          all-rounders.
        </p>
        {players &&
          teams.map((t) => {
            const roster = players.filter((p: any) => p.team === t.id),
              current = m.state.squads?.find((s: any) => s.teamId === t.id);
            return (
              <fieldset key={t.id}>
                <legend>{t.name}</legend>
                {t.xi.map((_: string, j: number) => (
                  <label style={{ display: "block" }} key={j}>
                    {j + 1}.{" "}
                    <select
                      name={t.id}
                      defaultValue={current?.order[j] ?? roster[j].id}
                    >
                      {roster.map((p: any) => (
                        <option key={p.id} value={p.id}>
                          {p.name} · {p.role}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
                {["captain", "keeper"].map((role, j) => (
                  <label key={role}>
                    {role} slot
                    <input
                      type="number"
                      min={1}
                      max={11}
                      required
                      name={t.id + role}
                      defaultValue={(current?.[role] ?? j) + 1}
                    />
                  </label>
                ))}
              </fieldset>
            );
          })}
        <button disabled={!players}>Save playing XIs</button>
      </form>
    </details>
  );
}
