// Enhanced Service Worker for TU Dublin Treasure Hunt
// Handles advanced resource caching, offline functionality, and performance optimization

const CACHE_VERSION = '2.0.0';
const CACHE_NAMES = {
  static: `tudublin-hunt-static-v${CACHE_VERSION}`,
  dynamic: `tudublin-hunt-dynamic-v${CACHE_VERSION}`,
  images: `tudublin-hunt-images-v${CACHE_VERSION}`,
  api: `tudublin-hunt-api-v${CACHE_VERSION}`
};

// Static resources to cache immediately
const STATIC_CACHE_URLS = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/assets/images/others/favicon.ico',
  '/manifest.json',
  // Critical fonts
  'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap',
  'https://fonts.googleapis.com/icon?family=Material+Icons+Round'
];

// Dynamic resources patterns
const DYNAMIC_CACHE_PATTERNS = [
  /\/static\/js\//,
  /\/static\/css\//,
  /\/assets\/images\//
];

// API cache patterns
const API_CACHE_PATTERNS = [
  /\/api\/game\//,
  /\/api\/session\//
];

// Cache strategies
const CACHE_STRATEGIES = {
  CACHE_FIRST: 'cache-first',
  NETWORK_FIRST: 'network-first',
  STALE_WHILE_REVALIDATE: 'stale-while-revalidate',
  NETWORK_ONLY: 'network-only',
  CACHE_ONLY: 'cache-only'
};

// Cache configuration
const CACHE_CONFIG = {
  maxEntries: {
    static: 50,
    dynamic: 100,
    images: 200,
    api: 50
  },
  maxAgeSeconds: {
    static: 30 * 24 * 60 * 60, // 30 days
    dynamic: 7 * 24 * 60 * 60,  // 7 days
    images: 14 * 24 * 60 * 60,  // 14 days
    api: 5 * 60                 // 5 minutes
  }
};

// Install event - cache static resources
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing version', CACHE_VERSION);
  
  event.waitUntil(
    Promise.all([
      // Cache static resources
      caches.open(CACHE_NAMES.static).then((cache) => {
        console.log('Service Worker: Caching static files');
        return cache.addAll(STATIC_CACHE_URLS.map(url => new Request(url, { cache: 'reload' })));
      }),
      
      // Initialize other caches
      caches.open(CACHE_NAMES.dynamic),
      caches.open(CACHE_NAMES.images),
      caches.open(CACHE_NAMES.api)
    ]).then(() => {
      console.log('Service Worker: Installation complete');
      // Force activation of new service worker
      return self.skipWaiting();
    }).catch((error) => {
      console.error('Service Worker: Installation failed', error);
    })
  );
});

// Activate event - clean up old caches and claim clients
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating version', CACHE_VERSION);
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (!Object.values(CACHE_NAMES).includes(cacheName)) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      
      // Claim all clients
      self.clients.claim()
    ]).then(() => {
      console.log('Service Worker: Activation complete');
    })
  );
});

// Fetch event - handle requests with appropriate caching strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip chrome-extension and other non-http requests
  if (!request.url.startsWith('http')) {
    return;
  }
  
  // Skip requests with no-cache headers
  if (request.headers.get('cache-control') === 'no-cache') {
    return;
  }
  
  // Determine caching strategy based on request type
  let strategy = CACHE_STRATEGIES.NETWORK_FIRST;
  let cacheName = CACHE_NAMES.dynamic;
  
  // Static resources - cache first
  if (STATIC_CACHE_URLS.some(staticUrl => request.url.includes(staticUrl)) ||
      DYNAMIC_CACHE_PATTERNS.some(pattern => pattern.test(request.url))) {
    strategy = CACHE_STRATEGIES.CACHE_FIRST;
    cacheName = request.url.includes('/assets/images/') ? CACHE_NAMES.images : CACHE_NAMES.static;
  }
  
  // API requests - network first with short cache
  else if (API_CACHE_PATTERNS.some(pattern => pattern.test(request.url))) {
    strategy = CACHE_STRATEGIES.NETWORK_FIRST;
    cacheName = CACHE_NAMES.api;
  }
  
  // Images - stale while revalidate
  else if (request.destination === 'image' || request.url.includes('/assets/images/')) {
    strategy = CACHE_STRATEGIES.STALE_WHILE_REVALIDATE;
    cacheName = CACHE_NAMES.images;
  }
  
  event.respondWith(handleRequest(request, strategy, cacheName));
});

// Handle request with specified caching strategy
async function handleRequest(request, strategy, cacheName) {
  const cache = await caches.open(cacheName);
  
  try {
    switch (strategy) {
      case CACHE_STRATEGIES.CACHE_FIRST:
        return await cacheFirst(request, cache);
        
      case CACHE_STRATEGIES.NETWORK_FIRST:
        return await networkFirst(request, cache);
        
      case CACHE_STRATEGIES.STALE_WHILE_REVALIDATE:
        return await staleWhileRevalidate(request, cache);
        
      case CACHE_STRATEGIES.NETWORK_ONLY:
        return await fetch(request);
        
      case CACHE_STRATEGIES.CACHE_ONLY:
        return await cache.match(request) || new Response('Not found in cache', { status: 404 });
        
      default:
        return await networkFirst(request, cache);
    }
  } catch (error) {
    console.error('Service Worker: Request handling failed', error);
    return await handleOfflineResponse(request, cache);
  }
}

