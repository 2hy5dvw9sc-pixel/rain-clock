// Shows alerts that arrive while the app is closed. It stores no pages.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => { let m = {}; try { m = e.data.json() } catch {} e.waitUntil(self.registration.showNotification(m.title || 'Rain clock', { body: m.body || '', tag: m.tag || 'weather', icon: 'app-icon-192.png' })) });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : self.clients.openWindow('./'))) });
