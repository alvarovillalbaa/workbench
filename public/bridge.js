// MIT © 2027 Alvaro Villalba and Wearables Kit contributors.
// Ship this classic script before the app. It never keeps a draft or opens a device.
(function (w) {
  "use strict";
  const version = 1;
  const host = () => w.webkit?.messageHandlers?.wearables;
  const failure = (code, message) => Object.assign(new Error(message), { code });
  const channels = ["wearables:capture", "wearables:error", "wearables:embedding"];
  const clients = new Map();

  function create(app) {
    if (!["travel", "memory", "workbench"].includes(app)) throw new TypeError("Unknown app");
    if (clients.has(app)) return clients.get(app);
    const origin = w.location.protocol === "file:" ? "file://" : w.location.origin;
    const pending = new Map();
    let photoId;

    function finish(id, value, error) {
      const job = pending.get(id);
      if (!job) return;
      clearTimeout(job.timer);
      pending.delete(id);
      if (photoId === id) photoId = undefined;
      if (error) job.reject(error);
      else job.resolve(value);
    }

    function cancel(id, code) {
      const job = pending.get(id);
      if (!job) return;
      finish(id, null, failure(code, code === "expired" ? "Solicitud caducada." : "Solicitud cancelada."));
      if (job.msg.action === "photo") {
        try { host()?.postMessage({ ...job.msg, action: "cancel" }); } catch { /* Already invalidated */ }
      }
    }

    function receive({ type, detail: d }) {
      const job = pending.get(d?.request);
      if (!job) return;
      const msg = job.msg;
      if (d.version !== version || d.app !== app || d.origin !== origin ||
          d.context !== msg.context || d.issuedAt !== msg.issuedAt || d.expiresAt !== msg.expiresAt) return;
      if (Date.now() >= msg.expiresAt || Date.now() < msg.issuedAt) return cancel(msg.request, "expired");
      if (type === "wearables:error") {
        return finish(msg.request, null, failure(d.code || "failed", d.message || "Error de captura."));
      }
      if (msg.action === "photo" && type === "wearables:capture") {
        const at = Date.parse(d.occurredAt);
        if (d.kind !== "photo" || typeof d.id !== "string" || !d.id ||
            typeof d.source !== "string" || !d.source || !Number.isFinite(at) ||
            at < msg.issuedAt - 1000 || at > Date.now() + 1000 ||
            typeof d.asset !== "string" || d.asset.length > 13981039 ||
            !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(d.asset)) {
          return finish(msg.request, null, failure("failed", "Foto no válida."));
        }
        finish(msg.request, d);
      }
      if (msg.action === "embed" && type === "wearables:embedding") {
        if (d.unavailable === true) return finish(msg.request, { unavailable: true });
        if (typeof d.provider !== "string" || !d.provider || typeof d.model !== "string" ||
            !d.model || !Array.isArray(d.vector) || !d.vector.length || d.vector.length > 8192 ||
            d.dimensions !== d.vector.length || !d.vector.every(Number.isFinite)) {
          return finish(msg.request, null, failure("failed", "Vector no válido."));
        }
        finish(msg.request, d);
      }
    }

    function request(action, context, text) {
      return new Promise((resolve, reject) => {
        if (!host()) throw failure("unavailable", "Puente no disponible.");
        const photo = action === "photo";
        if (photo && photoId) throw failure("busy", "Hay una captura pendiente.");
        if (typeof context !== "string" || !context || context.length > 256) throw new TypeError("Invalid context");
        const issuedAt = Date.now(), request = w.crypto.randomUUID(), ttl = photo ? 75000 : 10000;
        const msg = { version, app, origin, action, context, request, issuedAt, expiresAt: issuedAt + ttl };
        if (!photo) msg.text = text.slice(0, 3200);
        const timer = setTimeout(() => cancel(request, "expired"), ttl);
        pending.set(request, { msg, resolve, reject, timer });
        if (photo) photoId = request;
        try { host().postMessage({ ...msg }); }
        catch { finish(request, null, failure("unavailable", "Puente no disponible.")); }
      });
    }

    for (const event of channels) w.addEventListener(event, receive);
    w.addEventListener("pagehide", () => {
      for (const id of pending.keys()) cancel(id, "cancelled");
    });
    w.document.addEventListener("visibilitychange", () => {
      if (w.document.hidden) cancel(photoId, "cancelled");
    });
    const client = Object.freeze({
      get available() { return typeof host()?.postMessage === "function"; },
      get capabilities() { return { version, photo: this.available, embed: app === "memory" && this.available }; },
      photo: context => request("photo", context),
      cancel: () => cancel(photoId, "cancelled"),
      embed: text => app === "memory" ? request("embed", "index", text) : Promise.resolve({ unavailable: true }),
    });
    clients.set(app, client);
    return client;
  }
  w.WearablesBridge = Object.freeze({ version, create });
})(window);
