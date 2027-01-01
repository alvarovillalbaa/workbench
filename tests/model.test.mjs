import { test } from "node:test";
import assert from "node:assert/strict";
import { projects } from "../public/projects.mjs";
import {
  emptyBook,
  logStep,
  count,
  checkReading,
  addPart,
  pending,
  fit,
  lookup,
  validateDetail,
} from "../public/model.mjs";

test("Comprobación de escala y separación de observaciones", () => {
  const b = emptyBook(),
    s = projects[0].steps[0];
  for (const measure of ["50.51", "49", "NaN", "-5", ""])
    assert.throws(() => logStep(b, s, "ok", { measure }, "d"));
  assert.equal(count(b), 0);
  logStep(b, s, "unknown", { note: "No se ve la marca" }, "d");
  assert.equal(count(b), 0);
  logStep(b, s, "ok", { measure: "49,5" }, "d");
  assert.equal(b.steps[0].length, 2);
  assert.equal(b.index, 1);
  assert.equal(count(b), 1);
  assert.throws(() =>
    logStep(b, projects[0].steps[1], "ok", { note: "   " }, "d"),
  );
});
test("Las cuatro guías se completan sin inventar evidencia", () => {
  for (const p of projects) {
    const b = emptyBook();
    for (const step of p.steps)
      logStep(
        b,
        step,
        "ok",
        step.unit
          ? { measure: String(step.min || step.target) }
          : { note: "Prueba manual" },
        "d",
      );
    assert.equal(count(b), p.steps.length);
  }
  assert.equal(checkReading(projects[2].steps[1], "191.9").pass, false);
});
test("La reconstrucción respeta el orden, la búsqueda mantiene la procedencia", () => {
  const b = emptyBook();
  assert.throws(() => addPart(b, {}, "d", "p1"));
  addPart(b, { note: "Pieza de plástico" }, "d", "p1");
  addPart(b, { note: "Tornillo negro" }, "d", "p2");
  assert.equal(lookup(b, "plastico")[0].n, 1);
  assert.equal(lookup(b, "arandela").length, 0);
  assert.equal(pending(b).id, "p2");
  assert.throws(() => fit(b, "p1", "d"));
  fit(b, "p2", "d");
  assert.throws(() => addPart(b, { note: "desorden" }, "d", "p3"));
  fit(b, "p1", "d");
  assert.equal(pending(b), null);
  assert.throws(() => fit(b, "p1", "d"));
});
test("Solo se aceptan fotos JPEG embebidas y notas acotadas", () => {
  const e = {
    id: "a",
    source: "watch",
    kind: "note",
    occurredAt: "2027-01-01T10:00:00Z",
    text: "Hola",
  };
  assert.equal(validateDetail(e).source, "watch");
  assert.throws(() =>
    validateDetail({ ...e, kind: "photo", asset: "https://example.org/a.jpg" }),
  );
  assert.throws(() => validateDetail({ ...e, text: "x".repeat(3001) }));
  assert.throws(() => validateDetail({ ...e, id: "" }));
});
import { lesson, predict } from "../public/lab.mjs";
test("Predicciones independientes del registro de pruebas", () => {
  const [, robot, panel, mirror] = projects.map(lesson);
  assert.ok(Math.abs(predict(robot, 4).output - 0.03924) < 1e-8);
  assert.ok(Math.abs(predict(panel, 30).output - 30) < 1e-8);
  assert.equal(predict(mirror, 20).output, 90);
  assert.throws(() => predict(panel, 100));
  assert.throws(() => predict(mirror, NaN));
});
