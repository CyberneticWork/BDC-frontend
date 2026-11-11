self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "notify" && data.title) {
    self.registration.showNotification(data.title, {
      body: data.body || "",
      icon: "/vite.svg",
      badge: "/vite.svg",
      data: { url: data.url || "/dashboard" },
    });
  }
});
self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : "" };
  }
  const title =
    payload.notification?.title ||
    payload.title ||
    payload.data?.title ||
    "HR approval";
  const body =
    payload.notification?.body ||
    payload.body ||
    payload.data?.body ||
    "";
  const url =
    payload.fcmOptions?.link ||
    payload.data?.link ||
    (String(payload.data?.type || "").includes("covering") ? "/employee-portal" : "/dashboard");
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/vite.svg",
      badge: "/vite.svg",
      data: { url, ...(payload.data || {}) },
    })
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification?.data?.url || "/dashboard";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          client.focus();
          if (url && "navigate" in client) {
            try {
              client.navigate(url);
            } catch {
              /* ignore */
            }
          }
          return;
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
      return undefined;
    })
  );
});
