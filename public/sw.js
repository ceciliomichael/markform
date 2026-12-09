/* The asset list is generated after each production build. */
importScripts("/pwa-assets.js");

const { version, assets } = self.MARKFORM_BUILD;
const prefix = "markform-shell-";
const cacheName = prefix + version;
const origin = self.location.origin;
const assetPaths = new Set(assets);

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(cacheName);
        await cache.addAll(
          assets.map(
            (path) =>
              new Request(path, { cache: "reload", credentials: "omit" }),
          ),
        );
      } catch (error) {
        await caches.delete(cacheName);
        throw error;
      }
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Updates activate only after the previous worker's clients have closed.
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(prefix) && name !== cacheName)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== origin) return;

  // Keep the editor HTML and hashed assets from the same build together.
  // RSC, docs and external media stay on the network.
  if (request.mode === "navigate" && url.pathname === "/") {
    event.respondWith(
      caches
        .open(cacheName)
        .then(async (cache) => (await cache.match("/")) ?? fetch(request)),
    );
    return;
  }
  if (!url.search && assetPaths.has(url.pathname) && url.pathname !== "/") {
    event.respondWith(
      caches
        .open(cacheName)
        .then(
          async (cache) => (await cache.match(url.pathname)) ?? fetch(request),
        ),
    );
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Markform offline</title><body style="font-family:system-ui;padding:24px"><h1>You are offline</h1><p>Documentation requires a connection.</p><p><a href="/">Return to Markform editor</a></p></body></html>',
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            },
          ),
      ),
    );
  }
});
