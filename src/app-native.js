/* Skilleaze HQ · native app bridge (iOS / Android app, Capacitor). Does nothing in a normal browser.
   - Downloads: PDF / Excel / CSV files made in the page (blob: or data: links) are saved and opened in the
     phone's share sheet, because the app's web view cannot download them itself.
   - Face ID / fingerprint lock: after the first sign-in the app offers it; when on, the app asks for it on
     open and when it comes back after 2 minutes in the background.
   - Push notifications: registers the phone with the CRM once Firebase is set up (window.SKZ_NATIVE_PUSH).
   - Camera / gallery: <input type="file"> already opens the camera or photos in the app (permissions are in the app). */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins || {}, plat = C.getPlatform();
  document.documentElement.classList.add('skz-app', 'skz-app-' + plat);
  window.SKZ_APP = { platform: plat };

  /* ---------- downloads ---------- */
  function b64OfBlob(blob) {
    return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = no; r.readAsDataURL(blob); });
  }
  function safeName(n) { return String(n || 'skilleaze-file').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 120) || 'skilleaze-file'; }
  async function saveAndShare(href, name) {
    try {
      var blob = await (await fetch(href)).blob(), data = await b64OfBlob(blob), path = 'downloads/' + Date.now() + '-' + safeName(name);
      var w = await P.Filesystem.writeFile({ path: path, data: data, directory: 'CACHE', recursive: true });
      await P.Share.share({ title: name, files: [w.uri], dialogTitle: 'Save or send ' + name });
    } catch (e) {
      if (String(e && (e.message || e)).match(/cancel/i)) return;
      alert('Could not open the file: ' + (e && e.message ? e.message : e));
    }
  }
  function isLocal(href) { return /^(blob:|data:)/i.test(href || ''); }
  var origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.hasAttribute('download') && isLocal(this.href)) { saveAndShare(this.href, this.getAttribute('download') || 'file'); return; }
    return origClick.apply(this, arguments);
  };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[download]');
    if (a && isLocal(a.href)) { e.preventDefault(); e.stopPropagation(); saveAndShare(a.href, a.getAttribute('download') || 'file'); }
  }, true);
  var origOpen = window.open;
  window.open = function (url) { if (isLocal(url)) { saveAndShare(url, 'file'); return null; } return origOpen.apply(window, arguments); };

  /* ---------- Face ID / fingerprint lock ---------- */
  var BIO = P.BiometricAuthNative, KEY = 'skz.app.bio', ASKED = 'skz.app.bioAsked', lockEl = null, bgAt = 0, busy = false;
  function signedIn() { try { return Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k) && localStorage.getItem(k); }); } catch (e) { return false; } }
  function on() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function lockUI(show) {
    if (show && !lockEl) {
      lockEl = document.createElement('div');
      lockEl.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:inherit;padding:24px;text-align:center;');
      lockEl.innerHTML = '<img src="/icon-512.png" alt="" style="width:96px;height:96px;border-radius:22px"><div style="font-size:20px;font-weight:800;color:#042d7c">Skilleaze HQ is locked</div><button type="button" style="border:0;background:#042d7c;color:#fff;font-weight:700;font-size:16px;border-radius:999px;padding:13px 28px">Unlock</button>';
      lockEl.querySelector('button').onclick = unlock;
      document.body.appendChild(lockEl);
    } else if (!show && lockEl) { lockEl.remove(); lockEl = null; }
  }
  async function unlock() {
    if (busy) return; busy = true;
    try {
      await BIO.internalAuthenticate({ reason: 'Unlock Skilleaze HQ', cancelTitle: 'Cancel', allowDeviceCredential: true, iosFallbackTitle: 'Use passcode', androidTitle: 'Unlock Skilleaze HQ', androidSubtitle: 'Use your fingerprint, face or screen lock', androidConfirmationRequired: false });
      lockUI(false);
    } catch (e) { lockUI(true); }
    busy = false;
  }
  async function bioAvailable() { try { var r = await BIO.checkBiometry(); return !!(r && (r.isAvailable || r.deviceIsSecure)); } catch (e) { return false; } }
  async function offerBio() {
    if (!BIO || on() || !signedIn()) return;
    try { if (localStorage.getItem(ASKED)) return; } catch (e) {}
    if (!(await bioAvailable())) return;
    try { localStorage.setItem(ASKED, '1'); } catch (e) {}
    var label = plat === 'ios' ? 'Face ID / Touch ID' : 'fingerprint or face unlock';
    if (confirm('Lock Skilleaze HQ with ' + label + '? You will unlock the app with it instead of signing in again.')) {
      try { await BIO.internalAuthenticate({ reason: 'Turn on ' + label, cancelTitle: 'Cancel', allowDeviceCredential: true, androidTitle: 'Turn on app lock' }); localStorage.setItem(KEY, '1'); } catch (e) {}
    }
  }
  window.SKZ_APP.setLock = async function (v) { if (v) { try { await BIO.internalAuthenticate({ reason: 'Turn on app lock', allowDeviceCredential: true, androidTitle: 'Turn on app lock' }); localStorage.setItem(KEY, '1'); return true; } catch (e) { return false; } } localStorage.removeItem(KEY); return true; };
  window.SKZ_APP.lockOn = on;
  if (BIO) {
    if (on() && signedIn()) { var lk = function () { lockUI(true); unlock(); }; if (document.body) lk(); else document.addEventListener('DOMContentLoaded', lk); }
    setTimeout(offerBio, 8000);
    if (P.App) P.App.addListener('appStateChange', function (s) {
      if (!s.isActive) { bgAt = Date.now(); return; }
      if (on() && signedIn() && bgAt && Date.now() - bgAt > 120000) { lockUI(true); unlock(); }
    });
  }

  /* ---------- Android back button ---------- */
  if (P.App && plat === 'android') P.App.addListener('backButton', function (e) {
    var close = document.querySelector('[aria-label="Close"], [data-dialog-close]');
    if (close) { close.click(); return; }
    if (e.canGoBack) history.back(); else P.App.minimizeApp();
  });

  /* ---------- status bar ---------- */
  if (P.StatusBar) { try { P.StatusBar.setStyle({ style: 'LIGHT' }); if (plat === 'android') P.StatusBar.setBackgroundColor({ color: '#ffffff' }); } catch (e) {} }

  /* ---------- push notifications (on once Firebase is set up) ---------- */
  window.SKZ_APP.registerPush = async function () {
    var PN = P.PushNotifications; if (!PN || !window.SKZ_NATIVE_PUSH) return false;
    var perm = await PN.checkPermissions(); if (perm.receive !== 'granted') perm = await PN.requestPermissions();
    if (perm.receive !== 'granted') return false;
    PN.addListener('registration', function (t) { try { window.SKZLive && SKZLive.nativePush && SKZLive.nativePush(t.value, plat); } catch (e) {} });
    PN.addListener('pushNotificationActionPerformed', function (a) { var u = a && a.notification && a.notification.data && a.notification.data.url; if (u) location.href = u; });
    await PN.register(); return true;
  };
  setTimeout(function () { if (signedIn()) window.SKZ_APP.registerPush(); }, 5000);
})();
