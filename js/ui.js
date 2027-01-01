// efek kecil: animasi tukar baris, sorot silang, judul melayang
(function (global) {
  var diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var areaHasil = document.getElementById('area-hasil');
  var grid = document.getElementById('wadah-grid');
  var tombolHitung = document.getElementById('btn-hitung');
  var errBox = document.getElementById('pesan-error');
  var panelHasil = document.getElementById('panel-hasil');

  // animasi tukar baris biar keliatan mana yg ditukar
  function hiasTukarBaris() {
    if (diam || !areaHasil) return;
    areaHasil.querySelectorAll('table').forEach(function (t) {
      var b = t.querySelectorAll('tr.baris-sorot-tukar');
      if (b.length !== 2) return;
      var jarak = b[1].offsetTop - b[0].offsetTop;
      if (!jarak) return;
      b[0].animate(
        [{ transform: 'translateY(' + jarak + 'px)' }, { transform: 'translateY(0)' }],
        { duration: 450, easing: 'ease-out' }
      );
      b[1].animate(
        [{ transform: 'translateY(' + -jarak + 'px)' }, { transform: 'translateY(0)' }],
        { duration: 450, easing: 'ease-out' }
      );
    });
  }

  // kalau tabel hasil kepanjangan, kecilin dikit biar muat
  function sesuaikanTabel() {
    if (!areaHasil) return;
    var maks = areaHasil.clientWidth - 48;
    if (maks <= 0) return;
    areaHasil.querySelectorAll('table').forEach(function (t) {
      if (t.closest('.stepper-isi, .pasangan-obe')) return;
      t.style.zoom = '';
      var lebar = t.offsetWidth;
      if (lebar > maks) t.style.zoom = maks / (lebar + 24);
    });
  }

  // abis klik Hitung langsung scroll ke hasil (kalau ga ada error)
  if (tombolHitung && panelHasil) {
    tombolHitung.addEventListener('click', function () {
      requestAnimationFrame(function () {
        if (errBox && !errBox.classList.contains('hidden')) return;
        panelHasil.scrollIntoView({ behavior: diam ? 'auto' : 'smooth' });
      });
    });
  }

  // sorot baris dan kolom waktu cursor lewat grid input
  if (grid) {
    function silang(e) {
      var d = e.target && e.target.dataset ? e.target.dataset : {};
      grid.querySelectorAll('.sel-input').forEach(function (i) {
        var sama = i.dataset.baris === d.baris || i.dataset.kolom === d.kolom;
        i.classList.toggle('silang', i !== e.target && sama);
      });
    }
    grid.addEventListener('pointerover', silang);
    grid.addEventListener('pointerleave', function () { silang({ target: {} }); });
  }

  // sesuaikan ulang waktu ukuran layar berubah atau klik lipatan
  if (areaHasil) {
    areaHasil.addEventListener('click', function () { requestAnimationFrame(sesuaikanTabel); });
  }
  addEventListener('resize', sesuaikanTabel);
  if (document.fonts) document.fonts.ready.then(sesuaikanTabel);

  // judul melayang ke tengah atas waktu discroll
  var slot = document.getElementById('logo-slot');
  var judul = document.getElementById('judul-linverse');
  var antre = false;

  function gerakJudul() {
    antre = false;
    if (!slot || !judul) return;
    var r = slot.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (12 - r.top) / 130));

    if (p <= 0) {
      judul.classList.remove('terbang');
      judul.removeAttribute('style');
      judul.removeAttribute('tabindex');
      slot.style.width = '';
      slot.style.height = '';
      return;
    }

    if (!judul.classList.contains('terbang')) {
      slot.style.width = judul.offsetWidth + 'px';
      slot.style.height = judul.offsetHeight + 'px';
      judul.classList.add('terbang');
      judul.tabIndex = 0;
    }

    var t = diam ? 1 : p * p * (3 - 2 * p);
    var w = judul.offsetWidth;
    var skala = 1 - t * (1 - Math.min(0.62, 190 / w));
    var tengahAwal = r.left + w / 2;
    var tengahAkhir = document.documentElement.clientWidth / 2;
    var x = tengahAwal + (tengahAkhir - tengahAwal) * t;
    var atas = Math.max(r.top, 10);
    var y = atas + (10 - atas) * t + (diam ? 0 : Math.sin(Math.PI * t) * 18);

    judul.style.left = (x - w / 2) + 'px';
    judul.style.top = (y - judul.offsetHeight * (1 - skala) / 2) + 'px';
    judul.style.transform = 'scale(' + skala + ') rotate(' + (diam ? 0 : Math.sin(Math.PI * t) * -4) + 'deg)';
    judul.style.setProperty('--kaca', t);
  }

  function mintaGerak() {
    if (antre) return;
    antre = true;
    requestAnimationFrame(gerakJudul);
  }

  function keAtas() {
    if (judul && judul.classList.contains('terbang')) {
      scrollTo({ top: 0, behavior: diam ? 'auto' : 'smooth' });
    }
  }

  if (judul) {
    judul.addEventListener('click', keAtas);
    judul.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') keAtas();
    });
  }
  addEventListener('scroll', mintaGerak, { passive: true });
  addEventListener('resize', function () {
    if (!judul) return;
    judul.classList.remove('terbang');
    judul.removeAttribute('style');
    mintaGerak();
  });
  gerakJudul();

  global.UI = {
    hiasTukarBaris: hiasTukarBaris,
    sesuaikanTabel: sesuaikanTabel,
  };
})(window);
