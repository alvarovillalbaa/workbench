// El modelo conserva la separación entre instrucciones y pruebas del usuario.
export function emptyBook() {
  return {
    version: 0,
    steps: {},
    parts: [],
    fitted: [],
    draft: {},
    mode: "build",
    index: 0,
  };
}

export function checkReading(step, raw) {
  if (!step.unit) return null;
  const number = String(raw).trim().replace(",", ".");
  if (!/^\d{1,5}(\.\d{1,3})?$/.test(number) || +number <= 0)
    throw Error("Introduce una medida positiva en " + step.unit + ".");
  const value = +number;
  const pass =
    step.target == null
      ? value >= step.min
      : Math.abs(value - step.target) <= step.tolerance;
  return { value, unit: step.unit, pass };
}

export function logStep(book, step, status, draft, now) {
  const reading =
    draft.measure?.trim() || status === "ok"
      ? checkReading(step, draft.measure)
      : null;
  if (status === "ok" && reading?.pass === false) throw Error(step.retry);
  if (!["ok", "unknown"].includes(status)) throw Error("Resultado no válido.");
  if (!draft.photo && !draft.note?.trim() && !reading)
    throw Error(
      "Añade una foto, una medida o una observación antes de registrar.",
    );
  const result = { ...draft, reading, status, at: now };
  const prior = book.steps[book.index] || [];
  book.steps[book.index] = [...prior, result];
  delete book.draft[book.index];
  if (status === "ok") {
    const next = stepCount.find((k) => book.steps[k]?.at(-1)?.status !== "ok");
    if (next !== undefined) book.index = next;
  }
}
const stepCount = [0, 1, 2, 3];
export function count(book) {
  return stepCount.filter((i) => book.steps[i]?.at(-1)?.status === "ok").length;
}
export function addPart(book, draft, now, id) {
  if (book.fitted.length)
    throw Error("Termina o deshaz el montaje antes de añadir piezas.");
  if (!draft.note?.trim() && !draft.photo)
    throw Error(
      "Guarda una descripción o foto de la pieza antes de retirarla.",
    );
  book.parts.push({ ...draft, id, at: now });
  delete book.draft.parts;
}
export function pending(book) {
  return book.parts[book.parts.length - 1 - book.fitted.length] ?? null;
}
export function fit(book, id, now) {
  const next = pending(book);
  if (!next || next.id !== id) throw Error("Comprueba el orden de las piezas.");
  book.fitted.push({ id, at: now });
}
export function lookup(book, query) {
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return book.parts
    .map((part, i) => ({ ...part, n: i + 1 }))
    .filter((part) =>
      words.every((word) => normalize(part.note || "").includes(word)),
    );
}
export function validateDetail(e) {
  if (
    !e ||
    !["photo", "note"].includes(e.kind) ||
    typeof e.source !== "string" ||
    e.source.length > 120 ||
    typeof e.id !== "string" ||
    !e.id ||
    e.id.length > 200 ||
    typeof e.occurredAt !== "string" ||
    !Number.isFinite(Date.parse(e.occurredAt))
  )
    throw Error("Falta el identificador, la fecha o la fuente de la captura.");
  if (
    e.kind === "photo" &&
    (typeof e.asset !== "string" ||
      e.asset.length > 14_000_000 ||
      !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(e.asset))
  )
    throw Error("Se esperaba una foto JPEG de hasta 10 MB.");
  if (
    e.kind === "note" &&
    (typeof e.text !== "string" || !e.text.trim() || e.text.length > 3000)
  )
    throw Error("Nota vacía o demasiado larga.");
  return { id: e.id, source: e.source, occurredAt: e.occurredAt, kind: e.kind };
}
