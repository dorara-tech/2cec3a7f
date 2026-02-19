const CACHE_NAME = 'tetris-game-v5';
const urlsToCache = [
  '/',
  '/index.html',
  '/pages/game.html',
  '/pages/settings.html',
  '/pages/help.html',
  '/pages/highscores.html',
  '/assets/css/global.css',
  '/assets/css/menu.css',
  '/assets/css/game.css',
  '/assets/css/settings.css',
  '/assets/css/help.css',
  '/assets/css/highscores.css',
  '/assets/js/menu.js',
  '/assets/js/game.js',
  '/assets/js/settings.js',
  '/assets/js/help.js',
  '/assets/js/highscores.js',
  '/assets/publik/manifest.json',
  '/assets/publik/icons/icon-192x192.svg',
  '/assets/publik/icons/icon-512x512.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
    );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});