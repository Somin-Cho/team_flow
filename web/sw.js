/* Team Flow 서비스 워커 · 오프라인에서도 열리고, 시연 알림을 띄웁니다. */
const CACHE = "teamflow-service-v1";
const FILES = ["./messages.js?v=20261124a", "./roster.js?v=20261124b", "./classroom.css?v=20261124b", "./deadlines.js?v=20261118d", "./interview-updates.js?v=1125merge", "./interview-updates.css?v=20261123c", "./", "./index.html", "./manifest.webmanifest", "./icons/favicon-32.png", "./icons/apple-touch-icon.png", "./style.css?v=20261105e", "./catme.css?v=1125merge", "./attachments.css?v=20261105e", "./report.css?v=20261105e", "./chat.css?v=20261105e", "./growth.css?v=20261105e", "./motion.css?v=20261105e", "./final.css?v=20261105e", "./dashboard-layout.css?v=20261105e", "./essential.css?v=20261105e", "./auth-ui.css?v=20261105e", "./feedback.css?v=20261122c", "./polish.css?v=20261118i", "./compat.js?v=20261105e", "./growth-core.js?v=1125merge", "./flo.js?v=20261105e", "./reward-art.js?v=20261105e", "./growth-ui.js?v=1125merge", "./motion.js?v=20261105e", "./presentation.js?v=20261105e", "./final-details.js?v=20261105e", "./reading.js?v=20261105e", "./calendar-link.js?v=20261105e", "./auth-ui.js?v=20261105e", "./app.js?v=1125merge", "./catme.js?v=1125merge", "./schedule.js?v=20261105e", "./attachments.js?v=1125merge", "./report.js?v=20261118h", "./chat.js?v=20261105e", "./feedback.js?v=1125merge", "./polish.js?v=1125merge", "./icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("teamflow-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request,
    url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  // 서버 기능(/api)과 설정(config.js)은 항상 서버에서 새로 받아요.
  if (url.pathname.startsWith("/api/") || url.pathname.endsWith("/config.js")) return;
  // 화면 파일: 먼저 서버에서 받고, 연결이 안 될 때만 저장해 둔 사본을 씁니다 (업데이트가 바로 반영되도록).
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined))),
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ("focus" in c) {
          c.navigate(url);
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
