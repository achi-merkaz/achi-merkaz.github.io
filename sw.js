// מקבל התראות גם כשהדף סגור. לא שומר עותקים של הדף, כדי שתמיד תיטען הגרסה האחרונה
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var x = {};
  try { x = e.data.json(); } catch (err) {}
  e.waitUntil(self.registration.showNotification(x.t || 'עדכון חדש', {
    body: x.b || 'לחץ לפתיחה', icon: 'icon.png', tag: x.g || 'hakpatza', renotify: true, dir: 'rtl', lang: 'he',
    vibrate: [400, 150, 400, 150, 400], requireInteraction: /^e/.test(x.g || ''), data: { e: /^[0-9a-f]{8}$/.test(x.e || '') ? x.e : '' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var id = e.notification.data && e.notification.data.e;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (all) {
    // דף פתוח: חוזרים אליו, והוא מתעדכן לבד
    if (all.length) { all[0].postMessage({ open: id }); return all[0].focus(); }
    return self.clients.openWindow('./' + (id ? '?e=' + id : ''));
  }));
});
