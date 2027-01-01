(function () {
  var state = {
    tab: 'rref',
    format: 'pecahan',
    baris: 3,
    kolom: 3,
    pers: 3,
    jumlahVar: 3,
    hasilTerakhir: null,
    obeMode: 'full', // 'full' atau 'step'
    obeIndex: 0,
    obeData: null,
  };

  var PRESET = {
    rref: [
      {
        nama: '3×3 normal',
        baris: 3,
        kolom: 3,
        data: [
          ['1', '2', '1'],
          ['3', '8', '5'],
          ['2', '7', '9'],
        ],
      },
      {
        nama: 'Pivot 0 (tukar baris)',
        baris: 3,
        kolom: 4,
        data: [
          ['0', '3', '6', '9'],
          ['2', '4', '-2', '6'],
          ['1', '1', '2', '5'],
        ],
      },
      {
        nama: '4×5 (variabel bebas)',
        baris: 4,
        kolom: 5,
        data: [
          ['1', '3', '0', '2', '4'],
          ['2', '6', '1', '5', '9'],
          ['-1', '-3', '2', '0', '-1'],
          ['1', '3', '1', '3', '5'],
        ],
      },
      {
        nama: 'Input pecahan',
        baris: 3,
        kolom: 3,
        data: [
          ['1/3', '1', '2'],
          ['1/2', '2', '1'],
          ['1', '1/4', '3'],
        ],
      },
    ],
    det: [
      {
        nama: '3×3 non-singular',
        baris: 3,
        kolom: 3,
        data: [
          ['3', '1', '2'],
          ['2', '4', '1'],
          ['1', '-2', '5'],
        ],
      },
      {
        nama: '3×3 singular (det = 0)',
        baris: 3,
        kolom: 3,
        data: [
          ['2', '4', '6'],
          ['1', '3', '5'],
          ['3', '7', '11'],
        ],
      },
      {
        nama: '4×4 tukar baris',
        baris: 4,
        kolom: 4,
        data: [
          ['0', '1', '2', '1'],
          ['2', '1', '0', '3'],
          ['1', '0', '3', '1'],
          ['3', '2', '1', '0'],
        ],
      },
      {
        nama: '2×2 simpel',
        baris: 2,
        kolom: 2,
        data: [
          ['5', '3'],
          ['4', '6'],
        ],
      },
    ],
    invers: [
      {
        nama: '3×3 punya invers',
        baris: 3,
        kolom: 3,
        data: [
          ['3', '1', '2'],
          ['1', '2', '1'],
          ['2', '1', '4'],
        ],
      },
      {
        nama: '3×3 singular',
        baris: 3,
        kolom: 3,
        data: [
          ['1', '3', '2'],
          ['3', '9', '6'],
          ['2', '1', '4'],
        ],
      },
      {
        nama: '3×3 pecahan',
        baris: 3,
        kolom: 3,
        data: [
          ['1/3', '0', '1'],
          ['2', '1/2', '0'],
          ['0', '1', '4'],
        ],
      },
      {
        nama: '4×4 punya invers',
        baris: 4,
        kolom: 4,
        data: [
          ['2', '0', '1', '0'],
          ['1', '3', '0', '1'],
          ['0', '1', '2', '0'],
          ['1', '0', '0', '4'],
        ],
      },
    ],
    spl: [
      {
        nama: '3 pers 3 var (tunggal)',
        pers: 3,
        var: 3,
        data: [
          ['3', '2', '-1', '4'],
          ['1', '-2', '4', '9'],
          ['2', '3', '1', '11'],
        ],
      },
      {
        nama: '4 pers 5 var (parametrik)',
        pers: 4,
        var: 5,
        data: [
          ['1', '3', '0', '2', '-1', '4'],
          ['2', '6', '1', '5', '0', '11'],
          ['-1', '-3', '2', '0', '3', '0'],
          ['1', '3', '1', '3', '1', '7'],
        ],
      },
      {
        nama: '3 pers 3 var (inkonsisten)',
        pers: 3,
        var: 3,
        data: [
          ['1', '2', '-1', '3'],
          ['2', '4', '-2', '7'],
          ['3', '1', '1', '4'],
        ],
      },
      {
        nama: '3 pers 4 var (2 bebas)',
        pers: 3,
        var: 4,
        data: [
          ['1', '3', '1', '-2', '4'],
          ['2', '6', '4', '0', '14'],
          ['-1', '-3', '-1', '2', '-4'],
        ],
      },
      {
        nama: '4 pers 4 var (tunggal)',
        pers: 4,
        var: 4,
        data: [
          ['1', '2', '1', '1', '4'],
          ['3', '-1', '1', '-2', '8'],
          ['1', '1', '-2', '3', '-2'],
          ['2', '3', '1', '-1', '3'],
        ],
      },
    ],
  };

  function $(id) {
    return document.getElementById(id);
  }

  var selAktif = null;

  function esc(teks) {
    return String(teks)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatVar(nama) {
    var m = nama.match(/^([a-zA-Z]+)(\d+)$/);
    if (m) return esc(m[1]) + '<sub>' + m[2] + '</sub>';
    return esc(nama);
  }

  function sembunyikanErr() {
    $('pesan-error').classList.add('hidden');
    $('pesan-error').textContent = '';
  }

  function tampilkanErr(msg) {
    $('pesan-error').textContent = msg;
    $('pesan-error').classList.remove('hidden');
  }

  function setStatus(teks, jenis) {
    var b = $('label-status');
    b.textContent = teks;
    b.className = 'badge' + (jenis ? ' ' + jenis : '');
  }

  function isiOpsiKofaktor() {
    var n = state.baris;
    var lama = Number($('pilih-kof-indeks').value) || 0;
    var html = '';
    for (var i = 0; i < n; i++) {
      html += '<option value="' + i + '">' + (i + 1) + '</option>';
    }
    $('pilih-kof-indeks').innerHTML = html;
    $('pilih-kof-indeks').value = String(Math.min(lama, n - 1));
  }

  function aturKontrolDet() {
    var kof = $('pilih-metode-det').value === 'kofaktor';
    $('grup-kof-arah').classList.toggle('hidden', !kof);
    $('grup-kof-indeks').classList.toggle('hidden', !kof);
    if (kof) isiOpsiKofaktor();
  }

  function ambilIsianMentah() {
    var data = [];
    $('wadah-grid').querySelectorAll('.sel-input').forEach(function (inp) {
      var r = Number(inp.dataset.baris);
      var c = Number(inp.dataset.kolom);
      if (!data[r]) data[r] = [];
      data[r][c] = inp.value;
    });
    return data;
  }

  function renderPreset() {
    var list = PRESET[state.tab];
    $('pilih-preset').innerHTML = '<option value="" disabled selected>Pilih contoh</option>' + list
      .map(function (p, i) {
        return '<option value="' + i + '">' + esc(p.nama) + '</option>';
      })
      .join('');
  }

  // ganti ukuran = kotak dibuat ulang
  function renderGridInput(dataAwal) {
    var isSPL = state.tab === 'spl';
    var baris = isSPL ? state.pers : state.baris;
    var kolom = isSPL ? state.jumlahVar + 1 : state.kolom;

    var wrap = document.createElement('div');
    wrap.className = 'matriks-input-wrap';
    wrap.style.setProperty('--kol', kolom);

    if (isSPL) {
      var hdr = document.createElement('div');
      hdr.className = 'header-kolom-spl';
      hdr.style.gridTemplateColumns = 'repeat(' + kolom + ', var(--sel-w))';
      for (var j = 0; j < state.jumlahVar; j++) {
        var sp = document.createElement('span');
        sp.innerHTML = 'x<sub>' + (j + 1) + '</sub>';
        hdr.appendChild(sp);
      }
      var kb = document.createElement('span');
      kb.textContent = 'b';
      kb.className = 'kol-label-b';
      kb.style.marginLeft = '6px';
      hdr.appendChild(kb);
      wrap.appendChild(hdr);
    }

    var kurung = document.createElement('div');
    kurung.className = 'kurung';

    var grid = document.createElement('div');
    grid.className = 'grid-input';
    grid.style.gridTemplateColumns = 'repeat(' + kolom + ', var(--sel-w))';

    var semuaInp = [];
    for (var i = 0; i < baris; i++) {
      for (var k = 0; k < kolom; k++) {
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'sel-input';
        if (isSPL && k === kolom - 1) inp.classList.add('kol-konst');
        inp.setAttribute('inputmode', 'decimal');
        inp.setAttribute('pattern', '[0-9.\\/\\-]*');
        inp.setAttribute('autocomplete', 'off');
        inp.setAttribute('autocorrect', 'off');
        inp.setAttribute('autocapitalize', 'off');
        inp.setAttribute('spellcheck', 'false');
        inp.setAttribute('enterkeyhint', i === baris - 1 && k === kolom - 1 ? 'done' : 'next');
        inp.dataset.baris = i;
        inp.dataset.kolom = k;
        inp.setAttribute('aria-label', 'Baris ' + (i + 1) + ' Kolom ' + (k + 1));
        if (dataAwal && dataAwal[i] && dataAwal[i][k] !== undefined) {
          inp.value = dataAwal[i][k];
        }
        semuaInp.push(inp);
        grid.appendChild(inp);
      }
    }

    semuaInp.forEach(function (inp, idx) {
      inp.addEventListener('focus', function () {
        selAktif = inp;
        inp.select();
      });
      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          if (idx < semuaInp.length - 1) {
            semuaInp[idx + 1].focus();
            semuaInp[idx + 1].select();
          } else {
            hitung();
          }
        }
      });
    });

    selAktif = semuaInp[0] || null;
    kurung.appendChild(grid);
    wrap.appendChild(kurung);

    var wadah = $('wadah-grid');
    wadah.innerHTML = '';
    wadah.appendChild(wrap);
  }

  function bacaMatriks() {
    var isSPL = state.tab === 'spl';
    var baris = isSPL ? state.pers : state.baris;
    var kolom = isSPL ? state.jumlahVar + 1 : state.kolom;
    var M = [];
    for (var i = 0; i < baris; i++) {
      M.push(new Array(kolom).fill(Pecahan.NOL));
    }

    $('wadah-grid').querySelectorAll('.sel-input').forEach(function (inp) {
      var r = Number(inp.dataset.baris);
      var c = Number(inp.dataset.kolom);
      try {
        M[r][c] = Pecahan.dariInput(inp.value);
      } catch (err) {
        throw new Error('Baris ' + (r + 1) + ', kolom ' + (c + 1) + ': ' + err.message);
      }
    });

    return M;
  }

  function pakaiPreset(idx) {
    var p = PRESET[state.tab][idx];
    if (!p) return;
    sembunyikanErr();

    if (state.tab === 'spl') {
      state.pers = p.pers;
      state.jumlahVar = p.var;
      $('pilih-pers').value = String(p.pers);
      $('pilih-var').value = String(p.var);
      renderGridInput(p.data);
    } else {
      state.baris = p.baris;
      state.kolom = p.kolom;
      $('pilih-baris').value = String(p.baris);
      $('pilih-kolom').value = String(p.kolom);
      renderGridInput(p.data);
      if (state.tab === 'det') isiOpsiKofaktor();
    }
  }

  function kosongkanHasil() {
    state.hasilTerakhir = null;
    state.obeData = null;
    state.obeIndex = 0;
    $('area-hasil').innerHTML = '<p class="catatan">Pilih contoh atau isi matriks, lalu klik Hitung.</p>';
    setStatus('Belum dihitung', '');
  }

  function pindahTab(tabBaru) {
    state.tab = tabBaru;
    state.obeIndex = 0;
    state.hasilTerakhir = null;
    state.obeData = null;
    sembunyikanErr();

    document.querySelectorAll('.tab').forEach(function (b) {
      b.classList.toggle('aktif', b.dataset.tab === tabBaru);
    });

    var persegi = tabBaru === 'det' || tabBaru === 'invers';
    var isSPL = tabBaru === 'spl';

    $('kontrol-matriks').classList.toggle('hidden', isSPL);
    $('tanda-kali').classList.toggle('hidden', persegi);
    $('grup-kolom').classList.toggle('hidden', persegi);
    $('kontrol-det').classList.toggle('hidden', tabBaru !== 'det');
    $('kontrol-spl').classList.toggle('hidden', !isSPL);
    $('kontrol-metode-spl').classList.toggle('hidden', !isSPL);
    $('btn-identitas').classList.toggle('hidden', isSPL);

    if (isSPL) {
      $('judul-input').textContent = 'Input SPL';
      $('desk-input').textContent = 'Maksimal 4 persamaan dan 5 variabel. Sel kosong dianggap 0.';
      $('btn-hitung').textContent = 'Cari Solusi';
      $('judul-hasil').textContent = 'Solusi SPL';
    } else {
      $('judul-input').textContent = 'Input Matriks';
      $('desk-input').textContent = 'Isi dengan bilangan bulat, pecahan (2/3), atau desimal (0.5). Sel kosong dianggap 0.';

      if (tabBaru === 'rref') {
        $('btn-hitung').textContent = 'Hitung EBT';
        $('judul-hasil').textContent = 'Eselon Baris Tereduksi (EBT)';
      } else if (tabBaru === 'det') {
        $('btn-hitung').textContent = 'Hitung Determinan';
        $('judul-hasil').textContent = 'Determinan Matriks';
        aturKontrolDet();
      } else if (tabBaru === 'invers') {
        $('btn-hitung').textContent = 'Hitung Invers';
        $('judul-hasil').textContent = 'Invers Matriks';
      }
    }

    renderPreset();
    renderGridInput();
    if (tabBaru === 'det') isiOpsiKofaktor();
    kosongkanHasil();
  }

  function htmlMatriks(M, opsi) {
    opsi = opsi || {};
    var pemisah = opsi.pemisahKolom !== undefined ? opsi.pemisahKolom : -1;
    var kontradiksi = opsi.barisKontradiksi !== undefined ? opsi.barisKontradiksi : -1;
    var kecil = Boolean(opsi.kecil);
    var sorotSet = new Set(Array.isArray(opsi.sorotBaris) ? opsi.sorotBaris : []);
    var jenisSorot = opsi.jenisSorot || '';
    var labelObe = opsi.labelObe || null;

    var rows = M.map(function (baris, r) {
      var cls = [];
      if (r === kontradiksi) cls.push('baris-kontradiksi');
      if (sorotSet.has(r)) cls.push(jenisSorot === 'tukar' ? 'baris-sorot-tukar' : 'baris-sorot');

      var tds = baris.map(function (sel, c) {
        var tdCls = c === pemisah ? ' class="pemisah-kiri"' : '';
        return '<td' + tdCls + '>' + esc(sel.tampil(state.format)) + '</td>';
      }).join('');

      return '<tr class="' + cls.join(' ') + '">' + tds + '</tr>';
    }).join('');

    var tabel = '<div class="kurung' + (kecil ? ' kurung-kecil' : '') + '"><table class="tabel-matriks"><tbody>' + rows + '</tbody></table></div>';
    if (!labelObe) return tabel;

    var labels = M.map(function (_, r) {
      if (r === labelObe.baris) {
        return '<div class="label-baris">' + esc(labelObe.teks) + '</div>';
      }
      return '<div class="label-baris">&nbsp;</div>';
    }).join('');

    return '<div class="matriks-obe-wrap">' + tabel + '<div class="kolom-label-obe">' + labels + '</div></div>';
  }

  // angka buat ditulis di rumus: negatif dikasih kurung
  function angka(x) {
    return '(' + esc(x.tampil(state.format)) + ')';
  }

  // dari mana nilai determinan sebuah matriks / minor
  function rumusDet(M) {
    var hasil = function (x) { return esc(x.tampil(state.format)); };
    if (M.length === 1) return hasil(M[0][0]);
    if (M.length === 2) {
      var kiri = M[0][0].kali(M[1][1]);
      var kanan = M[0][1].kali(M[1][0]);
      return angka(M[0][0]) + angka(M[1][1]) + ' − ' + angka(M[0][1]) + angka(M[1][0]) +
        ' = ' + hasil(kiri) + ' − ' + angka(kanan) + ' = <strong>' + hasil(kiri.kurang(kanan)) + '</strong>';
    }
    var total = Pecahan.NOL;
    var suku = M[0].map(function (el, j) {
      var minor = M.slice(1).map(function (b) { return b.filter(function (_, c) { return c !== j; }); });
      var k = Aljabar.determinanKofaktor(minor, { jenis: 'baris', indeks: 0 }).nilai;
      if (j % 2 === 1) k = k.negasi();
      total = total.tambah(el.kali(k));
      return angka(el) + angka(k);
    }).join(' + ');
    return suku + ' = <strong>' + hasil(total) + '</strong>';
  }

  function htmlAsalMinor(minor, ij) {
    return '<div class="asal-hitung"><span>det M<sub>' + ij + '</sub> (' + (minor.length > 2 ? 'baris 1' : 'ad − bc') + ')</span>' + rumusDet(minor) + '</div>';
  }

  // susunan det(A) = a.C + a.C + ... = angka + angka = hasil
  function htmlJumlahKofaktor(suku, nilai) {
    var simbol = suku.map(function (t) { return 'a<sub>' + t.ij + '</sub>C<sub>' + t.ij + '</sub>'; }).join(' + ');
    var isi = suku.map(function (t) { return angka(t.elemen) + angka(t.kofaktor); }).join(' + ');
    var kali = suku.map(function (t) { return angka(t.elemen.kali(t.kofaktor)); }).join(' + ');
    return '<div class="rumus-baris rumus-jumlah">' +
      '<div><span>det(A)</span> = ' + simbol + '</div>' +
      '<div><span></span> = ' + isi + '</div>' +
      '<div><span></span> = ' + kali + '</div>' +
      '<div><span></span> = <strong>' + esc(nilai.tampil(state.format)) + '</strong></div>' +
    '</div>';
  }

  // EB + EBT digabung, simpan sebelum/sesudah
  function susunLangkah(matriksMulai, daftarEB, daftarEBT, labelTunggal) {
    var semua = labelTunggal ? daftarEB : daftarEB.concat(daftarEBT);
    return semua.map(function (st, i) {
      return {
        no: i + 1,
        sebelum: i === 0 ? matriksMulai : semua[i - 1].matriks,
        sesudah: st.matriks,
        keterangan: st.keterangan,
        jenis: st.jenis || 'eliminasi',
        barisOperasi: st.barisOperasi,
        sorotBaris: Array.isArray(st.sorotBaris) ? st.sorotBaris : (typeof st.barisOperasi === 'number' ? [st.barisOperasi] : []),
        tahap: labelTunggal || (i < daftarEB.length ? 'Tahap 1: EB' : 'Tahap 2: EBT'),
      };
    });
  }

  function htmlBlokOBE(judul, matriksMulai, items, pemisahKolom) {
    if (!items || items.length === 0) {
      state.obeData = null;
      return (
        '<div class="bagian">' +
          '<h3 class="subjudul">' + esc(judul) + '</h3>' +
          '<p class="catatan">Matriks sudah dalam bentuk tujuan, tidak perlu operasi baris lagi.</p>' +
          '<div class="wadah-matriks">' + htmlMatriks(matriksMulai, { pemisahKolom: pemisahKolom, kecil: true }) + '</div>' +
        '</div>'
      );
    }

    if (state.obeIndex >= items.length) state.obeIndex = items.length - 1;
    if (state.obeIndex < 0) state.obeIndex = 0;

    state.obeData = {
      judul: judul,
      mulai: matriksMulai,
      items: items,
      pemisahKolom: pemisahKolom,
    };

    return (
      '<div class="bagian" id="blok-obe">' +
        '<div class="subjudul-baris">' +
          '<h3 class="subjudul">' + esc(judul) + ' (' + items.length + ' langkah)</h3>' +
          '<div class="obe-mode-wrap">' +
            '<button type="button" class="obe-mode-btn' + (state.obeMode === 'full' ? ' aktif' : '') + '" data-obe-mode="full">Lihat semua</button>' +
            '<button type="button" class="obe-mode-btn' + (state.obeMode === 'step' ? ' aktif' : '') + '" data-obe-mode="step">Satu per satu</button>' +
          '</div>' +
        '</div>' +
        '<div id="obe-isi">' + renderIsiOBE() + '</div>' +
      '</div>'
    );
  }

  // sebelum (label di baris yang dioperasi) ≃ sesudah
  function htmlPasangan(st, pemisah) {
    var opsi = {
      pemisahKolom: pemisah,
      kecil: true,
      sorotBaris: st.sorotBaris,
      jenisSorot: st.jenis,
    };
    var opsiSebelum = Object.assign({}, opsi, {
      labelObe: {
        baris: typeof st.barisOperasi === 'number' ? st.barisOperasi : 0,
        teks: st.keterangan,
      },
    });
    return (
      htmlMatriks(st.sebelum, opsiSebelum) +
      '<span class="tanda-ekuiv" aria-hidden="true">&#8771;</span>' +
      htmlMatriks(st.sesudah, opsi)
    );
  }

  function renderIsiOBE() {
    var d = state.obeData;
    if (!d) return '';
    var items = d.items;
    var pemisah = d.pemisahKolom;

    if (state.obeMode === 'full') {
      var parts = items.map(function (it) {
        return (
          '<div class="rantai-node">' +
            '<span class="rantai-tag">Langkah ' + it.no + '</span>' +
            '<div class="pasangan-obe">' + htmlPasangan(it, pemisah) + '</div>' +
          '</div>'
        );
      });
      // lebar sel & label disamakan supaya semua kartu sejajar
      var lebarLabel = 0;
      var lebarSel = 1;
      items.forEach(function (it) {
        lebarLabel = Math.max(lebarLabel, String(it.keterangan).length);
        [it.sebelum, it.sesudah].forEach(function (M) {
          M.forEach(function (baris) {
            baris.forEach(function (sel) {
              lebarSel = Math.max(lebarSel, String(sel.tampil(state.format)).length);
            });
          });
        });
      });

      // matriks lebar (SPL 3+ var, [A | I], atau pecahan panjang) pakai satu kolom
      var lebar = (d.mulai[0].length >= 4 || lebarSel >= 6) ? ' rantai-lebar' : '';

      return '<div class="rantai-full' + lebar + '" style="--lebar-label:' + (lebarLabel + 0.5) + 'ch;--lebar-sel:' + lebarSel + 'ch">' + parts.join('') + '</div>';
    }

    var idx = state.obeIndex;
    var st = items[idx];
    return (
      '<div class="stepper-box">' +
        '<div class="stepper-info">' +
          '<span><strong>Langkah ' + st.no + ' / ' + items.length + '</strong>' + (st.tahap ? ' (' + esc(st.tahap) + ')' : '') + '</span>' +
          '<span class="op-pill' + (st.jenis === 'tukar' ? ' tukar' : '') + '">' + esc(st.keterangan) + '</span>' +
        '</div>' +
        '<div class="stepper-isi">' + htmlPasangan(st, pemisah) + '</div>' +
        '<div class="stepper-nav">' +
          '<button type="button" class="btn-nav" id="btn-obe-prev"' + (idx === 0 ? ' disabled' : '') + '>&larr; Sebelumnya</button>' +
          '<button type="button" class="btn-nav next" id="btn-obe-next"' + (idx === items.length - 1 ? ' disabled' : '') + '>Lanjut &rarr;</button>' +
        '</div>' +
      '</div>'
    );
  }

  function refreshOBE() {
    var wadah = $('obe-isi');
    if (!wadah || !state.obeData) return;
    wadah.innerHTML = renderIsiOBE();
    document.querySelectorAll('.obe-mode-btn').forEach(function (b) {
      b.classList.toggle('aktif', b.dataset.obeMode === state.obeMode);
    });
    pasangEventNavOBE();
    if (window.UI) {
      UI.hiasTukarBaris();
      UI.sesuaikanTabel();
    }
  }

  function pasangEventNavOBE() {
    var prev = $('btn-obe-prev');
    var next = $('btn-obe-next');
    if (prev) {
      prev.addEventListener('click', function () {
        if (state.obeIndex > 0) {
          state.obeIndex--;
          refreshOBE();
        }
      });
    }
    if (next) {
      next.addEventListener('click', function () {
        if (state.obeData && state.obeIndex < state.obeData.items.length - 1) {
          state.obeIndex++;
          refreshOBE();
        }
      });
    }
  }

  function pasangEventOBE() {
    document.querySelectorAll('.obe-mode-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        state.obeMode = b.dataset.obeMode;
        refreshOBE();
      });
    });
    pasangEventNavOBE();
  }

  function htmlVerifSPL(verif) {
    var li = verif.map(function (v) {
      return '<li>Pers ' + v.persamaan + ': ' + esc(v.kiri.tampil(state.format)) + ' = ' + esc(v.kanan.tampil(state.format)) + ' (' + (v.cocok ? 'cocok' : 'beda') + ')</li>';
    }).join('');
    return '<div class="kotak-verif"><strong>Cek Substitusi Balik</strong><ul class="daftar-verif">' + li + '</ul></div>';
  }

  function htmlSolusiTunggal(h) {
    var cards = h.variabel.map(function (v, i) {
      return '<div class="kartu-var">' + formatVar(v) + ' = <strong>' + esc(h.nilai[i].tampil(state.format)) + '</strong></div>';
    }).join('');
    return '<div class="bagian"><h3 class="subjudul">Solusi Tunggal</h3><div class="daftar-solusi">' + cards + '</div></div>';
  }

  function renderHasil() {
    var paket = state.hasilTerakhir;
    if (!paket) return;
    state.obeData = null;
    var area = $('area-hasil');

    if (paket.jenis === 'rref') {
      var h = paket.data;
      setStatus('Rank ' + h.rank + ' · ' + h.langkah.length + ' langkah', 'ok');
      var items = susunLangkah(h.matriksAwal, h.langkahEB || [], h.langkahEBT || [], '');
      area.innerHTML =
        '<div class="ringkasan">' +
          '<div><span>Ordo:</span><strong>' + h.matriksAwal.length + '×' + h.matriksAwal[0].length + '</strong></div>' +
          '<div><span>Rank:</span><strong>' + h.rank + '</strong></div>' +
          '<div><span>Pivot kolom:</span><strong>' + (h.kolomPivot.length ? h.kolomPivot.map(function (k) { return k + 1; }).join(', ') : '-') + '</strong></div>' +
        '</div>' +
        '<div class="bagian"><h3 class="subjudul">Hasil Akhir (EBT)</h3><div class="wadah-matriks">' + htmlMatriks(h.hasil) + '</div></div>' +
        htmlBlokOBE('Langkah OBE', h.matriksAwal, items, -1);
    } else if (paket.jenis === 'det') {
      var d = paket.data;
      var valStr = d.nilai.tampil(state.format);
      var altStr = state.format === 'pecahan' && d.nilai.q !== 1n ? '≈ ' + d.nilai.keDesimal(4) : (state.format === 'desimal' && d.nilai.q !== 1n ? '(eksak: ' + d.nilai.keString() + ')' : '');
      setStatus(d.singular ? 'Singular' : 'Non-singular', d.singular ? 'peringatan' : 'ok');

      var rincian = '';
      if (d.metode === 'reduksi') {
        var diagStr = d.diagonal.map(function (x) { return x.tampil(state.format); }).join(' × ');
        var itemsDet = susunLangkah(d.matriksAwal, d.langkah, [], 'OBE');
        rincian =
          htmlBlokOBE('Langkah Reduksi Baris', d.matriksAwal, itemsDet, -1) +
          '<p class="rumus-baris">det(A) = (−1)<sup>' + d.jumlahTukar + '</sup> × (' + diagStr + ') = <strong>' + esc(valStr) + '</strong></p>';
      } else {
        if (d.rincian.length === 0) {
          rincian = (function (M) {
            var f = function (x) { var t = x.tampil(state.format); return esc(t.charAt(0) === '-' || t.charAt(0) === '−' ? '(' + t + ')' : t); };
            var rumus = M.length === 1 ? f(M[0][0]) : f(M[0][0]) + ' × ' + f(M[1][1]) + ' − ' + f(M[0][1]) + ' × ' + f(M[1][0]);
            return '<p class="rumus-baris">det(A) = ' + rumus + ' = <strong>' + esc(valStr) + '</strong></p>';
          })(d.matriksAwal);
        } else {
          var kofCards = d.rincian.map(function (r) {
            return (
              '<div class="item-kofaktor">' +
                '<div><strong>a<sub>' + r.i + r.j + '</sub> = ' + esc(r.elemen.tampil(state.format)) + '</strong></div>' +
                '<div class="item-kofaktor-baris"><span>M<sub>' + r.i + r.j + '</sub> =</span>' + htmlMatriks(r.minor, { kecil: true }) + '<span>= ' + esc(r.detMinor.tampil(state.format)) + '</span></div>' +
                '<div>C<sub>' + r.i + r.j + '</sub> = ' + r.tanda + '(' + esc(r.detMinor.tampil(state.format)) + ') = <strong>' + esc(r.kofaktor.tampil(state.format)) + '</strong></div>' +
                htmlAsalMinor(r.minor, '' + r.i + r.j) +
                '<div class="sumbangan"><span>a<sub>' + r.i + r.j + '</sub> × C<sub>' + r.i + r.j + '</sub></span>' + angka(r.elemen) + angka(r.kofaktor) + ' = <strong>' + esc(r.kontribusi.tampil(state.format)) + '</strong></div>' +
              '</div>'
            );
          }).join('');
          rincian =
            '<div class="bagian"><h3 class="subjudul">Ekspansi Kofaktor (' + (d.jenisEkspansi === 'baris' ? 'Baris' : 'Kolom') + ' ' + d.indeksEkspansi + ')</h3>' +
            '<div class="grid-kofaktor">' + kofCards + '</div>' +
            htmlJumlahKofaktor(d.rincian.map(function (r) {
              return { ij: '' + r.i + r.j, elemen: r.elemen, kofaktor: r.kofaktor };
            }), d.nilai) + '</div>';
        }
      }

      area.innerHTML =
        '<div class="det-hasil"><span>det(A) =</span><span class="det-nilai">' + esc(valStr) + '</span>' + (altStr ? '<span class="catatan">' + esc(altStr) + '</span>' : '') + '</div>' +
        '<p class="catatan">' + (d.singular ? 'Karena det(A) = 0, matriks singular dan tidak memiliki invers.' : 'Karena det(A) ≠ 0, matriks non-singular dan memiliki invers.') + '</p>' +
        rincian;
    } else if (paket.jenis === 'invers') {
      var inv = paket.data;
      var n = inv.matriksAwal.length;
      var itemsInv = susunLangkah(inv.augmentedAwal || inv.matriksAwal, inv.langkahEB || [], inv.langkahEBT || [], '');

      if (!inv.punyaInvers) {
        setStatus('Tidak memiliki invers', 'peringatan');
        area.innerHTML =
          '<div class="kotak-err">Tidak memiliki invers. ' + esc(inv.alasan) + ' (Rank ' + inv.rank + '/' + n + ', det = ' + esc(inv.determinan.tampil(state.format)) + ').</div>' +
          htmlBlokOBE('Langkah OBE [A | I]', inv.augmentedAwal || inv.matriksAwal, itemsInv, n);
      } else {
        setStatus('Invers ditemukan', 'ok');
        area.innerHTML =
          '<div class="ringkasan"><div><span>Metode</span><strong>Gauss-Jordan</strong></div><div><span>Ordo</span><strong>' + n + '×' + n + '</strong></div><div><span>det(A)</span><strong>' + esc(inv.determinan.tampil(state.format)) + '</strong></div><div><span>Cek A·A⁻¹</span><strong>' + (inv.verifikasiValid ? 'Valid (= I)' : 'Cek lagi') + '</strong></div></div>' +
          '<div class="bagian"><h3 class="subjudul">Matriks Invers (A<sup>−1</sup>)</h3><div class="wadah-matriks">' + htmlMatriks(inv.invers) + '</div></div>' +
          htmlBlokOBE('Langkah OBE [A | I]', inv.augmentedAwal || inv.matriksAwal, itemsInv, n) +
          '<details class="lipat"><summary>Lihat verifikasi A × A⁻¹ = I</summary><div class="lipat-isi">' + htmlMatriks(inv.verifikasi, { kecil: true }) + '</div></details>';
      }
    } else if (paket.jenis === 'spl') {
      var s = paket.data;
      var jVar = s.variabel.length;

      if (s.metode === 'cramer' && !s.dapatDihitung) {
        setStatus('Tidak memenuhi syarat', 'peringatan');
        area.innerHTML = '<div class="kotak-err"><strong>SPL ini tidak dapat diselesaikan dengan metode Cramer.</strong><br>' + esc(s.alasan) + '<br>' + esc(s.saran) + '</div>';
        return;
      }

      if (s.metode === 'cramer') {
        setStatus('Solusi tunggal', 'ok');
        var cramerCards = s.daftarAj.map(function (it) {
          return (
            '<div class="kartu-cramer">' +
              '<div><strong>A<sub>' + it.indeks + '</sub></strong> (kolom ' + it.indeks + ' diganti b)</div>' +
              htmlMatriks(it.matriks, { kecil: true }) +
              '<div>|A<sub>' + it.indeks + '</sub>| = <strong>' + esc(it.detAj.tampil(state.format)) + '</strong></div>' +
              '<div>' + formatVar(it.variabel) + ' = ' + esc(it.detAj.tampil(state.format)) + '/' + esc(s.detA.tampil(state.format)) + ' = <strong>' + esc(it.nilai.tampil(state.format)) + '</strong></div>' +
            '</div>'
          );
        }).join('');
        area.innerHTML =
          '<div class="ringkasan"><div><span>Status:</span><strong>Konsisten</strong></div><div><span>Metode:</span><strong>Cramer</strong></div><div><span>det(A):</span><strong>' + esc(s.detA.tampil(state.format)) + '</strong></div></div>' +
          htmlSolusiTunggal(s) +
          '<div class="bagian"><h3 class="subjudul">Matriks A<sub>j</sub></h3><div class="baris-cramer">' + cramerCards + '</div></div>' +
          htmlVerifSPL(s.verifikasi);
        return;
      }

      var itemsSPL = susunLangkah(s.augmentedAwal || s.matriksAwal, s.langkahEB || [], s.langkahEBT || [], '');

      if (!s.konsisten) {
        setStatus('Inkonsisten', 'peringatan');
        area.innerHTML =
          '<div class="kotak-err"><strong>SPL inkonsisten sehingga tidak memiliki solusi.</strong><br>' + esc(s.pesan) + '</div>' +
          '<div class="bagian"><h3 class="subjudul">Matriks Hasil</h3><div class="wadah-matriks">' + htmlMatriks(s.hasilRREF, { pemisahKolom: jVar, barisKontradiksi: s.barisKontradiksi }) + '</div></div>' +
          htmlBlokOBE('Langkah OBE', s.augmentedAwal || s.matriksAwal, itemsSPL, jVar);
        pasangEventOBE();
        if (window.UI) {
          UI.hiasTukarBaris();
          UI.sesuaikanTabel();
        }
        return;
      }

      if (s.status === 'tunggal') {
        setStatus('Solusi tunggal', 'ok');
        area.innerHTML =
          '<div class="ringkasan"><div><span>Status:</span><strong>Konsisten</strong></div><div><span>Metode:</span><strong>Gauss-Jordan</strong></div><div><span>Rank:</span><strong>' + s.rank + '</strong></div></div>' +
          htmlSolusiTunggal(s) +
          htmlVerifSPL(s.verifikasi) +
          '<div class="bagian"><h3 class="subjudul">Matriks Akhir</h3><div class="wadah-matriks">' + htmlMatriks(s.hasilRREF, { pemisahKolom: jVar }) + '</div></div>' +
          htmlBlokOBE('Langkah OBE', s.augmentedAwal || s.matriksAwal, itemsSPL, jVar);
      } else {
        setStatus('Tak hingga (' + s.parameter.length + ' param)', 'ok');
        var varCards = s.definisi.map(function (def) {
          var eks = Aljabar.susunEkspresiParametrik(def.konstanta, def.suku, state.format);
          return '<div class="kartu-var' + (def.bebas ? ' bebas' : '') + '">' + formatVar(def.variabel) + ' = <strong>' + esc(eks) + '</strong>' + (def.bebas ? ' <small>(bebas)</small>' : '') + '</div>';
        }).join('');

        var kolP = s.partikular.map(function (v) { return [v]; });
        var vecParts = s.parameter.map(function (p, i) {
          return '<span>+ ' + esc(p.nama) + '·</span>' + htmlMatriks(s.vektorParam[i].map(function (v) { return [v]; }), { kecil: true });
        }).join('');

        var inpParam = s.parameter.map(function (p) {
          return '<label>' + esc(p.nama) + ' = <input type="text" class="input-uji-param" inputmode="decimal" pattern="[0-9.\\/\\-]*" value="1"></label>';
        }).join('');

        area.innerHTML =
          '<div class="ringkasan"><div><span>Status:</span><strong>Konsisten (tak hingga)</strong></div><div><span>Rank:</span><strong>' + s.rank + '</strong></div></div>' +
          '<div class="bagian"><h3 class="subjudul">Solusi Umum Parametrik</h3><div class="daftar-solusi">' + varCards + '</div><div class="kotak-vektor"><div class="ekspresi-persamaan"><span><strong>x</strong> =</span>' + htmlMatriks(kolP, { kecil: true }) + vecParts + '</div></div></div>' +
          '<div class="kotak-verif"><strong>Uji Nilai Parameter</strong><div class="uji-param-baris">' + inpParam + '<button type="button" class="btn-biasa" id="btn-uji-param">Uji</button></div><div id="hasil-uji-param"></div></div>' +
          '<div class="bagian"><h3 class="subjudul">Matriks Akhir</h3><div class="wadah-matriks">' + htmlMatriks(s.hasilRREF, { pemisahKolom: jVar }) + '</div></div>' +
          htmlBlokOBE('Langkah OBE', s.augmentedAwal || s.matriksAwal, itemsSPL, jVar);

        var cekParam = function () {
          var box = $('hasil-uji-param');
          try {
            var vals = [];
            var pairTxt = [];
            document.querySelectorAll('.input-uji-param').forEach(function (inp, idx) {
              var v = Pecahan.dariInput(inp.value);
              vals.push(v);
              pairTxt.push(esc(s.parameter[idx].nama) + ' = ' + esc(v.tampil(state.format)));
            });
            var x = s.partikular.slice();
            for (var j = 0; j < s.parameter.length; j++) {
              for (var i = 0; i < jVar; i++) {
                x[i] = x[i].tambah(vals[j].kali(s.vektorParam[j][i]));
              }
            }

            // chip nilai x yang didapat dari parameter yang dimasukkan
            var chipX = x.map(function (val, i) {
              return '<span class="uji-chip">' + formatVar(s.variabel[i]) + ' = <strong>' + esc(val.tampil(state.format)) + '</strong></span>';
            }).join('');

            var semuaCocok = true;
            var li = s.matriksAwal.map(function (baris, r) {
              var kiri = Pecahan.NOL;
              var suku = [];
              for (var c = 0; c < jVar; c++) {
                var koef = baris[c];
                kiri = kiri.tambah(koef.kali(x[c]));
                if (!koef.adalahNol()) {
                  var kStr = koef.tampil(state.format);
                  var xStr = x[c].tampil(state.format);
                  if (suku.length === 0) {
                    suku.push(esc(kStr) + '(' + esc(xStr) + ')');
                  } else if (koef.adalahNegatif()) {
                    suku.push('− ' + esc(koef.negasi().tampil(state.format)) + '(' + esc(xStr) + ')');
                  } else {
                    suku.push('+ ' + esc(kStr) + '(' + esc(xStr) + ')');
                  }
                }
              }
              var kanan = baris[jVar];
              var ok = kiri.samaDengan(kanan);
              if (!ok) semuaCocok = false;
              var eksp = suku.length ? suku.join(' ') : '0';
              return '<li class="' + (ok ? 'uji-ok' : 'uji-beda') + '">' +
                '<span class="uji-pers">Pers ' + (r + 1) + ':</span> ' +
                '<span class="uji-eksp">' + eksp + '</span> = ' +
                '<strong>' + esc(kiri.tampil(state.format)) + '</strong> ' +
                '(target ' + esc(kanan.tampil(state.format)) + ') ' +
                '<span class="uji-stat">' + (ok ? '✓ cocok' : '✗ beda') + '</span>' +
              '</li>';
            }).join('');

            box.innerHTML =
              '<div class="uji-hasil-atas">' +
                '<span class="uji-ringkas">Untuk ' + pairTxt.join(', ') + ':</span>' +
                '<span class="badge ' + (semuaCocok ? 'ok' : 'peringatan') + '">' + (semuaCocok ? 'Semua cocok ✓' : 'Ada yang beda') + '</span>' +
              '</div>' +
              '<div class="uji-chips">' + chipX + '</div>' +
              '<ul class="daftar-verif uji-daftar">' + li + '</ul>';
            var btnUji = $('btn-uji-param');
            if (btnUji) {
              clearTimeout(btnUji._t);
              btnUji.textContent = 'Sudah diuji ✓';
              btnUji._t = setTimeout(function () { btnUji.textContent = 'Uji'; }, 1200);
            }
          } catch (err) {
            box.innerHTML = '<p style="color:#8d1f1f;margin:8px 0 0;">' + esc(err.message) + '</p>';
          }
        };
        $('btn-uji-param').addEventListener('click', cekParam);
        document.querySelectorAll('.input-uji-param').forEach(function (inp) {
          inp.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') cekParam();
          });
        });
        cekParam();
      }
    }

    pasangEventOBE();
    if (window.UI) {
      UI.hiasTukarBaris();
      UI.sesuaikanTabel();
    }
  }

  function hitung() {
    sembunyikanErr();
    state.obeIndex = 0;
    try {
      if (state.tab === 'rref') {
        state.hasilTerakhir = { jenis: 'rref', data: Aljabar.hitungRREF(bacaMatriks()) };
      } else if (state.tab === 'det') {
        var M = bacaMatriks();
        var dataDet = $('pilih-metode-det').value === 'kofaktor'
          ? Aljabar.determinanKofaktor(M, {
              jenis: $('pilih-kof-jenis').value,
              indeks: Number($('pilih-kof-indeks').value) || 0,
            })
          : Aljabar.determinanReduksiBaris(M);
        state.hasilTerakhir = { jenis: 'det', data: dataDet };
      } else if (state.tab === 'invers') {
        state.hasilTerakhir = { jenis: 'invers', data: Aljabar.hitungInvers(bacaMatriks()) };
      } else if (state.tab === 'spl') {
        var aug = bacaMatriks();
        var dataSpl = $('pilih-metode-spl').value === 'cramer'
          ? Aljabar.selesaikanSPLCramer(aug)
          : Aljabar.selesaikanSPL(aug);
        state.hasilTerakhir = { jenis: 'spl', data: dataSpl };
      }
      renderHasil();
    } catch (err) {
      tampilkanErr(err.message);
      setStatus('Ada kesalahan input', 'peringatan');
    }
  }

  document.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () { pindahTab(b.dataset.tab); });
  });

  document.querySelectorAll('.fmt-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      state.format = b.dataset.format;
      document.querySelectorAll('.fmt-btn').forEach(function (x) {
        x.classList.toggle('aktif', x.dataset.format === state.format);
      });
      renderHasil();
    });
  });

  $('pilih-baris').addEventListener('change', function () {
    var lama = ambilIsianMentah();
    state.baris = Number($('pilih-baris').value);
    if (state.tab === 'det' || state.tab === 'invers') {
      state.kolom = state.baris;
      $('pilih-kolom').value = String(state.baris);
      if (state.tab === 'det') isiOpsiKofaktor();
    }
    renderGridInput(lama);
  });

  $('pilih-kolom').addEventListener('change', function () {
    var lama = ambilIsianMentah();
    state.kolom = Number($('pilih-kolom').value);
    renderGridInput(lama);
  });

  $('pilih-pers').addEventListener('change', function () {
    var lama = ambilIsianMentah();
    state.pers = Number($('pilih-pers').value);
    renderGridInput(lama);
  });

  $('pilih-var').addEventListener('change', function () {
    var lama = ambilIsianMentah();
    state.jumlahVar = Number($('pilih-var').value);
    renderGridInput(lama);
  });

  $('pilih-metode-det').addEventListener('change', function () { aturKontrolDet(); kosongkanHasil(); });
  $('pilih-kof-jenis').addEventListener('change', kosongkanHasil);
  $('pilih-kof-indeks').addEventListener('change', kosongkanHasil);
  $('pilih-metode-spl').addEventListener('change', kosongkanHasil);

  $('pilih-preset').addEventListener('change', function () {
    pakaiPreset(Number($('pilih-preset').value));
    kosongkanHasil();
  });

  document.querySelectorAll('.btn-simbol').forEach(function (btn) {
    btn.addEventListener('pointerdown', function (ev) { ev.preventDefault(); });
    btn.addEventListener('click', function () {
      var target = selAktif || $('wadah-grid').querySelector('.sel-input');
      if (!target) return;
      var s = btn.dataset.sisip;
      if (s === 'hapus') {
        target.value = '';
      } else if (s === '-') {
        if (target.value === '0') target.value = '';
        target.value = target.value.startsWith('-') ? target.value.slice(1) : '-' + target.value;
      } else {
        if (target.value === '0' && s === '0') return;
        target.value += s;
      }
      target.focus();
    });
  });

  $('btn-hitung').addEventListener('click', hitung);

  $('btn-bersih').addEventListener('click', function () {
    sembunyikanErr();
    $('wadah-grid').querySelectorAll('.sel-input').forEach(function (inp) { inp.value = ''; });
  });

  $('btn-identitas').addEventListener('click', function () {
    sembunyikanErr();
    $('wadah-grid').querySelectorAll('.sel-input').forEach(function (inp) {
      inp.value = inp.dataset.baris === inp.dataset.kolom ? '1' : '0';
    });
  });

  document.addEventListener('keydown', function (ev) {
    if (state.obeMode !== 'step' || !state.obeData) return;
    var tag = (ev.target && ev.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (ev.key === 'ArrowRight' && state.obeIndex < state.obeData.items.length - 1) {
      state.obeIndex++;
      refreshOBE();
    } else if (ev.key === 'ArrowLeft' && state.obeIndex > 0) {
      state.obeIndex--;
      refreshOBE();
    }
  });

  pindahTab('rref');
})();
