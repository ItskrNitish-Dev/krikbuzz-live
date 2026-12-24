import { test, expect } from "vitest";
import {
  applyDelivery,
  initial,
  innings,
  overs,
} from "./src/domain/cricket/engine";
const live = () => ({ ...initial("a", "b", "T20", 37), status: "LIVE" });
test("automatic runs do not swap and free hit survives a wide", () => {
  const a = applyDelivery(live(), "Nb").nextState,
    b = applyDelivery(a, "Wd").nextState;
  expect(b.innings[0]).toMatchObject({
    runs: 2,
    striker: 0,
    balls: 0,
    free: true,
  });
  expect(applyDelivery(b, "W").ball.wicket).toBe(false);
  expect(applyDelivery(b, "RO").ball.wicket).toBe(true);
});
test("a single at over end swaps twice", () => {
  const s = live();
  s.innings[0].balls = 5;
  expect(applyDelivery(s, "1").nextState.innings[0].striker).toBe(0);
  expect(overs(110)).toBe("18.2");
});
test("replay is deterministic, with quota and innings bounds", () => {
  for (const format of ["ODI", "T20"]) {
    const s = initial("a", "b", format, 42);
    s.status = "LIVE";
    let state = s;
    const bowlers: number[] = [];
    while (state.status === "LIVE") {
      const x = applyDelivery(state);
      expect(x).toEqual(applyDelivery(state));
      if (x.ball.endOver) bowlers.push(x.ball.bowler);
      state = x.nextState;
    }
    expect(state.innings[0].balls).toBeLessThanOrEqual(s.limit);
    expect(
      bowlers.every(
        (b, j) =>
          b !== bowlers[j - 1] &&
          bowlers.filter((n) => n === b).length <= s.limit / 30,
      ),
    ).toBe(true);
    expect(s.innings[0].runs).toBe(0);
  }
});
test("winning extras end immediately and ties are distinct", () => {
  const s = live();
  s.innings.push(innings("b"));
  s.innings[1].balls = 119;
  expect(applyDelivery(s, "Wd").nextState.status).toBe("COMPLETED");
  expect(applyDelivery(s, "0").nextState.result).toBe("Tie");
});
