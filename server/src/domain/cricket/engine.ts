export function innings(team: string) {
  return {
    team,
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
    limit: format === "ODI" ? 300 : 120,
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
  const lead = i.runs - s.innings[0].runs;
  if (i.wickets === 10 || i.balls === s.limit || (n === 2 && lead > 0)) {
    s.status = n === 1 ? "INNINGS_BREAK" : "COMPLETED";
    if (n === 2)
      s.result =
        lead > 0
          ? "Chasing side won by " + (10 - i.wickets) + " wickets"
          : lead === 0
            ? "Tie"
            : "Batting first won by " + -lead + " runs";
  }
  return {
    nextState: s,
    ball: { ...ball, endOver, score: i.runs + "/" + i.wickets },
  };
}
