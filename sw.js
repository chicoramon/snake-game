self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(cacheName => caches.delete(cacheName)));

    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(windows.map(client => {
      const oldUrl = new URL(client.url);
      const oldBase = '/snake-game';
      const targetPath = oldUrl.pathname.startsWith(`${oldBase}/`)
        ? oldUrl.pathname.slice(oldBase.length)
        : '/';
      const destination = new URL(targetPath || '/', 'https://snakebit.io');
      destination.search = oldUrl.search;
      destination.hash = oldUrl.hash;
      return client.navigate(destination.href);
    }));

    await self.registration.unregister();
  })());
});
