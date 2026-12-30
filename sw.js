'use strict';

// Ta'aruf Bahagia — service worker PWA.
// Strategi: index network-first (update frontend selalu masuk saat online),
// aset shell lain stale-while-revalidate. Panggilan API Apps Script (POST,
// lintas origin) tidak pernah dicegat/di-cache.
var CACHE_NAME = 'taaruf-bahagia-v1';
var APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(APP_SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          return key === CACHE_NAME ? null : caches.delete(key);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function isIndexRequest(url, request) {
  return request.mode === 'navigate' ||
    url.pathname === '/' ||
    /\/index\.html$/.test(url.pathname) ||
    url.pathname.slice(-1) === '/';
}

self.addEventListener('fetch', function (event) {
  var request = event.request;

  // Hanya GET satu origin yang ditangani. POST API Apps Script dan semua
  // permintaan lintas origin (CDN, Google Charts, Drive) lewat apa adanya.
  if (request.method !== 'GET') return;
  var url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (isIndexRequest(url, request)) {
    // Network-first: versi terbaru selalu diambil bila online; cache hanya
    // dipakai saat offline.
    event.respondWith(
      fetch(request)
        .then(function (response) {
          if (response && response.ok) {
            var copy = response.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put('./index.html', copy);
            });
          }
          return response;
        })
        .catch(function () {
          return caches.match('./index.html', { ignoreSearch: true })
            .then(function (cached) {
              return cached || caches.match('./', { ignoreSearch: true });
            });
        })
    );
    return;
  }

  // Manifest & ikon: tampilkan cache dulu, perbarui di belakang layar.
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(request)
        .then(function (response) {
          if (response && response.ok) {
            var copy = response.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(request, copy);
            });
          }
          return response;
        })
        .catch(function () { return cached; });
      return cached || network;
    })
  );
});
