/**
 * Service Worker — Escrow Platform Web Push Handler
 * Listens for push events when browser/tab is closed and renders system desktop/mobile push notifications.
 */

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload = {
    title: "Lumbrr Notification",
    body: "You have a new update.",
    icon: "/logo4.png",
    badge: "/logo4.png",
    data: { url: "/dashboard" },
  };

  try {
    payload = event.data.json();
  } catch {
    payload.body = event.data.text();
  }

  const options = {
    body: payload.body || payload.message || "New notification received",
    icon: payload.icon || "/logo4.png",
    badge: payload.badge || "/logo4.png",
    vibrate: [100, 50, 100],
    data: payload.data || { url: "/dashboard" },
    actions: [
      { action: "open", title: "View Dashboard" },
      { action: "dismiss", title: "Dismiss" },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(payload.title || "Lumbrr", options)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action === "dismiss") return;

  const targetUrl = (event.notification.data && event.notification.data.url) || "/dashboard";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
