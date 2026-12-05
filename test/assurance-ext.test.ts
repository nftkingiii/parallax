import { test } from "node:test";
import assert from "node:assert/strict";
import { losses } from "../src/validators.ts";
import { movedTo } from "../src/settlement.ts";

const ideal = [{ effective_balance: "32000000000", head: "200", target: "370", source: "200", inactivity: "0" }];

test("losses: a full vote loses nothing, a missed target and head lose the ideal plus the penalty", () => {
  const eb = new Map([[1, 32e9], [2, 32e9], [3, 0]]);
  const total = [
    { validator_index: "1", head: "200", target: "370", source: "200", inactivity: "0" },
    { validator_index: "2", head: "0", target: "-370", source: "-200", inactivity: "0" },
    { validator_index: "3", head: "0", target: "0", source: "0", inactivity: "0" }, // exited: no effective balance, not counted
  ];
  const r = losses(ideal, total, eb);
  assert.equal(r.n, 2);
  assert.equal(r.ebSum, 64e9);
  assert.equal(r.missedTarget, 1);
  assert.equal(r.missedHead, 1);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].i, 2);
  assert.equal(r.rows[0].lost, 770 + 570);
});

test("movedTo: finds the exact token transfer to the recipient and ignores other tokens and recipients", () => {
  const usdc = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
  const to = "0x34738907D3187aF0351AEcF8D92Ff3Ce4ECE258E";
  const topic = (a: string) => "0x" + a.toLowerCase().replace(/^0x/, "").padStart(64, "0");
  const log = (token: string, dest: string, amount: bigint) => ({
    address: token,
    topics: ["0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef", topic("0x09aea4b2242abC8bb4BB78D537A67a245A7bEC64"), topic(dest)],
    data: "0x" + amount.toString(16).padStart(64, "0"),
  });
  const rcpt = { logs: [log(usdc, to, 10_000_000n), log(usdc, "0x0000000000000000000000000000000000000001", 99n), log("0x4200000000000000000000000000000000000006", to, 5n)] };
  assert.deepEqual(movedTo(rcpt, usdc, to, "10000000"), { found: true, amounts: ["10000000"] });
  assert.equal(movedTo(rcpt, usdc, to, "9999999").found, false);
  assert.equal(movedTo(rcpt, usdc, "0x0000000000000000000000000000000000000002", "99").found, false);
});
