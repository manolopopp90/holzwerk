/* Holzwerk – Spielstände in Google Drive (Ordner «Holzwerk Spielstände», Datei holzwerk_spielstaende.json) */
(function () {
  'use strict';
  var CLIENT_ID = '380956507365-qvrfdemr9s0711u71jk5pic7bqbhbioc.apps.googleusercontent.com';
  var SCOPE = 'https://www.googleapis.com/auth/drive.file';
  var FOLDER_NAME = 'Holzwerk Spielstände';
  var FILE_NAME = 'holzwerk_spielstaende.json';
  var LS_CONNECTED = 'holzwerk_cloud_connected';
  var LS_DELETED = 'holzwerk_deleted_saves';
  var LS_FILEID = 'holzwerk_cloud_fileid';
  var IDX = 'holzwerk_saves';
  var PREFIX = 'holzwerk_save_';

  var token = null, tokenExp = 0, tokenClient = null, pending = null;
  var busy = false, lastUploadHash = '', dirty = false;

  // ---------- Löschungen merken (damit gelöschte Stände nicht aus Drive zurückkommen)
  function getDeleted() { try { return JSON.parse(localStorage.getItem(LS_DELETED) || '{}'); } catch (e) { return {}; } }
  var origRemove = Storage.prototype.removeItem;
  Storage.prototype.removeItem = function (k) {
    if (this === localStorage && typeof k === 'string' && k.indexOf(PREFIX) === 0) {
      var d = getDeleted(); d[k.slice(PREFIX.length)] = Date.now();
      origRemove.call(localStorage, LS_DELETED); localStorage.setItem(LS_DELETED, JSON.stringify(d));
    }
    return origRemove.call(this, k);
  };
  var origSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    var r = origSet.call(this, k, v);
    if (this === localStorage && k === IDX) dirty = true;
    return r;
  };

  // ---------- UI
  function el(id) { return document.getElementById(id); }
  function setStatus(txt, cls) {
    var s = el('cloud-status'); if (s) { s.textContent = txt; s.className = 'cloud-status ' + (cls || ''); }
    var hb = el('btn-cloud'); if (hb) hb.title = 'Google Drive: ' + txt;
  }
  function toast(msg, kind) { try { if (typeof showToast === 'function') showToast(msg, kind || 'good'); } catch (e) {} }
  function buildUi() {
    var home = document.querySelector('#menu-view-home .menu-home-buttons');
    if (home && !el('menu-btn-cloud')) {
      var b = document.createElement('button');
      b.type = 'button'; b.id = 'menu-btn-cloud'; b.className = 'menu-big-btn btn-blue';
      b.innerHTML = '<span class="menu-big-icon" aria-hidden="true">☁️</span><span class="menu-big-text"><strong>Google Drive</strong><small id="cloud-status" class="cloud-status">Spielstände sichern &amp; laden</small></span>';
      b.addEventListener('click', function () { connectAndSync(true); });
      home.appendChild(b);
    }
    var hud = document.querySelector('.hud-right');
    if (hud && !el('btn-cloud')) {
      var c = document.createElement('button');
      c.type = 'button'; c.id = 'btn-cloud'; c.className = 'icon-btn'; c.title = 'In Google Drive speichern';
      c.style.fontSize = '18px'; c.textContent = '☁️';
      c.addEventListener('click', function (e) { e.stopPropagation(); try { saveState(true); } catch (_) {} connectAndSync(true); });
      hud.insertBefore(c, hud.firstChild);
    }
    loadGis(function () {});
    if (localStorage.getItem(LS_CONNECTED) === '1') setStatus('Verbunden – tippen zum Abgleichen', 'ok');
  }

  // ---------- Google-Login (Google Identity Services)
  function loadGis(cb) {
    if (window.google && google.accounts && google.accounts.oauth2) return cb();
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = cb; s.onerror = function () { setStatus('Keine Verbindung zu Google', 'err'); };
    document.head.appendChild(s);
  }
  function getToken(interactive) {
    return new Promise(function (resolve, reject) {
      if (token && Date.now() < tokenExp - 60000) return resolve(token);
      if (!interactive) return reject(new Error('no-token'));
      loadGis(function () {
        if (!tokenClient) {
          tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID, scope: SCOPE,
            callback: function (r) {
              var p = pending; pending = null;
              if (r && r.access_token) { token = r.access_token; tokenExp = Date.now() + (Number(r.expires_in) || 3600) * 1000; localStorage.setItem(LS_CONNECTED, '1'); p && p.resolve(token); }
              else p && p.reject(new Error((r && r.error) || 'login'));
            },
            error_callback: function (e) { var p = pending; pending = null; p && p.reject(new Error((e && e.type) || 'popup')); }
          });
        }
        pending = { resolve: resolve, reject: reject };
        tokenClient.requestAccessToken({ prompt: localStorage.getItem(LS_CONNECTED) === '1' ? '' : 'consent' });
      });
    });
  }

  // ---------- Drive-API
  function api(path, opt) {
    opt = opt || {}; opt.headers = opt.headers || {}; opt.headers.Authorization = 'Bearer ' + token;
    return fetch('https://www.googleapis.com' + path, opt).then(function (r) {
      if (r.status === 401) { token = null; throw new Error('401'); }
      if (!r.ok) return r.text().then(function (t) { throw new Error(r.status + ' ' + t.slice(0, 120)); });
      return r.status === 204 ? null : r.json();
    });
  }
  function q(s) { return encodeURIComponent(s); }
  function findOrCreateFolder() {
    return api('/drive/v3/files?q=' + q("name='" + FOLDER_NAME + "' and mimeType='application/vnd.google-apps.folder' and trashed=false") + '&fields=files(id)').then(function (r) {
      if (r.files && r.files.length) return r.files[0].id;
      return api('/drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: FOLDER_NAME, mimeType: 'application/vnd.google-apps.folder' }) }).then(function (f) { return f.id; });
    });
  }
  function findFile() {
    return api('/drive/v3/files?q=' + q("name='" + FILE_NAME + "' and trashed=false") + '&fields=files(id,modifiedTime)&orderBy=modifiedTime desc').then(function (r) {
      return r.files && r.files.length ? r.files[0].id : null;
    });
  }
  function download(id) {
    return fetch('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media', { headers: { Authorization: 'Bearer ' + token } })
      .then(function (r) { if (!r.ok) throw new Error('dl ' + r.status); return r.json(); })
      .catch(function () { return null; });
  }
  function upload(fileId, data) {
    var body = JSON.stringify(data);
    if (fileId) {
      return api('/upload/drive/v3/files/' + fileId + '?uploadType=media&fields=id', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: body }).then(function () { return fileId; });
    }
    return findOrCreateFolder().then(function (folder) {
      var bnd = 'hwbnd' + Date.now();
      var mp = '--' + bnd + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify({ name: FILE_NAME, parents: [folder], mimeType: 'application/json' }) +
        '\r\n--' + bnd + '\r\nContent-Type: application/json\r\n\r\n' + body + '\r\n--' + bnd + '--';
      return api('/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + bnd }, body: mp }).then(function (f) { return f.id; });
    });
  }

  // ---------- Lokal <-> Cloud zusammenführen (neuester Stand gewinnt)
  function readLocal() {
    var idx = []; try { idx = JSON.parse(localStorage.getItem(IDX) || '[]') || []; } catch (e) {}
    var out = {};
    idx.forEach(function (e) { var d = localStorage.getItem(PREFIX + e.id); if (d) out[e.id] = { meta: e, data: d }; });
    return out;
  }
  function merge(remote) {
    var local = readLocal(), del = getDeleted();
    var rs = (remote && remote.saves) || {}, rdel = (remote && remote.deleted) || {};
    Object.keys(rdel).forEach(function (id) { if (!del[id] || del[id] < rdel[id]) del[id] = rdel[id]; });
    var all = {}, changedLocal = false;
    Object.keys(local).forEach(function (id) { all[id] = local[id]; });
    Object.keys(rs).forEach(function (id) {
      var r = rs[id], l = all[id];
      if (!l || (Number(r.meta.lastPlayed) || 0) > (Number(l.meta.lastPlayed) || 0)) {
        if (typeof appMode !== 'undefined' && appMode === 'playing' && typeof activeSaveId !== 'undefined' && activeSaveId === id) return; // laufendes Spiel nicht überschreiben
        all[id] = r; changedLocal = true;
      }
    });
    Object.keys(del).forEach(function (id) {
      var a = all[id];
      if (a && (Number(a.meta.lastPlayed) || 0) <= del[id]) { delete all[id]; if (local[id]) changedLocal = true; }
    });
    if (changedLocal) {
      Object.keys(all).forEach(function (id) { if (!local[id] || local[id].data !== all[id].data) origSet.call(localStorage, PREFIX + id, all[id].data); });
      Object.keys(local).forEach(function (id) { if (!all[id]) origRemove.call(localStorage, PREFIX + id); });
      var idx = Object.keys(all).map(function (id) { return all[id].meta; }).sort(function (a, b) { return b.lastPlayed - a.lastPlayed; });
      origSet.call(localStorage, IDX, JSON.stringify(idx));
    }
    origSet.call(localStorage, LS_DELETED, JSON.stringify(del));
    return { payload: { app: 'holzwerk', version: 1, updated: Date.now(), saves: all, deleted: del }, changedLocal: changedLocal };
  }

  function refreshMenu() {
    try { if (typeof renderSavesList === 'function') renderSavesList(); } catch (e) {}
    try { if (typeof refreshMenuHomeState === 'function') refreshMenuHomeState(); } catch (e) {}
  }

  function sync(interactive) {
    if (busy) return Promise.resolve();
    busy = true; setStatus('Wird abgeglichen …', 'busy');
    return getToken(interactive).then(function () {
      var fid = localStorage.getItem(LS_FILEID);
      return (fid ? Promise.resolve(fid) : findFile()).then(function (id) {
        return (id ? download(id) : Promise.resolve(null)).then(function (remote) {
          if (id && remote === null && fid) { localStorage.removeItem(LS_FILEID); id = null; }
          var m = merge(remote);
          var h = JSON.stringify(m.payload.saves) + JSON.stringify(m.payload.deleted);
          var up = (h === lastUploadHash && id) ? Promise.resolve(id) : upload(id, m.payload);
          return up.then(function (newId) {
            origSet.call(localStorage, LS_FILEID, newId); lastUploadHash = h; dirty = false;
            if (m.changedLocal) refreshMenu();
            var t = new Date(); var hhmm = ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2);
            setStatus('✓ In Drive gesichert (' + hhmm + ')', 'ok');
            if (interactive) toast(m.changedLocal ? 'Spielstände aus Google Drive geladen ✓' : 'In Google Drive gesichert ✓');
          });
        });
      });
    }).catch(function (e) {
      if (String(e.message) === '401') { token = null; }
      if (String(e.message) !== 'no-token') { setStatus('Fehler: ' + String(e.message).slice(0, 40), 'err'); if (interactive) toast('Google Drive: ' + e.message, 'warn'); }
      else setStatus('Tippen zum Verbinden', '');
    }).then(function () { busy = false; });
  }
  function connectAndSync(interactive) { return sync(interactive); }

  // ---------- Automatisch: alle 2 Minuten und beim Verlassen (nur mit gültigem Token)
  setInterval(function () { if (token && Date.now() < tokenExp - 60000 && dirty) sync(false); }, 120000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && token && dirty) { try { saveState(true); } catch (e) {} sync(false); } });

  var css = document.createElement('style');
  css.textContent = '.cloud-status.ok{color:#d9ffd0}.cloud-status.err{color:#ffd0c8}.cloud-status.busy{opacity:.8}';
  document.head.appendChild(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUi); else buildUi();
})();
