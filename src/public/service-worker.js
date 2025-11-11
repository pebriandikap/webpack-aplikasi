    /* eslint-disable no-restricted-globals */
    const CACHE_NAME = 'appproject-cache-v3';
    const API_BASE = 'https://story-api.dicoding.dev';
    const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/images/logo.png',
    '/favicon.png',
    '/images/notifikasi.png',
    ];

    // 🟢 Install event – cache app shell
    self.addEventListener('install', (event) => {
    console.log('📦 Service Worker: Installing...');
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
        cache.addAll(STATIC_ASSETS).catch((err) =>
            console.error('❌ Gagal cache file statis:', err)
        )
        )
    );
    self.skipWaiting();
    });

    // 🟢 Activate event – hapus cache lama
    self.addEventListener('activate', (event) => {
    console.log('🔁 Service Worker: Activated');
    event.waitUntil(
        caches.keys().then((keys) =>
        Promise.all(
            keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
        )
    );
    self.clients.claim();
    });

    // 🟢 Fetch event – cache dinamis untuk API
    self.addEventListener('fetch', (event) => {
    const { request } = event;

    // hanya handle GET
    if (request.method !== 'GET') return;

    // cache dinamis untuk data API
    if (request.url.startsWith(API_BASE)) {
        event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
            try {
            const networkResponse = await fetch(request);
            // simpan versi terbaru
            cache.put(request, networkResponse.clone());
            return networkResponse;
            } catch (error) {
            // gunakan versi lama jika offline
            const cachedResponse = await cache.match(request);
            return cachedResponse || Response.error();
            }
        })
        );
        return;
    }

    // cache statis & fallback ke offline shell
    event.respondWith(
        caches.match(request).then((cachedResponse) => {
        return (
            cachedResponse ||
            fetch(request).catch(() => caches.match('/index.html'))
        );
        })
    );
    });

    // 🟢 Push event – tampilkan notifikasi dinamis
    self.addEventListener('push', (event) => {
    const data = event.data ? event.data.json() : {};
    console.log('📨 Push diterima:', data);

    const title = data.title || 'Story Baru!';
    const options = {
        body: data.body || 'Ada story baru yang ditambahkan!',
        icon: '/images/notifikasi.png',
        badge: '/images/logo.png',
        data: {
        url: data.url || '/',
        },
        actions: [
        { action: 'open_url', title: 'Lihat Story' },
        ],
    };

    event.waitUntil(self.registration.showNotification(title, options));
    });

    // 🟢 Notifikasi diklik → buka halaman detail
    self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const urlToOpen = event.notification.data?.url || '/';
    if (event.action === 'open_url' || !event.action) {
        event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
            // Jika sudah ada tab dengan app terbuka → fokuskan
            for (const client of windowClients) {
            if (client.url.includes(self.origin) && 'focus' in client) {
                return client.focus();
            }
            }
            // Kalau belum ada → buka tab baru
            if (clients.openWindow) {
            return clients.openWindow(urlToOpen);
            }
        })
        );
    }
    });
