// M.T Download — download page logic
// Reads the release feed (schema 1) and points the button at the newest zip.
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
    .then(function (data) {
      var pkg = data && data.package;
      if (!data || !data.version || !pkg || !pkg.url) throw new Error('bad feed');

      pill.textContent = 'آخر نسخة ' + data.version;

      var bits = [];
      var d = fmtDate(data.published);
      if (d) bits.push(d);
      var s = fmtSize(pkg.size);
      if (s) bits.push(s);
      dateEl.textContent = bits.join(' · ');

      if (notes && data.notes_ar) {
        notes.textContent = 'الجديد: ' + data.notes_ar;
        notes.hidden = false;
      }

      dl.href = pkg.url;
      label.textContent = 'حمّل آخر نسخة ' + data.version;
    })
    .catch(fallback);
})();
