// מקבל התראות גם כשהדף סגור. לא שומר עותקים של הדף, כדי שתמיד תיטען הגרסה האחרונה
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var x = {};
  try { x = e.data.json(); } catch (err) {}
  e.waitUntil(self.registration.showNotification(x.t || 'עדכון חדש', {
    body: x.t ? x.b || '' : '', icon: 'icon.png', tag: x.g || 'hakpatza', renotify: true, dir: 'rtl', lang: 'he',
    vibrate: [400, 150, 400, 150, 400], requireInteraction: /^e/.test(x.g || ''), data: { e: /^[0-9a-f]{8}$/.test(x.e || '') ? x.e : '', r: x.r === 'adm' ? 'adm' : 'vol', p: /^[a-z]/.test(x.g || '') ? x.g.charAt(0) : '' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var d = e.notification.data || {}, url = './' + (d.e ? '?e=' + d.e + '&r=' + d.r + '&p=' + d.p : '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (all) {
    // האפליקציה כבר פתוחה: חוזרים אליה, והיא עוברת לאירוע. אחרת פותחים אותה
    if (!all.length) return self.clients.openWindow(url);
    all[0].postMessage({ open: d.e || '', role: d.r, part: d.p });
    return all[0].focus().catch(function () { return self.clients.openWindow(url); });
  }));
});
