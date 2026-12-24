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

import {
  declare,
  startInnings,
  chase,
  canFollowOn,
} from "./src/domain/cricket/engine";
const longMatch = () => ({ ...initial("a", "b", "TEST", 27), status: "LIVE" });
test("Test time ends in draw except on decisive delivery", () => {
  const s = longMatch();
  s.innings[0].balls = 2699;
  expect(applyDelivery(s, "0").nextState.result).toBe("Draw");
  expect(applyDelivery(s, "Nb").nextState.status).toBe("LIVE");
});
test("a first innings lead of 200 permits a follow-on and innings victory", () => {
  const s = longMatch();
  s.innings[0].runs = 300;
  const second = startInnings(declare(s));
  second.innings[1].runs = 101;
  expect(canFollowOn(declare(second))).toBe(false);
  second.innings[1].runs = 100;
  const third = startInnings(declare(second), true);
  expect(third.innings[2].team).toBe("b");
  third.innings[2].runs = 150;
  third.innings[2].wickets = 9;
  expect(applyDelivery(third, "W").nextState).toMatchObject({
    winner: "a",
    result: "Won by an innings and 50 runs",
  });
});
test("fourth innings chase uses both team aggregates", () => {
  const s = longMatch();
  s.innings[0].runs = 200;
  const second = startInnings(declare(s));
  second.innings[1].runs = 201;
  const third = startInnings(declare(second));
  third.innings[2].runs = 50;
  const fourth = startInnings(declare(third));
  expect(chase(fourth)).toBe(50);
  fourth.innings[3].runs = 49;
  expect(applyDelivery(fourth, "4").nextState.winner).toBe("b");
  fourth.innings[3].wickets = 9;
  expect(applyDelivery(fourth, "W").nextState.result).toBe("Tie");
});
