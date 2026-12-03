"use strict";

function createSagerStorage() {
  let ready;
  function open() {
    if (ready) return ready;
    ready = new Promise((resolve, reject) => {
      const request = indexedDB.open("sagernote-mobile-web", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("boards");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("本地画板存储暂不可用。"));
    }).catch(error => { ready = null; throw error; });
    return ready;
  }
  return {
    async load() {
      const connection = await open();
      return new Promise((resolve, reject) => {
        const result = connection.transaction("boards").objectStore("boards").get("current");
        result.onsuccess = () => resolve(result.result);
        result.onerror = () => reject(result.error);
      });
    },
    async save(model) {
      const connection = await open();
      return new Promise((resolve, reject) => {
        const tx = connection.transaction("boards", "readwrite");
        tx.objectStore("boards").put(model, "current");
        tx.oncomplete = () => resolve();
        tx.onabort = tx.onerror = () => reject(tx.error);
      });
    }
  };
}
