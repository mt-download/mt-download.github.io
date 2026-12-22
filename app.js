// M.T Download — download page logic
// Reads the release feed and points the button at the newest zip.
// Accepts both feed shapes:
//   new: { version, zip, sha256, notes, minVersion, published, size }
//   old: { schema, version, published, notes_ar, package:{ url, size, sha256 } }
(function () {
  var FEED = 'https://raw.githubusercontent.com/mt-download/mt-download-updates/main/version.json';
  var RELEASES = 'https://github.com/mt-download/mt-download-updates/releases';

  var pill = document.getElementById('verPill');
  var dateEl = document.getElementById('verDate');
  var notes = document.getElementById('notes');
  var dl = document.getElementById('dl');
  var hint = document.getElementById('hint');
  var label = document.getElementById('dlLabel');

  function fallback() {
    pill.textContent = 'آخر نسخة';
    dateEl.textContent = '';
    if (notes) notes.hidden = true;
    dl.href = RELEASES;
    label.textContent = 'افتح صفحة النسخ';
    hint.innerHTML = 'مش قادر أقرا بيانات آخر نسخة دلوقتي. دوس على الزرار وهتلاقي كل النسخ، أو جرّب تحديث الصفحة بعد شوية.';
  }

  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    try {
      return d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) {
      return String(iso).slice(0, 10);
    }
  }

  function fmtSize(bytes) {
    if (!bytes || bytes < 1024) return '';
    var mb = bytes / (1024 * 1024);
    if (mb >= 1) return mb.toFixed(1).replace('.0', '') + ' ميجا';
    return Math.round(bytes / 1024) + ' كيلو';
  }

  if (!window.fetch) { fallback(); return; }

  fetch(FEED + '?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('feed ' + r.status);
      return r.json();
    })
    .then(function (d) {
      if (!d || !d.version) throw new Error('bad feed');
      var pkg = d.package || {};
      var url = d.zip || pkg.url;
      if (!url) throw new Error('no download url');

      pill.textContent = 'آخر نسخة ' + d.version;

      var bits = [];
      var dt = fmtDate(d.published);
      if (dt) bits.push(dt);
      var sz = fmtSize(pkg.size || d.size);
      if (sz) bits.push(sz);
      dateEl.textContent = bits.join(' · ');

      var note = d.notes || d.notes_ar;
      if (notes && note) {
        notes.textContent = 'الجديد: ' + note;
        notes.hidden = false;
      }

      dl.href = url;
      label.textContent = 'حمّل آخر نسخة ' + d.version;
    })
    .catch(fallback);
})();
