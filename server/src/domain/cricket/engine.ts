export function innings(team: string) {
  return {
    team,
    declared: false,
    runs: 0,
    wickets: 0,
    balls: 0,
    striker: 0,
    partner: 1,
    free: false,
    overRuns: 0,
  };
}
export function initial(
  first: string,
  second: string,
  format: string,
  seed: number,
) {
  return {
    first,
    second,
    format,
    seed,
    limit: format === "TEST" ? 2700 : format === "ODI" ? 300 : 120,
    winner: null as string | null,
    status: "UPCOMING",
    result: "",
    innings: [innings(first)],
  };
}
export type State = ReturnType<typeof initial>;
export const overs = (balls: number) =>
  Math.floor(balls / 6) + "." + (balls % 6);
export const outcomes = [
  "0",
  "0",
  "0",
  "0",
  "1",
  "1",
  "1",
  "1",
  "2",
  "2",
  "3",
  "4",
  "4",
  "6",
  "Wd",
  "Nb",
  "Lb",
  "B",
  "W",
  "RO",
] as const;
export function applyDelivery(state: State, force?: (typeof outcomes)[number]) {
  if (state.status !== "LIVE") throw Error("Inactive innings");
  const s = structuredClone(state),
    i = s.innings.at(-1)!,
    n = s.innings.length;
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  let code =
    force ?? outcomes[Math.floor((s.seed / 4294967296) * outcomes.length)];
  if (i.free && code === "W") code = "0";
  const legal = code !== "Wd" && code !== "Nb",
    extra = ["Wd", "Nb", "B", "Lb"].includes(code) ? 1 : 0;
  const bat = Number(code) || 0,
    total = bat + extra,
    wicket = code === "W" || code === "RO";
  const ball = {
    inning: n,
    over: Math.floor(i.balls / 6),
    label: overs(i.balls + Number(legal)),
    striker: i.striker,
    partner: i.partner,
    bowler: 6 + (Math.floor(i.balls / 6) % 5),
    code,
    bat,
    extra,
    total,
    wicket,
    legal,
    free: i.free,
  };
  i.runs += total;
  i.overRuns += total;
  if (legal) i.balls++;
  i.free = code === "Nb" || (i.free && !legal);
  if (wicket) {
    i.wickets++;
    if (i.wickets < 10) i.striker = i.wickets + 1;
  }
  const swap = () => {
    [i.striker, i.partner] = [i.partner, i.striker];
  };
  if (legal && total % 2) swap();
  const endOver = legal && i.balls % 6 === 0;
  if (endOver) {
    swap();
    i.overRuns = 0;
  }
  resolve(s);
  return {
    nextState: s,
    ball: { ...ball, endOver, score: i.runs + "/" + i.wickets },
  };
}

export function remaining(s: State) {
  return Math.max(
    0,
    s.limit -
      (s.format === "TEST"
        ? s.innings.reduce((a, x) => a + x.balls, 0)
        : s.innings.at(-1)!.balls),
  );
}
export function chase(s: State) {
  if (s.innings.length !== (s.format === "TEST" ? 4 : 2)) return null;
  const team = s.innings.at(-1)!.team;
  return s.innings
    .slice(0, -1)
    .reduce((a, i) => a + (i.team === team ? -i.runs : i.runs), 1);
}
export function canFollowOn(s: State) {
  return (
    s.format === "TEST" &&
    s.status === "INNINGS_BREAK" &&
    s.innings.length === 2 &&
    s.innings[0].runs - s.innings[1].runs >= 200
  );
}
export function startInnings(state: State, follow = false) {
  if (state.status !== "INNINGS_BREAK" || (follow && !canFollowOn(state)))
    throw Error("Invalid innings");
  const s = structuredClone(state);
  const last = s.innings.at(-1)!.team;
  s.innings.push(
    innings(follow ? last : last === s.first ? s.second : s.first),
  );
  s.status = "LIVE";
  return s;
}
export function declare(state: State) {
  if (
    state.format !== "TEST" ||
    state.status !== "LIVE" ||
    state.innings.length === 4
  )
    throw Error("Invalid declaration");
  const s = structuredClone(state);
  s.innings.at(-1)!.declared = true;
  resolve(s);
  return s;
}
function resolve(s: State) {
  const i = s.innings.at(-1)!,
    test = s.format === "TEST",
    target = chase(s),
    time = remaining(s) === 0;
  const other = i.team === s.first ? s.second : s.first;
  const closed = i.wickets === 10 || i.declared || (!test && time);
  function finish(result: string, winner: string | null = null) {
    s.result = result;
    s.winner = winner;
    s.status = "COMPLETED";
  }
  if (target !== null) {
    if (i.runs >= target)
      return finish("Won by " + (10 - i.wickets) + " wickets", i.team);
    if (closed)
      return i.runs === target - 1
        ? finish("Tie")
        : finish("Won by " + (target - 1 - i.runs) + " runs", other);
  }
  if (test && closed && s.innings.length === 3) {
    const margin = s.innings.reduce(
      (a, x) => a + (x.team === other ? x.runs : -x.runs),
      0,
    );
    if (margin > 0)
      return finish("Won by an innings and " + margin + " runs", other);
  }
  if (test && time) return finish("Draw");
  if (closed) s.status = "INNINGS_BREAK";
}