// Cache first strategy
async function cacheFirst(request, cache) {
  const cachedResponse = await cache.match(request);
  
  if (cachedResponse) {
    // Check if cache is expired
    const cacheDate = cachedResponse.headers.get('sw-cache-date');
    if (cacheDate && isExpired(cacheDate, CACHE_CONFIG.maxAgeSeconds.static)) {
      // Cache expired, try to update in background
      updateCacheInBackground(request, cache);
    }
    return cachedResponse;
  }
  
  // Not in cache, fetch and cache
  const networkResponse = await fetch(request);
  if (networkResponse.ok) {
    await putInCache(cache, request, networkResponse.clone());
  }
  return networkResponse;
}

// Network first strategy
async function networkFirst(request, cache) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      await putInCache(cache, request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // Network failed, try cache
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    throw error;
  }
}

// Stale while revalidate strategy
async function staleWhileRevalidate(request, cache) {
  const cachedResponse = await cache.match(request);
  
  // Always try to fetch fresh version in background
  const fetchPromise = fetch(request).then(async (networkResponse) => {
    if (networkResponse.ok) {
      await putInCache(cache, request, networkResponse.clone());
    }
    return networkResponse;
  }).catch(error => {
    console.warn('Service Worker: Background fetch failed', error);
  });
  
  // Return cached version immediately if available
  if (cachedResponse) {
    return cachedResponse;
  }
  
  // No cached version, wait for network
  return await fetchPromise;
}

// Put response in cache with metadata
async function putInCache(cache, request, response) {
  // Clone response and add cache metadata
  const responseToCache = response.clone();
  const headers = new Headers(responseToCache.headers);
  headers.set('sw-cache-date', new Date().toISOString());
  
  const modifiedResponse = new Response(responseToCache.body, {
    status: responseToCache.status,
    statusText: responseToCache.statusText,
    headers: headers
  });
  
  await cache.put(request, modifiedResponse);
  
  // Implement cache size limits
  await limitCacheSize(cache);
}

// Update cache in background
async function updateCacheInBackground(request, cache) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      await putInCache(cache, request, networkResponse);
    }
  } catch (error) {
    console.warn('Service Worker: Background cache update failed', error);
  }
}

// Check if cache entry is expired
function isExpired(cacheDate, maxAgeSeconds) {
  const now = new Date();
  const cached = new Date(cacheDate);
  const ageSeconds = (now - cached) / 1000;
  return ageSeconds > maxAgeSeconds;
}

// Limit cache size to prevent storage bloat
async function limitCacheSize(cache) {
  const keys = await cache.keys();
  const cacheName = (await caches.keys()).find(name => 
    caches.open(name).then(c => c === cache)
  );
  
  let maxEntries = CACHE_CONFIG.maxEntries.dynamic;
  if (cacheName && cacheName.includes('static')) maxEntries = CACHE_CONFIG.maxEntries.static;
  if (cacheName && cacheName.includes('images')) maxEntries = CACHE_CONFIG.maxEntries.images;
  if (cacheName && cacheName.includes('api')) maxEntries = CACHE_CONFIG.maxEntries.api;
  
  if (keys.length > maxEntries) {
    // Remove oldest entries
    const entriesToDelete = keys.slice(0, keys.length - maxEntries);
    await Promise.all(entriesToDelete.map(key => cache.delete(key)));
  }
}

// Handle offline responses
async function handleOfflineResponse(request, cache) {
  // Try to find cached response
  const cachedResponse = await cache.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  // Return appropriate offline response based on request type
  if (request.url.includes('favicon.ico')) {
    return new Response('', { status: 200 });
  }
  
  if (request.destination === 'image' || request.url.includes('/assets/images/')) {
    // Return placeholder image for failed image requests
    return new Response(
      '<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#f0f0f0"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#999">Image unavailable</text></svg>',
      { 
        status: 200, 
        headers: { 'Content-Type': 'image/svg+xml' }
      }
    );
  }
  
  if (request.url.includes('/api/')) {
    // Return offline API response
    return new Response(
      JSON.stringify({ 
        error: 'Offline', 
        message: 'API unavailable in offline mode',
        offline: true 
      }),
      { 
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
  
  // Generic offline response
  return new Response(
    'This content is not available offline. Please check your internet connection.',
    { 
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'text/plain' }
    }
  );
}

// Message handling for cache management
self.addEventListener('message', (event) => {
  const { type, payload } = event.data;
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
      
    case 'CLEAR_CACHE':
      clearCache(payload?.cacheName);
      break;
      
    case 'PRELOAD_RESOURCES':
      preloadResources(payload?.resources || []);
      break;
      
    case 'GET_CACHE_STATUS':
      getCacheStatus().then(status => {
        event.ports[0]?.postMessage(status);
      });
      break;
  }
});

// Clear specific cache or all caches
async function clearCache(cacheName) {
  if (cacheName) {
    await caches.delete(cacheName);
  } else {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));
  }
}

// Preload resources
async function preloadResources(resources) {
  const cache = await caches.open(CACHE_NAMES.dynamic);
  
  await Promise.all(
    resources.map(async (resource) => {
      try {
        const response = await fetch(resource);
        if (response.ok) {
          await putInCache(cache, new Request(resource), response);
        }
      } catch (error) {
        console.warn('Service Worker: Failed to preload resource', resource, error);
      }
    })
  );
}

// Get cache status
async function getCacheStatus() {
  const cacheNames = await caches.keys();
  const status = {};
  
  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    status[cacheName] = {
      entries: keys.length,
      urls: keys.map(key => key.url)
    };
  }
  
  return {
    version: CACHE_VERSION,
    caches: status,
    timestamp: new Date().toISOString()
  };
}

console.log('Service Worker: Enhanced service worker loaded, version', CACHE_VERSION);