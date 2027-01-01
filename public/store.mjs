import { emptyBook } from "./model.mjs";
function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("workbench-local", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("books");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function read(key) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = db.transaction("books").objectStore("books").get(key);
    req.onsuccess = () => resolve(req.result || emptyBook());
    req.onerror = () => reject(req.error);
    db.close();
  });
}
// Evitar que una segunda pestaña sobrescriba silenciosamente la primera.
export async function write(key, book) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("books", "readwrite");
    const store = tx.objectStore("books");
    const req = store.get(key);
    tx.oncomplete = () => resolve();
    tx.onabort = () =>
      reject(
        tx.error ||
          Error(
            "Este proyecto cambió en otra ventana. Exporta la copia actual y recarga.",
          ),
      );
    req.onsuccess = () => {
      if ((req.result?.version || 0) !== book.version - 1) return tx.abort();
      store.put(book, key);
    };
    db.close();
  });
}
