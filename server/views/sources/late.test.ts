import { test } from "node:test";
import assert from "node:assert/strict";
import { Late, SOON_MS } from "./late";

const after = <T>(ms: number, value: T) => new Promise<T>((ok) => setTimeout(() => ok(value), ms));

test("à temps : la valeur, et rien n'est noté", async () => {
  const late = new Late();
  assert.equal(await late.within(after(5, "là"), 200), "là");
  assert.equal(late.any, false);
  assert.equal(late.refresh(60_000), 60_000);
  assert.equal(late.refresh(null), null);
});

test("en retard : rien, noté, et la vue se relit dans deux secondes", async () => {
  const late = new Late();
  assert.equal(await late.within(after(200, "trop tard"), 10), null);
  assert.equal(late.any, true);
  assert.equal(late.refresh(60_000), SOON_MS);
  assert.equal(late.refresh(null), SOON_MS);
});

test("rien n'arrive : les relectures s'espacent, puis repartent du premier pas", () => {
  const read = (at: number, missing = true) => {
    const late = new Late("u1:/views/hub");
    if (missing) late.note();
    return late.refresh(60_000, at);
  };
  assert.deepEqual([read(0), read(2_000), read(5_000), read(11_000), read(26_000), read(56_000)], [2_000, 3_000, 6_000, 15_000, 30_000, 30_000]);
  assert.equal(read(60_000, false), 60_000);
  assert.equal(read(61_000), 2_000, "tout était revenu : on repart du début");
  assert.equal(read(400_000), 2_000);
});

test("une lecture qui échoue après son temps ne fait rien tomber", async () => {
  const late = new Late();
  const broken = after(20, 0).then(() => { throw new Error("panne"); });
  assert.equal(await late.within(broken, 5), null);
  await after(40, 0);
});

test("une rangée en retard reste au pied tant que la vue est regardée, puis retrouve son rang", () => {
  const late = new Late("u1:/views/hub?retard");
  assert.equal(late.trailing("week", false, 0), false, "à l'heure");
  assert.equal(late.trailing("week", true, 1_000), true);
  assert.equal(late.trailing("week", false, 3_000), true, "la voilà : elle se pose où elle ne pousse rien");
  assert.equal(late.trailing("week", false, 63_000), true, "la page est toujours regardée");
  assert.equal(late.trailing("autre", false, 63_000), false);
  assert.equal(late.trailing("week", false, 200_000), false, "une autre visite");
  assert.equal(late.trailing("week", false, 201_000), false);
});
