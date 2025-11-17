const CACHE_NAME = 'kids-drawing-board-v1';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/index.tsx',
  '/App.tsx',
  '/components/Toolbar.tsx',
  '/components/Icons.tsx',
  '/manifest.json',
  'https://cdn.tailwindcss.com',
  'https://aistudiocdn.com/react@^19.2.0',
  'https://aistudiocdn.com/react-dom@^19.2.0/client.js'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        // Use a separate request for CDN resources that might not support CORS for addAll
        const cdnRequests = URLS_TO_CACHE.filter(url => url.startsWith('http'))
            .map(url => new Request(url, { mode: 'no-cors' }));
        const localRequests = URLS_TO_CACHE.filter(url => !url.startsWith('http'));
        
        cache.addAll(localRequests);
        return Promise.all(cdnRequests.map(req => cache.add(req)));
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

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }

        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then(
          response => {
            if (!response || response.status !== 200 || response.type !== 'basic') {
              // Also check for opaque responses from no-cors requests
              if (response && response.status === 0 && response.type === 'opaque') {
                 // Don't cache opaque responses
              } else {
                 return response;
              }
            }

            const responseToCache = response.clone();
            
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
  );
});
