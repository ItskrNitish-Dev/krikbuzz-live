import { db, transaction } from "../src/db";
import { initial, applyDelivery, innings } from "../src/domain/cricket/engine";
import { open } from "../src/predictions";
import bcrypt from "bcryptjs";
import { credentials } from "../../packages/contracts";
await transaction(async (c) => {
  if (process.env.ADMIN_EMAIL) {
    const { email, password } = credentials.parse({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });
    await c.query(
      "insert into users(email,name,hash,role) values($1,'Editor',$2,'ADMIN') on conflict do nothing",
      [email, await bcrypt.hash(password, 12)],
    );
  }
  if ((await c.query("select id from matches limit 1")).rowCount) return;
  const teams = [];
  for (const [j, team] of [
    "Mumbai Waves",
    "Delhi Kites",
    "Kolkata Kings",
    "Chennai Stars",
    "Pune Foxes",
    "Kochi Tide",
  ].entries()) {
    const xi = [
      "Ari",
      "Dev",
      "Kiran",
      "Max",
      "Jay",
      "Ravi",
      "Tara",
      "Sam",
      "Ira",
      "Robin",
      "Alex",
    ].map(
      (n, k) =>
        n +
        " " +
        [
          "Das",
          "Singh",
          "Kapoor",
          "Kaur",
          "Sen",
          "Roy",
          "Shah",
          "Bose",
          "Gill",
          "Rao",
          "Rai",
        ][(k + j) % 11],
    );
    teams.push(
      (
        await c.query("insert into teams(name,xi) values($1,$2) returning id", [
          team,
          xi,
        ])
      ).rows[0].id,
    );
  }
  for (let j = 0; j < 6; j++) {
    const a = teams[j],
      b = teams[(j + 1) % 6];
    let s = initial(a, b, j % 2 ? "ODI" : "T20", j + 37);
    const events = [];
    if (j === 0 || j === 5) {
      s.status = "LIVE";
      while (s.status !== "COMPLETED" && (j === 5 || s.innings[0].balls < 24)) {
        if (s.status === "INNINGS_BREAK") {
          s.status = "LIVE";
          s.innings.push(innings(b));
        }
        const { nextState, ball } = applyDelivery(s);
        events.push(ball);
        s = nextState;
      }
    }
    const id = (
      await c.query(
        "insert into matches(a,b,venue,scheduled,state,version,running,due) values($1,$2,$3,$4,$5,$6,$7,now()+interval '1 minute') returning id",
        [
          a,
          b,
          ["Marine Oval", "Central Park", "East Field"][j % 3],
          new Date(Date.now() + (j === 5 ? -1 : j) * 86400000),
          s,
          events.length,
          j === 0,
        ],
      )
    ).rows[0].id;
    for (const [k, ball] of events.entries())
      await c.query("insert into deliveries(match,seq,ball) values($1,$2,$3)", [
        id,
        k + 1,
        ball,
      ]);
    if (j === 0) {
      await open(c, id, s);
      await c.query(
        "update matches set due=(select closes from questions where match=$1) where id=$1",
        [id],
      );
    }
  }
  for (const [title, body] of [
    [
      "How to read a chase",
      "Compare the required rate with the last over. A quiet over can push the asking rate up even when no wicket falls.",
    ],
    [
      "Inside the free hit",
      "A wide after a no-ball keeps the free hit alive. The next legal delivery ends the protection. A run-out is still possible.",
    ],
    [
      "The six-ball challenge",
      "Choose a run band before the window closes. Extras count too. Each correct call earns ten virtual points.",
    ],
  ])
    await c.query(
      "insert into news(title,content,published) values($1,$2,true)",
      [title, body],
    );
});
await db.end();
