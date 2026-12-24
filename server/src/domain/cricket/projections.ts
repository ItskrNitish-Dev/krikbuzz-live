import { type applyDelivery } from "./engine";
type Delivery = ReturnType<typeof applyDelivery>["ball"];
export function project(events: Delivery[], xi: string[]) {
  const partnerships: { pair: string; runs: number; balls: number }[] = [];
  const wickets: {
    wicket: number;
    batter: string;
    score: string;
    over: string;
  }[] = [];
  const milestones: { batter: string; runs: number; over: string }[] = [];
  const totals = Array<number>(11).fill(0);
  const summary = new Map<
    number,
    {
      over: number;
      runs: number;
      wickets: number;
      balls: number;
      charged: number;
      bowler: number;
    }
  >();
  let pair: (typeof partnerships)[number] | undefined;
  let partner = 1,
    prior = 0;
  for (const ball of events) {
    if (!pair) {
      pair = {
        pair: xi[ball.striker] + " & " + xi[ball.partner ?? partner],
        runs: 0,
        balls: 0,
      };
      partnerships.push(pair);
    }
    pair.runs += ball.total;
    pair.balls += Number(ball.legal);
    const over = summary.get(ball.over) ?? {
      over: ball.over + 1,
      runs: 0,
      wickets: 0,
      balls: 0,
      charged: 0,
      bowler: ball.bowler,
    };
    over.runs += ball.total;
    over.balls += Number(ball.legal);
    over.wickets += Number(ball.wicket);
    if (!["Lb", "B"].includes(ball.code)) over.charged += ball.total;
    summary.set(ball.over, over);
    const runs = (totals[ball.striker] += ball.bat);
    if (Math.floor(runs / 50) > Math.floor((runs - ball.bat) / 50))
      milestones.push({ batter: xi[ball.striker], runs, over: ball.label });
    if (ball.wicket) {
      wickets.push({
        wicket: wickets.length + 1,
        batter: xi[ball.striker],
        score: ball.score,
        over: ball.label,
      });
      pair = undefined;
    }
    if (ball.striker !== prior) partner = prior;
    prior = ball.wicket ? wickets.length + 1 : ball.striker;
  }
  return { partnerships, wickets, milestones, summary: [...summary.values()] };
}
