const namespace = "workbench-" + self.registration.scope;
const version = namespace + "-v4";
const files = [
  "./",
  "./index.html",
  "./style.css",
  "./icon.svg",
  "./app.webmanifest",
  "./app.mjs",
  "./bridge.js",
  "./lab.mjs",
  "./diagrams.mjs",
  "./projects.mjs",
  "./sessions.mjs",
  "./model.mjs",
  "./store.mjs",
];
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(version).then((c) => c.addAll(files))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(namespace + "-v") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(version)
        .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
    );
});
