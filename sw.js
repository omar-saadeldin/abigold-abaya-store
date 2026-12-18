// BESTLINE customer build 2026-12-07. Network-only worker replaces any older
// offline cache worker so HTML, styles, and product photos stay current.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
