import { addPart, emptyBook, fit, pending } from "./model.mjs";

// A separate, ephemeral record. No browser storage, images or bridge.
export function example() {
  const b = emptyBook();
  addPart(b, { note: "A · Soporte de cartón", orientation: "marca hacia arriba" },
    "2027-01-01T10:00:00Z", "base");
  addPart(b, { note: "B · Panel de papel", requires: "base" },
    "2027-01-01T10:01:00Z", "panel");
  return b;
}

export function preview(b) {
  const current = pending(b);
  return {
    message: current ? current.note : "Montaje simulado completo",
    missing: current?.missing ?? false,
    done: b.fitted.length,
    total: b.parts.length,
  };
}

export function change(b, action) {
  const part = pending(b);
  if (action === "undo" && b.fitted.length) b.fitted.pop();
  if (action === "missing" && part) part.missing = !part.missing;
  if (action === "fit" && part) fit(b, part.id, new Date().toISOString());
  return preview(b);
}

if (typeof document !== "undefined") {
  let book = example();
  const el = (id) => document.getElementById(id);
  function paint({message, missing, done, total}) {
    el("stage").textContent = done + "/" + total + " · " + message;
    el("fit").disabled = missing || done === total;
    el("missing").disabled = done === total;
    el("missing").textContent = missing ? "Ya la encontré" : "Falta la pieza";
    el("undo").disabled = !done;
    for (const [i,id] of ["base","panel"].entries())
      el(id).setAttribute("fill", i < done ? "#096650" : i === done && missing ? "#a73514" : "#516677");
  }
  for (const id of ["fit","missing","undo"])
    el(id).onclick = () => paint(change(book,id));
  paint(preview(book));
}
