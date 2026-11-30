// node --test app/_lib/slice.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { crossing, halves } from "./slice.ts";

const at = (x, y) => ({ x, y });
const area = (poly) =>
  Math.abs(poly.reduce((sum, p, i) => sum + p.x * poly[(i + 1) % poly.length].y - poly[(i + 1) % poly.length].x * p.y, 0)) / 2;

test("crossing: through, missing, ending inside, vertical", () => {
  assert.deepEqual(crossing(at(-100, 50), at(300, 50), 200, 100), [0.25, 0.75]);
  assert.equal(crossing(at(-100, 150), at(300, 150), 200, 100), null);
  assert.equal(crossing(at(-100, -20), at(-20, 300), 200, 100), null);
  assert.deepEqual(crossing(at(-50, 50), at(50, 50), 200, 100), [0.5, 1]);
  assert.deepEqual(crossing(at(100, -100), at(100, 100), 200, 100), [0.5, 1]);
});

test("halves: cover the whole box, through sides and through corners", () => {
  for (const [p, q] of [
    [at(0, 20), at(200, 80)],
    [at(60, 0), at(90, 100)],
    [at(0, 0), at(200, 100)],
  ]) {
    const [a, b] = halves(200, 100, p, q);
    assert.ok(area(a) > 0 && area(b) > 0);
    assert.ok(Math.abs(area(a) + area(b) - 20000) < 1e-6);
  }
});
