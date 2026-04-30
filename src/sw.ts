const APP_CACHE_NAME = 'app-v2';
const NOTES_CACHE_NAME = 'offline-notes-cache';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/App.tsx',
  '/src/index.css',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];

self.addEventListener('install', (event: any) => {
  event.waitUntil(
    caches.open(APP_CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching critical assets');
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.error('[SW] Pre-cache failed for some assets, continuing...', err);
      });
    })
  );
  (self as any).skipWaiting();
});

self.addEventListener('activate', (event: any) => {
  console.log('[SW] Activated and taking control');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((cacheName) => {
          return cacheName !== APP_CACHE_NAME && cacheName !== NOTES_CACHE_NAME;
        }).map((cacheName) => {
          console.log('[SW] Deleting old cache:', cacheName);
          return caches.delete(cacheName);
        })
      ).then(() => (self as any).clients.claim());
    })
  );
});

self.addEventListener('fetch', (event: any) => {
  const url = new URL(event.request.url);
  
  // 1. High priority: Offline Notes Cache for PDFs and Proxy requests
  if (url.pathname.includes('/api/proxy-pdf') || url.pathname.endsWith('.pdf')) {
    event.respondWith(
      caches.match(event.request).then((response) => {
        if (response) return response;
        
        // If it's a proxy request, check matching by the 'url' parameter in cache
        if (url.searchParams.has('url')) {
           const targetUrl = url.searchParams.get('url')!;
           return caches.open(NOTES_CACHE_NAME).then(cache => {
             return cache.match(targetUrl, { ignoreSearch: true }).then(cachedResponse => {
               return cachedResponse || fetch(event.request);
             });
           });
        }
        
        return fetch(event.request);
      })
    );
    return;
  }

  // 2. Worker and CMaps Cache (CDN assets)
  if (url.origin.includes('unpkg.com')) {
    event.respondWith(
      caches.open('pdf-engine-assets').then(cache => {
        return cache.match(event.request).then(response => {
          if (response) return response;
          return fetch(event.request).then(networkResponse => {
            if (networkResponse.ok) {
              cache.put(event.request, networkResponse.clone());
            }
            return networkResponse;
          });
        });
      })
    );
    return;
  }

  // 3. General App Cache
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      
      return fetch(event.request).then(networkResponse => {
        // Cache same-origin successful responses
        if (networkResponse.ok && url.origin === location.origin) {
           const responseToCache = networkResponse.clone();
           caches.open(APP_CACHE_NAME).then(cache => {
             cache.put(event.request, responseToCache);
           });
        }
        return networkResponse;
      }).catch(() => {
        // Navigation fallback
        if (event.request.destination === 'document') {
           return caches.match('/index.html');
        }
        return new Response('Offline resource unavailable', { status: 503 });
      });
    })
  );
});
