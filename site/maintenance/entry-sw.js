// Remplace le service worker du site, qui garde les simulateurs en cache chez les usagers.
self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
	event.waitUntil(clearCachesAndUnregister())
})

async function clearCachesAndUnregister() {
	const cacheNames = await caches.keys()
	await Promise.all(cacheNames.map((name) => caches.delete(name)))
	await self.registration.unregister()

	const tabs = await self.clients.matchAll({ type: 'window' })
	await Promise.all(tabs.map((tab) => tab.navigate(tab.url)))
}
