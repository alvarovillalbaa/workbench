import "./bridge.js";
import { lesson, predict } from "./lab.mjs";
import { projects, source } from "./projects.mjs";
import { drawing } from "./diagrams.mjs";
import {
  emptyBook,
  logStep,
  count,
  addPart,
  removeLastPart,
  pending,
  fit,
  lookup,
  validateDetail,
  amend,
  explain,
} from "./model.mjs";
import { read, write } from "./store.mjs";

const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? "").replace(
    /[<>&"']/g,
    (k) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[
        k
      ],
  );
const number = (n) => String(n).padStart(2, "0");
const now = () => new Date().toISOString();
const icon = (path) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  path +
  '"/></svg>';
const photoIcon = icon(
  "M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
);
const speaker = icon("M4 9H8l5-4v14l-5-4H4z M17 8q4 4 0 8 M20 5q6 7 0 14");
const bridge = window.WearablesBridge.create("workbench");
const draftKey = () => (book.mode === "build" ? book.index : "parts");
const currentDraft = () => book.draft[draftKey()] || {};
const currentStep = () => project.steps[book.index];
const displayTime = (at) =>
  new Date(at).toLocaleString("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  });
const key = "workbench-project";
let switching = false;
let book,
  project,
  saved,
  chain = Promise.resolve(),
  timer,
  generation = 0,
  emitToken = 0;
function error(message = "") {
  $("alert").hidden = !message;
  $("alert").textContent = message;
}
function stop() {
  bridge.cancel();
  generation++;
  emitToken++;
  window.speechSynthesis?.cancel();
}
async function load(id) {
  const n = ++generation;
  const p = projects.find((v) => v.id === id) || projects[0];
  const next = await read(p.id);
  if (n !== generation) return;
  project = p;
  book = next;
  book.total = p.steps.length;
  localStorage.setItem(key, p.id);
  $("project").value = p.id;
  $("sync").textContent = "Local";
  saved = book.version;
  show();
}
function persist(refresh = true) {
  clearTimeout(timer);
  timer = null;
  $("sync").textContent = "Guardando…";
  book.version++;
  const snapshot = structuredClone(book),
    id = project.id;
  chain = chain.then(async () => {
    if (saved !== snapshot.version - 1) {
      $("sync").textContent = "Sin guardar";
      return error("Exporta los cambios antes de recargar.");
    }
    try {
      await write(id, snapshot);
      saved = snapshot.version;
      // The next edit may already be waiting for its debounce timer.
      if (book.version === saved && !timer)
        $("sync").textContent = "En el dispositivo";
    } catch (e) {
      error(
        e.name === "QuotaExceededError"
          ? "No queda espacio. Exporta antes de recargar."
          : e.message,
      );
      $("sync").textContent = "Sin guardar";
    }
  });
  if (refresh) show();
}
function update(fields, refresh = false) {
  book.draft[draftKey()] = { ...currentDraft(), ...fields };
  if (refresh) persist();
  else {
    $("sync").textContent = "Editando…";
    clearTimeout(timer);
    timer = setTimeout(() => persist(false), 300);
  }
}
function flush() {
  // persist() clears the timer synchronously. An older write completing must
  // never decide whether a newer draft needs to be saved.
  if (timer) persist(false);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flush();
});
window.addEventListener("pagehide", flush);
function link(url, text) {
  if (!url) return "";
  return (
    '<a href="' +
    esc(url) +
    '" target="_blank" rel="noopener noreferrer">' +
    text +
    icon("M6 18L18 6M8 6h10v10") +
    "</a>"
  );
}
function image(photo, when = "antes") {
  return photo
    ? '<button class="photo" aria-label="Ampliar foto · ' +
        when +
        '"><img src="' +
        esc(photo) +
        '" alt="Foto · ' +
        when +
        '"></button>'
    : "";
}
function record(item) {
  return (
    '<div class="record">' +
    image(item.photo) +
    image(item.photoAfter, "después") +
    "<div><p>" +
    esc(item.note || "Solo registro visual o medida") +
    "</p>" +
    (item.orientation
      ? "<p>Orientación · " + esc(item.orientation) + "</p>"
      : "") +
    (item.length?.unit
      ? "<p>Medida · " +
        esc(item.length.value) +
        " " +
        esc(item.length.unit) +
        "</p>"
      : "") +
    (item.hypothesis ? "<p>Hipótesis · " + esc(item.hypothesis) + "</p>" : "") +
    (item.doubt ? "<p>Duda · " + esc(item.doubt) + "</p>" : "") +
    (item.corrections || [])
      .map(
        (c) =>
          "<p>Corrección · " + displayTime(c.at) + " · " + esc(c.note) + "</p>",
      )
      .join("") +
    (item.observations || [])
      .map(
        (c) =>
          "<p>Observado · " + displayTime(c.at) + " · " + esc(c.note) + "</p>",
      )
      .join("") +
    (item.reading
      ? "<strong>" + item.reading.value + " " + item.reading.unit + "</strong> "
      : "") +
    "<small>" +
    displayTime(item.at) +
    (item.status === "unknown"
      ? " · Pendiente de revisar"
      : item.status === "ok"
        ? " · Comprobado"
        : "") +
    "</small></div></div>"
  );
}
function form(part = false) {
  const d = currentDraft();
  const s = currentStep();
  return (
    '<section class="card form"><h2>' +
    (part ? "Registrar una pieza" : "Registrar la prueba") +
    "</h2>" +
    (!part && s.unit
      ? '<label for="measure">' +
        s.label +
        " (" +
        s.unit +
        ')</label><input id="measure" inputmode="decimal" maxlength="10" placeholder="Medida real" value="' +
        esc(d.measure) +
        '">'
      : "") +
    '<label for="note">' +
    (part ? "Pieza, posición y orientación" : "Observaciones") +
    "</label>" +
    '<textarea id="note" rows="3" maxlength="3000" placeholder="' +
    (part
      ? "Ej. Arandela negra bajo el tornillo corto, lado liso hacia arriba."
      : "Anota qué has visto o qué falta por comprobar.") +
    '">' +
    esc(d.note) +
    "</textarea>" +
    `<details><summary>Orientación, hipótesis y dudas</summary>
      <label>Orientación<input id="orientation" maxlength="160" value="${esc(d.orientation)}"></label>
      <label>Hipótesis propia<input id="hypothesis" maxlength="300" value="${esc(d.hypothesis)}"></label>
      <label>Duda pendiente<input id="doubt" maxlength="300" value="${esc(d.doubt)}"></label>
    </details>` +
    (part
      ? `<label>Longitud observada<input id="length" inputmode="decimal" maxlength="10" value="${esc(d.length)}"></label>
      <label>Unidad<select id="unit">${["mm", "cm", "m"].map((u) => `<option ${d.unit === u ? "selected" : ""}>${u}</option>`).join("")}</select></label>
      <label>Antes de reponer, montar<select id="requires"><option value="">Sin requisito</option>
      ${book.parts.map((p, i) => `<option value="${esc(p.id)}" ${d.requires === p.id ? "selected" : ""}>Paso ${i + 1} · ${esc(p.note?.slice(0, 30))}</option>`).join("")}</select></label>`
      : "") +
    '<div class="row">' +
    (d.photo
      ? image(d.photo) + '<button id="removePhoto">Quitar foto</button>'
      : '<button id="camera">' +
        photoIcon +
        " Foto previa</button>" +
        (bridge.available
          ? '<button id="glasses">Desde las gafas</button>'
          : "")) +
    '<input type="file" id="file" accept="image/jpeg,image/png,image/webp" hidden></div>' +
    (d.photoAfter
      ? image(d.photoAfter, "después") +
        '<button id="removeAfter">Quitar foto posterior</button>'
      : '<label>Foto posterior<input type="file" id="after" accept="image/jpeg,image/png,image/webp"></label>') +
    (part
      ? '<button class="primary" id="part">Guardar paso ' +
        number(book.parts.length + 1) +
        "</button>"
      : '<div class="result"><button id="unknown">Tengo dudas</button><button class="primary" id="ok">Comprobar y guardar</button></div>') +
    "<small>Los borradores se conservan aquí. Exporta una copia antes de borrar los datos del navegador.</small></section>"
  );
}
function sessionCard(session) {
  if (!session) return "";
  return `<details class="session">
    <summary>Primera sesión de mesa</summary>
    <p>${esc(session.goal)}</p>
    <p><strong>Material</strong> · ${esc(session.material)}</p>
    <p><strong>Mediciones</strong> · ${esc(session.measure)}</p>
    <p><strong>Evidencia</strong> · ${esc(session.evidence)}</p>
    <p><strong>Para avanzar</strong> · ${esc(session.pass)}</p>
    <p><strong>Si falla</strong> · ${esc(session.retry)}</p>
    <small>Maqueta sin alimentación · referencia ${esc(session.revision.slice(0, 7))}</small>
  </details>`;
}
function guide() {
  const s = currentStep(),
    done = count(book),
    history = book.steps[book.index] || [];
  const result = history.at(-1)?.status;
  return (
    '<div class="column">' +
    '<div class="progress"><span class="meta">Guía de maqueta · ' +
    done +
    "/" +
    project.steps.length +
    '</span><button id="history">Historial</button></div>' +
    '<div class="steps">' +
    project.steps
      .map((v, i) => {
        const state = book.steps[i]?.at(-1)?.status;
        return (
          '<button data-step="' +
          i +
          '" aria-label="Paso ' +
          (i + 1) +
          ". " +
          v.title +
          '" aria-current="' +
          (i === book.index ? "step" : "false") +
          '">' +
          number(i + 1) +
          (state === "ok" ? " ✓" : state === "unknown" ? " ?" : "") +
          "</button>"
        );
      })
      .join("") +
    "</div>" +
    '<section class="technical">' +
    drawing(projects.indexOf(project)) +
    '<div class="caption"><span>FIG. ' +
    number(projects.indexOf(project) + 1) +
    "</span><span>" +
    project.drawing +
    "</span></div></section>" +
    '<div class="links">' +
    link(source(project, project.file), "Plantilla") +
    link(source(project), "Mecánica") +
    "</div>" +
    '<h3>Prepara el banco</h3><p class="supplies">' +
    project.supplies +
    "</p>" +
    sessionCard(project.session) +
    '</div><div class="column"><div class="row"><span class="meta">Paso ' +
    number(book.index + 1) +
    (result === "ok"
      ? " · Hecho"
      : result === "unknown"
        ? " · En revisión"
        : "") +
    "</span>" +
    '<button id="read">' +
    speaker +
    " Escuchar</button></div><h1>" +
    s.title +
    '</h1><p class="lead">' +
    s.action +
    "</p>" +
    "<details><summary>¿Por qué importa?</summary><p>" +
    s.theory +
    '</p><button id="tutor">' +
    speaker +
    " Oír la explicación</button></details>" +
    (done === project.steps.length
      ? '<div class="success">Todas las pruebas registradas. Revisa las evidencias en el historial y exporta el cuaderno.</div>'
      : "") +
    (history.length
      ? "<details><summary>Pruebas guardadas · " +
        history.length +
        "</summary>" +
        history.slice().reverse().map(record).join("") +
        "</details>"
      : "") +
    form() +
    "</div>"
  );
}
function labPage() {
  const lab = lesson(project);
  const recent = (book.lab || []).slice().reverse();
  return (
    '<div class="column"><span class="meta">Laboratorio · Predicción</span><h1>' +
    lab.question +
    '</h1><p class="lead">' +
    lab.action +
    "</p>" +
    '<div class="card"><label for="variable">' +
    lab.variable +
    " (" +
    lab.unit +
    ')</label><input id="variable" inputmode="decimal" value="' +
    (recent[0]?.input ?? lab.start) +
    '">' +
    '<button class="primary" id="predict">Calcular y anotar</button>' +
    (recent.length
      ? '<output class="laboutput">' + esc(recent[0].note) + "</output>"
      : "") +
    "<small>Modelo ideal. Las predicciones quedan separadas de las pruebas físicas.</small></div></div>" +
    '<div class="column"><section class="technical">' +
    drawing(projects.indexOf(project)) +
    "</section>" +
    "<details" +
    (recent.length ? " open" : "") +
    "><summary>¿Qué está ocurriendo?</summary><p>" +
    lab.explanation +
    '</p><button id="tutor">' +
    speaker +
    " Escuchar</button></details>" +
    "<h3>Compruébalo en la mesa</h3><p>" +
    lab.test +
    "</p>" +
    (recent.length
      ? `<label>Resultado observado<textarea id="observation" maxlength="1000">${esc(book.draft.lab?.observation)}</textarea></label>
    <button id="compare">Vincular al último cálculo</button>`
      : "") +
    (recent.length
      ? "<details><summary>Predicciones · " +
        recent.length +
        "</summary>" +
        recent.map(record).join("") +
        "</details>"
      : "") +
    "</div>"
  );
}
function parts() {
  return (
    '<div class="column"><span class="meta">Despiece · ' +
    book.parts.length +
    " pasos</span><h1>Antes de retirar</h1>" +
    '<p class="lead">Fotografía cada pieza en su sitio. Anota dónde va y cómo estaba orientada. Usa un paso por pieza de una maqueta sin energía.</p>' +
    (book.fitted.length
      ? '<p class="notice">Ya has iniciado el montaje. Deshaz los pasos de montaje para cambiar el despiece.</p>'
      : form(true)) +
    "</div>" +
    inventory()
  );
}
function inventory() {
  return (
    '<div class="column"><h2>Inventario</h2><label for="find">Buscar en tus notas</label>' +
    '<input type="search" id="find" placeholder="Ej. arandela negra"><div id="list"></div></div>'
  );
}
function list() {
  if (!$("find")) return;
  const found = lookup(book, $("find").value).reverse();
  $("list").innerHTML = found.length
    ? found
        .map(
          (p) =>
            '<article><div class="row"><span class="meta">Paso ' +
            number(p.n) +
            (book.fitted.some((v) => v.id === p.id) ? " · Montado" : "") +
            "</span>" +
            (!book.fitted.length &&
            p.n === book.parts.length &&
            book.mode === "parts"
              ? '<button id="undoPart">Quitar último</button>'
              : "") +
            "</div>" +
            record(p) +
            (p.requires
              ? "<p>Necesita primero el paso " +
                (book.parts.findIndex((x) => x.id === p.requires) + 1) +
                "</p>"
              : "") +
            `<details><summary>Rectificar</summary><label>Corrección del paso ${p.n}<input id="fix-${p.n}" maxlength="1000"></label><button data-fix="${p.n}">Añadir corrección</button></details>` +
            "</article>",
        )
        .join("")
    : '<p class="notice">' +
      (book.parts.length
        ? "No hay notas coincidentes. No puedo confirmar esa pieza."
        : "Aún no has registrado piezas.") +
      "</p>";
}
function assemble() {
  const p = pending(book),
    n = book.parts.length;
  return (
    '<div class="column"><span class="meta">Montaje · ' +
    book.fitted.length +
    "/" +
    n +
    "</span>" +
    (!n
      ? '<h1>Empieza por desmontar</h1><p class="lead">En cada paso guardas la foto o la nota original.</p><button data-mode="parts">Registrar la primera pieza</button>'
      : p
        ? "<h1>Reponer el paso " +
          number(book.parts.indexOf(p) + 1) +
          '</h1><p class="lead">Consulta la referencia original y confirma el encaje antes de avanzar.</p>' +
          '<div class="card assembly">' +
          record(p) +
          (p.note
            ? '<button id="read">' + speaker + " Escuchar la nota</button>"
            : '<p class="notice">Sin descripción. Comprueba la foto manualmente.</p>') +
          (p.missing
            ? '<p class="notice">Falta esta pieza. Montaje en pausa.</p><button id="missing">Ya la encontré</button>'
            : '<button id="missing">Me falta la pieza</button><button class="primary" id="fit">He repuesto esta pieza</button>') +
          "</div>"
        : book.fitted.length !== n
          ? "<h1>Revisa las dependencias del inventario</h1>"
          : '<h1>Montaje registrado</h1><p class="success">Has confirmado ' +
            n +
            " pasos. Revisa el resultado físico antes de darlo por bueno.</p>") +
    (book.fitted.length
      ? '<button id="undoFit">Deshacer último montaje</button>'
      : "") +
    "</div>" +
    inventory()
  );
}
function show() {
  stop();
  const rendered = generation;
  document
    .querySelectorAll("nav button")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.mode === book.mode)),
    );
  $("page").innerHTML =
    book.mode === "build"
      ? guide()
      : book.mode === "parts"
        ? parts()
        : book.mode === "lab"
          ? labPage()
          : assemble();
  list();
  if ($("note")) $("note").oninput = (e) => update({ note: e.target.value });
  if ($("measure"))
    $("measure").oninput = (e) => update({ measure: e.target.value });
  if ($("file"))
    $("file").onchange = (e) => {
      if (rendered === generation && e.target.files[0])
        processFile(e.target.files[0]);
    };
  if ($("find")) $("find").oninput = list;
  for (const id of [
    "orientation",
    "hypothesis",
    "doubt",
    "length",
    "unit",
    "requires",
  ])
    if ($(id)) $(id).oninput = (e) => update({ [id]: e.target.value });
  if ($("after"))
    $("after").onchange = (e) => {
      const file = e.target.files[0];
      if (rendered === generation && file)
        processFile(file, undefined, "photoAfter");
    };
  if ($("observation"))
    $("observation").oninput = (e) => {
      book.draft.lab = { observation: e.target.value };
      persist(false);
    };
}
function speak(text, btn) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
    return error("Voz no disponible. Puedes leer el texto en esta pantalla.");
  const active = btn.dataset.play === "yes";
  document.querySelectorAll('[data-play="yes"]').forEach((b) => {
    b.innerHTML = b.dataset.original;
    b.dataset.play = "no";
  });
  const t = ++emitToken;
  speechSynthesis.cancel();
  if (active) return;
  const voice = speechSynthesis
    .getVoices()
    .find((v) => v.localService && v.lang.startsWith("es"));
  if (!voice)
    return error(
      "No encuentro una voz local en español. Instálala en el dispositivo para escuchar sin enviar tus notas.",
    );
  const u = new SpeechSynthesisUtterance(text);
  btn.dataset.original = btn.innerHTML;
  btn.dataset.play = "yes";
  btn.textContent = "Parar";
  u.voice = voice;
  u.lang = voice.lang;
  u.onend = u.onerror = (e) => {
    if (t !== emitToken) return;
    btn.innerHTML = btn.dataset.original;
    btn.dataset.play = "no";
    if (e.type === "error") error("No se pudo leer el texto.");
  };
  speechSynthesis.speak(u);
}
function modal(markup) {
  $("body").innerHTML = markup;
  $("modal").showModal();
  $("modal").scrollTop = 0;
}
async function processFile(file, origin, slot = "photo") {
  const current = generation;
  try {
    if (
      !["image/jpeg", "image/webp", "image/png"].includes(file.type) ||
      file.size > 10 * 1024 * 1024
    )
      throw Error("Elige un archivo JPEG, PNG o WebP de hasta 10 MB.");
    const img = new Image(),
      url = URL.createObjectURL(file);
    try {
      img.src = url;
      await img.decode();
    } finally {
      URL.revokeObjectURL(url);
    }
    if (img.naturalWidth * img.naturalHeight > 50000000)
      throw Error("La imagen supera los 50 megapíxeles.");
    const canvas = document.createElement("canvas"),
      ratio = Math.min(1, 1440 / Math.max(img.naturalHeight, img.naturalWidth));
    canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    if (current !== generation || document.hidden || $("modal").open)
      return error("El paso ha cambiado. Selecciona la imagen otra vez.");
    if (currentDraft()[slot])
      throw Error("Ya hay una foto. Quita la anterior para cambiarla.");
    update(
      {
        [slot]: canvas.toDataURL("image/jpeg", 0.84),
        [slot + "Source"]: origin || { source: "file", occurredAt: now() },
      },
      true,
    );
  } catch (e) {
    error(e.message);
  }
}
const seen = new Set();
async function capture() {
  const current = generation;
  const button = $("glasses");
  button.disabled = true;
  button.textContent = "Esperando foto…";
  try {
    const detail = await bridge.photo(
      project.id + "/" + book.mode + "/" + draftKey() + "/" + current,
    );
    if (
      generation !== current ||
      switching ||
      document.hidden ||
      $("modal").open ||
      seen.has(detail.id)
    )
      return;
    const origin = validateDetail(detail);
    const buf = Uint8Array.from(atob(detail.asset.split(",")[1]), (c) =>
      c.charCodeAt(0),
    );
    seen.add(detail.id);
    await processFile(new Blob([buf], { type: "image/jpeg" }), origin);
  } catch (e) {
    if (current === generation) error(e.message);
  } finally {
    button.disabled = false;
    button.textContent = "Desde las gafas";
  }
}
function exportBook() {
  const data = {
    schema: "workbench.v1",
    exportedAt: now(),
    project: project.id,
    source: source(project),
    referenceRevision: project.session?.revision,
    instructions: project.steps,
    book,
  };
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  link.download = project.id + "-" + now().slice(0, 10) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
function action(b) {
  if (!b || !book || switching) return;
  error();
  if (b.dataset.fix) {
    amend(
      book,
      book.parts[Number(b.dataset.fix) - 1].id,
      $("fix-" + b.dataset.fix).value,
      now(),
    );
    return persist();
  }
  if (b.dataset.mode) {
    book.mode = b.dataset.mode;
    persist();
    return;
  }
  if (b.dataset.step != null) {
    book.index = Number(b.dataset.step);
    persist();
    return;
  }
  if (b.classList.contains("photo")) {
    if ($("modal").open) {
      const pic = b.firstElementChild;
      pic.classList.toggle("full");
      b.classList.toggle("expanded");
      return;
    }
    modal(
      '<img class="full" src="' +
        esc(b.firstElementChild.src) +
        '" alt="Evidencia ampliada">',
    );
    return;
  }
  const draft = currentDraft();
  switch (b.id) {
    case "read":
      return speak(
        book.mode === "fit" ? pending(book).note : currentStep().action,
        b,
      );
    case "tutor":
      return speak(
        book.mode === "lab"
          ? lesson(project).explanation
          : currentStep().theory,
        b,
      );
    case "predict": {
      const answer = predict(lesson(project), $("variable").value);
      if (book.draft.lab?.observation?.trim())
        throw Error("Vincula la observación antes de calcular otra vez.");
      (book.lab ??= []).push({
        ...answer,
        at: now(),
        stepId: currentStep().id,
        assumption: lesson(project).action,
        experiment: lesson(project).test,
      });
      break;
    }
    case "camera":
      bridge.cancel();
      $("file").value = "";
      $("file").click();
      return;
    case "glasses":
      void capture();
      return;
    case "removeAfter":
      return update({ photoAfter: null, photoAfterSource: null }, true);
    case "missing": {
      const part = pending(book);
      part.missing = !part.missing;
      (part.availability ??= []).push({ missing: part.missing, at: now() });
      break;
    }
    case "compare":
      explain(book, $("observation").value, now());
      break;
    case "removePhoto":
      update({ photo: null, photoSource: null }, true);
      return;
    case "part":
      addPart(
        book,
        draft,
        now(),
        crypto.randomUUID?.() ??
          Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
      );
      break;
    case "ok":
    case "unknown":
      logStep(book, currentStep(), b.id, draft, now());
      break;
    case "fit":
      fit(book, pending(book).id, now());
      break;
    case "undoFit":
      book.fitted.pop();
      break;
    case "undoPart":
      if (window.confirm("¿Quitar la última pieza y su evidencia?"))
        removeLastPart(book);
      else return;
      break;
    case "history":
      return modal(
        "<h2>Historial de pruebas</h2>" +
          project.steps
            .map(
              (s, i) =>
                "<h3>" +
                number(i + 1) +
                " · " +
                s.title +
                "</h3>" +
                (book.steps[i]?.map(record).join("") || "<p>Pendiente.</p>"),
            )
            .join(""),
      );
    case "close":
      $("modal").close();
      return;
    case "reset":
      bridge.cancel();
      return modal(
        "<h2>¿Borrar " +
          project.name +
          '?</h2><p>Se eliminarán notas, fotos, borradores y progreso de este proyecto en el navegador. La copia exportada se conserva.</p><button id="confirmReset">Borrar definitivamente</button>',
      );
    case "confirmReset":
      $("modal").close();
      book = {
        ...emptyBook(),
        total: project.steps.length,
        version: book.version,
      };
      break;
    case "export":
      return exportBook();
    default:
      return;
  }
  persist();
  if (matchMedia("(max-width:760px)").matches) $("page").scrollIntoView();
}
async function boot() {
  if ("serviceWorker" in navigator)
    navigator.serviceWorker
      .register("./sw.js")
      .catch(() => error("No se pudo preparar la copia sin conexión."));
  window.speechSynthesis?.getVoices();
  $("project").innerHTML = projects
    .map((p) => '<option value="' + p.id + '">' + p.name + "</option>")
    .join("");
  await load(localStorage.getItem(key));
  $("project").onchange = async (e) => {
    const id = e.target.value;
    stop();
    flush();
    switching = true;
    $("page").inert = true;
    $("project").disabled = true;
    try {
      await chain;
      if (saved !== book.version)
        throw Error(
          "Hay cambios sin guardar. Exporta este cuaderno antes de cambiar.",
        );
      await load(id);
      error();
    } catch (err) {
      $("project").value = project.id;
      error(err.message);
    } finally {
      switching = false;
      $("page").inert = false;
      $("project").disabled = false;
    }
  };
  document.addEventListener("click", (e) => {
    try {
      action(e.target.closest("button"));
    } catch (err) {
      error(err.message);
    }
  });
}
boot().catch(() => {
  $("sync").textContent = "Sin almacenamiento";
  $("page").textContent =
    "No se pudo abrir el cuaderno. Permite almacenamiento local en este navegador.";
});
if (location.origin === "http://127.0.0.1:8873" && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("/offline.js")
    .catch(() => error("No se pudo preparar la copia sin conexión."));
