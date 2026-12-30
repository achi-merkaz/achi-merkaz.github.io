// מקבל התראות גם כשהדף סגור. לא שומר עותקים של הדף, כדי שתמיד תיטען הגרסה האחרונה
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var x = {};
  try { x = e.data.json() || {}; } catch (err) {}
  // הקפצה חוזרת על אותו אירוע: סוגרים את הקודמת, כדי שהחדשה תצלצל שוב ולא תצטבר
  var same = /^e/.test(x.g || '') && x.e, old = same ? self.registration.getNotifications().then(function (l) { l.forEach(function (n) { if (n.data && n.data.e === x.e && n.data.p === 'e') n.close(); }); }, function () {}) : Promise.resolve();
  var show = old.then(function () { return self.registration.showNotification(x.t || 'עדכון חדש', {
    body: x.t ? x.b || '' : '', icon: 'icon.png', tag: x.g || 'hakpatza', renotify: true, dir: 'rtl', lang: 'he',
    vibrate: [400, 150, 400, 150, 400], requireInteraction: /^e/.test(x.g || ''), data: { e: /^[0-9a-f]{8}$/.test(x.e || '') ? x.e : '', r: x.r === 'adm' ? 'adm' : 'vol', p: /^[a-z]/.test(x.g || '') ? x.g.charAt(0) : '' }
  }); });
  // התראת בדיקה: מאשרים לשרת שהיא הגיעה, בהשהיה קצרה כדי שלא כולם יפנו יחד
  if (/^[0-9a-f]{20}$/.test(x.k || '')) show = Promise.all([show, new Promise(function (ok) { setTimeout(ok, Math.random() * 8000); }).then(function () { return got(x.k); }).catch(function () {})]);
  e.waitUntil(show);
});
function got(k) {
  return fetch('link.txt', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
    var m = /https:\/\/script\.google\.com\/(?:a\/macros\/[^\/\s]+|macros)\/s\/[A-Za-z0-9_-]+\/exec/.exec(t);
    if (m) return fetch(m[0], { method: 'POST', body: JSON.stringify(['gotAlert', [k]]), credentials: 'omit', referrerPolicy: 'no-referrer' });
  });
}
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
