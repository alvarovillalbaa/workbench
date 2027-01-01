import { test } from "node:test";
import assert from "node:assert/strict";
import {
  emptyBook,
  logStep,
  addPart,
  removeLastPart,
  amend,
  pending,
  fit,
  dimension,
  explain,
  count,
  lookup,
} from "../public/model.mjs";
import { projects } from "../public/projects.mjs";
import { lesson, predict } from "../public/lab.mjs";
for (const project of projects.slice(0, 4))
  test(
    project.name + " · interrupción, corrección, montaje y exportación",
    () => {
      let book = emptyBook();
      for (const step of project.steps) {
        logStep(
          book,
          step,
          "ok",
          step.unit
            ? { measure: String(step.min || step.target) }
            : { note: "Observación sintética" },
          "2027-01-01",
        );
        book = JSON.parse(JSON.stringify(book));
      }
      assert.equal(count(book), 5);
      assert.equal(book.steps[4][0].stepId, project.id + "-trial");
      addPart(
        book,
        {
          note: "Soporte",
          orientation: "izquierda",
          length: "2,5",
          unit: "cm",
        },
        "t",
        "base",
      );
      addPart(
        book,
        {
          note: "Tapa",
          requires: "base",
          photo: "antes",
          photoAfter: "después",
        },
        "t",
        "cover",
      );
      amend(book, "base", "Hacia la derecha", "hoy");
      assert.equal(lookup(book, "derecha")[0].note, "Soporte");
      assert.equal(pending(book).id, "base");
      pending(book).missing = true;
      assert.throws(() => fit(book, "base", "t"));
      assert.throws(() => fit(book, "cover", "t"));
      pending(book).missing = false;
      fit(book, "base", "t");
      book = JSON.parse(JSON.stringify(book));
      fit(book, "cover", "t");
      assert.equal(pending(book), null);
      book.lab = [predict(lesson(project), 10)];
      explain(book, "Prueba manual", "hoy");
      const exported = JSON.parse(JSON.stringify(book));
      assert.equal(exported.parts[0].length.mm, 25);
      assert.equal(exported.lab[0].observations[0].note, "Prueba manual");
      assert.equal(exported.parts[1].photoAfter, "después");
    },
  );
test("unidades y dependencias inválidas no modifican el inventario", () => {
  assert.equal(dimension("0,05", "m").mm, 50);
  for (const [x, u] of [
    [1, "ft"],
    [-1, "mm"],
    ["Infinity", "cm"],
    ["1e-2", "m"],
  ])
    assert.throws(() => dimension(x, u));
  const b = emptyBook();
  assert.throws(() => addPart(b, { note: "a", requires: "a" }, "t", "a"));
  assert.equal(b.parts.length, 0);
  assert.ok(Math.abs(predict(lesson(projects[0]), 3.25).output - 90) < 1e-9);
  assert.equal(predict(lesson(projects[2]), 90).output, 60);
});

test("al quitar un apoyo se conserva el borrador sin referencias huérfanas", () => {
  const b = emptyBook();
  addPart(b, { note: "apoyo" }, "t", "a");
  b.draft.parts = { requires: "a", note: "tapa" };
  removeLastPart(b);
  assert.deepEqual(b.draft.parts, { note: "tapa" });
  addPart(b, b.draft.parts, "t", "b");
  assert.equal(pending(b).id, "b");
});
