import assert from "node:assert/strict";
import { test } from "node:test";
import { fake, resolveSkeleton } from "@autoskeleton/core";

test("only missing values use the placeholder, even during refresh", () => {
  const placeholder = ["dummy"];
  for (const data of [undefined, null]) {
    assert.deepEqual(resolveSkeleton({ data, placeholder, loading: false }), { value: placeholder, loading: true });
  }
  for (const data of [0, "", false, [], { name: "Ada" }]) {
    for (const loading of [true, false]) {
      const result = resolveSkeleton({ data, placeholder, loading });
      assert.equal(result.value, data);
      assert.equal(result.loading, loading);
    }
    assert.equal(resolveSkeleton({ data, placeholder }).loading, false);
  }
});

test("placeholder data is deterministic and list keys are unique", () => {
  const rows = () => fake.list(5, (i) => ({
    id: fake.id(i), numeric: fake.id(i, "number"), name: fake.name(i),
    email: fake.email(i), lines: fake.lines(3, 25, i), title: fake.text(16, i),
    summary: fake.sentence(4, i), body: fake.paragraph(2, i),
    image: fake.image(64, 80), count: fake.number(3), createdAt: fake.date(),
  }));
  const items = rows();
  assert.deepEqual(items, rows());
  assert.equal(new Set(items.map((row) => row.id)).size, 5);
  assert.deepEqual(items.map((row) => row.numeric), [-1, -2, -3, -4, -5]);
  assert.equal(items[0].lines.split("\n").length, 3);
  assert.notEqual(items[0].lines, items[1].lines);
  assert.match(decodeURIComponent(items[0].image), /width="64" height="80"/);
  assert.equal(items[0].count, 888);
  assert.equal(fake.lines(0), "");
  assert.deepEqual(fake.list(0, fake.name), []);
});
