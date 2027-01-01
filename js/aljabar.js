(function (global) {
  const {
    salinMatriks,
    tukarBaris,
    kalikanBaris,
    tambahKelipatanBaris,
    buatMatriksIdentitas,
    kaliMatriks,
    adalahIdentitas,
  } = global.OBE;

  function buatLangkah(tahap, keterangan, jenis, barisOperasi, sorotBaris, pivot, M) {
    return { tahap, keterangan, jenis, barisOperasi, sorotBaris, pivot, matriks: salinMatriks(M) };
  }

  // EB dulu (1 utama, nol bawah), baru nolin atasnya
  function hitungRREF(matriksAwal, batasKolomPivot = null) {
    const M = salinMatriks(matriksAwal);
    const jumlahBaris = M.length;
    const jumlahKolom = M[0].length;
    const maksKolom = batasKolomPivot === null ? jumlahKolom : batasKolomPivot;

    const langkahEB = [];
    const langkahEBT = [];
    const kolomPivot = [];
    const posisiPivot = [];
    let barisPivot = 0;
    let jumlahTukar = 0;

    for (let kol = 0; kol < maksKolom && barisPivot < jumlahBaris; kol++) {
      let kandidat = -1;
      for (let b = barisPivot; b < jumlahBaris; b++) {
        if (!M[b][kol].adalahNol()) {
          kandidat = b;
          break;
        }
      }

      if (kandidat === -1) continue;

      if (kandidat !== barisPivot) {
        const ket = tukarBaris(M, barisPivot, kandidat);
        jumlahTukar++;
        langkahEB.push(buatLangkah('EB', ket, 'tukar', barisPivot, [barisPivot, kandidat], [barisPivot, kol], M));
      }

      const nilaiPivot = M[barisPivot][kol];
      if (!nilaiPivot.adalahSatu()) {
        const faktor = nilaiPivot.kebalikan();
        const ket = kalikanBaris(M, barisPivot, faktor);
        langkahEB.push(buatLangkah('EB', ket, 'skala', barisPivot, [barisPivot], [barisPivot, kol], M));
      }

      for (let b = barisPivot + 1; b < jumlahBaris; b++) {
        if (!M[b][kol].adalahNol()) {
          const faktorEliminasi = M[b][kol].negasi();
          const ket = tambahKelipatanBaris(M, b, barisPivot, faktorEliminasi);
          langkahEB.push(buatLangkah('EB', ket, 'eliminasi', b, [b], [barisPivot, kol], M));
        }
      }

      kolomPivot.push(kol);
      posisiPivot.push({ baris: barisPivot, kolom: kol });
      barisPivot++;
    }

    const hasilEB = salinMatriks(M);

    for (let i = 0; i < posisiPivot.length; i++) {
      const { baris: bp, kolom: kp } = posisiPivot[i];
      for (let b = 0; b < bp; b++) {
        if (!M[b][kp].adalahNol()) {
          const faktorEliminasi = M[b][kp].negasi();
          const ket = tambahKelipatanBaris(M, b, bp, faktorEliminasi);
          langkahEBT.push(buatLangkah('EBT', ket, 'eliminasi', b, [b], [bp, kp], M));
        }
      }
    }

    return {
      matriksAwal: salinMatriks(matriksAwal),
      hasilEB,
      hasil: M,
      langkahEB,
      langkahEBT,
      langkah: [...langkahEB, ...langkahEBT],
      kolomPivot,
      posisiPivot,
      rank: kolomPivot.length,
      jumlahTukar,
    };
  }

  function determinanReduksiBaris(matriksAwal) {
    const n = matriksAwal.length;
    if (n === 0 || matriksAwal[0].length !== n) {
      throw new Error('Determinan hanya dapat dihitung untuk matriks persegi.');
    }

    const M = salinMatriks(matriksAwal);
    const langkah = [];
    let jumlahTukar = 0;
    let singular = false;

    for (let kol = 0; kol < n; kol++) {
      let kandidat = -1;
      for (let b = kol; b < n; b++) {
        if (!M[b][kol].adalahNol()) {
          kandidat = b;
          break;
        }
      }

      if (kandidat === -1) {
        singular = true;
        break;
      }

      if (kandidat !== kol) {
        const ket = tukarBaris(M, kol, kandidat);
        jumlahTukar++;
        langkah.push(buatLangkah('EB', ket, 'tukar', kol, [kol, kandidat], [kol, kol], M));
      }

      const pivot = M[kol][kol];
      for (let b = kol + 1; b < n; b++) {
        if (!M[b][kol].adalahNol()) {
          const faktor = M[b][kol].bagi(pivot).negasi();
          const ket = tambahKelipatanBaris(M, b, kol, faktor);
          langkah.push(buatLangkah('EB', ket, 'eliminasi', b, [b], [kol, kol], M));
        }
      }
    }

    const diagonal = [];
    let hasil = Pecahan.SATU;
    if (singular) {
      hasil = Pecahan.NOL;
      for (let i = 0; i < n; i++) diagonal.push(M[i][i]);
    } else {
      for (let i = 0; i < n; i++) {
        diagonal.push(M[i][i]);
        hasil = hasil.kali(M[i][i]);
      }
      if (jumlahTukar % 2 === 1) {
        hasil = hasil.negasi();
      }
    }

    return {
      metode: 'reduksi',
      matriksAwal: salinMatriks(matriksAwal),
      matriksSegitiga: M,
      diagonal,
      jumlahTukar,
      singular,
      nilai: hasil,
      langkah,
    };
  }

  function buatMinor(M, barisHapus, kolomHapus) {
    const hasil = [];
    for (let i = 0; i < M.length; i++) {
      if (i === barisHapus) continue;
      const baris = [];
      for (let j = 0; j < M.length; j++) {
        if (j === kolomHapus) continue;
        baris.push(M[i][j]);
      }
      hasil.push(baris);
    }
    return hasil;
  }

  function detKofaktorRekursif(M) {
    const n = M.length;
    if (n === 1) return M[0][0];
    if (n === 2) {
      return M[0][0].kali(M[1][1]).kurang(M[0][1].kali(M[1][0]));
    }
    let total = Pecahan.NOL;
    for (let j = 0; j < n; j++) {
      if (M[0][j].adalahNol()) continue;
      const tanda = j % 2 === 0 ? Pecahan.SATU : Pecahan.MIN_SATU;
      const minor = buatMinor(M, 0, j);
      const subDet = detKofaktorRekursif(minor);
      total = total.tambah(tanda.kali(M[0][j]).kali(subDet));
    }
    return total;
  }

  function determinanKofaktor(matriksAwal, opsi = { jenis: 'baris', indeks: 0 }) {
    const n = matriksAwal.length;
    if (n === 0 || matriksAwal[0].length !== n) {
      throw new Error('Determinan hanya dapat dihitung untuk matriks persegi.');
    }

    const jenis = opsi.jenis === 'kolom' ? 'kolom' : 'baris';
    const indeks = Math.max(0, Math.min(n - 1, Number(opsi.indeks) || 0));

    const rincian = [];
    let total = Pecahan.NOL;

    if (n === 1) {
      total = matriksAwal[0][0];
    } else if (n === 2) {
      total = matriksAwal[0][0]
        .kali(matriksAwal[1][1])
        .kurang(matriksAwal[0][1].kali(matriksAwal[1][0]));
    } else {
      for (let k = 0; k < n; k++) {
        const i = jenis === 'baris' ? indeks : k;
        const j = jenis === 'baris' ? k : indeks;
        const tandaPositif = (i + j) % 2 === 0;
        const tanda = tandaPositif ? Pecahan.SATU : Pecahan.MIN_SATU;
        const elemen = matriksAwal[i][j];
        const minor = buatMinor(matriksAwal, i, j);
        const detMinor = detKofaktorRekursif(minor);
        const kofaktor = tanda.kali(detMinor);
        const kontribusi = elemen.kali(kofaktor);
        total = total.tambah(kontribusi);

        rincian.push({
          i: i + 1,
          j: j + 1,
          tandaPositif,
          tanda: tandaPositif ? '+' : '−',
          elemen,
          minor,
          detMinor,
          kofaktor,
          kontribusi,
        });
      }
    }

    return {
      metode: 'kofaktor',
      jenisEkspansi: jenis,
      indeksEkspansi: indeks + 1,
      matriksAwal: salinMatriks(matriksAwal),
      nilai: total,
      singular: total.adalahNol(),
      rincian,
    };
  }

  function hitungInvers(matriksAwal) {
    const n = matriksAwal.length;
    if (n === 0 || matriksAwal[0].length !== n) {
      throw new Error('Invers hanya dapat ditentukan untuk matriks persegi.');
    }

    const infoDet = determinanReduksiBaris(matriksAwal);
    const I = buatMatriksIdentitas(n);
    const augmented = matriksAwal.map((baris, idx) => [...baris, ...I[idx]]);
    const rref = hitungRREF(augmented, n);

    const kiri = rref.hasil.map((baris) => baris.slice(0, n));
    const kanan = rref.hasil.map((baris) => baris.slice(n));

    if (!adalahIdentitas(kiri)) {
      return {
        metode: 'gauss-jordan',
        punyaInvers: false,
        alasan:
          'Determinan bernilai 0 (singular), sehingga sisi kiri [A | I] tidak dapat menjadi matriks identitas.',
        determinan: infoDet.nilai,
        matriksAwal: salinMatriks(matriksAwal),
        augmentedAwal: augmented,
        hasilEB: rref.hasilEB,
        augmentedAkhir: rref.hasil,
        langkahEB: rref.langkahEB,
        langkahEBT: rref.langkahEBT,
        langkah: rref.langkah,
        rank: rref.rank,
      };
    }

    const verifikasi = kaliMatriks(matriksAwal, kanan);

    return {
      metode: 'gauss-jordan',
      punyaInvers: true,
      determinan: infoDet.nilai,
      matriksAwal: salinMatriks(matriksAwal),
      invers: kanan,
      augmentedAwal: augmented,
      hasilEB: rref.hasilEB,
      augmentedAkhir: rref.hasil,
      langkahEB: rref.langkahEB,
      langkahEBT: rref.langkahEBT,
      langkah: rref.langkah,
      rank: rref.rank,
      verifikasi,
      verifikasiValid: adalahIdentitas(verifikasi),
    };
  }

  // var bebas = parameter
  function susunEkspresiParametrik(konstanta, sukuParameter, mode = 'pecahan') {
    const bagian = [];

    if (!konstanta.adalahNol() || sukuParameter.length === 0) {
      bagian.push(konstanta.tampil(mode));
    }

    sukuParameter.forEach((suku) => {
      const k = suku.koef;
      if (k.adalahNol()) return;

      const neg = k.adalahNegatif();
      const absK = k.mutlak();
      const angka = absK.adalahSatu() ? '' : absK.tampil(mode);

      if (bagian.length === 0) {
        bagian.push(`${neg ? '−' : ''}${angka}${suku.param}`);
      } else {
        bagian.push(`${neg ? ' − ' : ' + '}${angka}${suku.param}`);
      }
    });

    return bagian.length === 0 ? '0' : bagian.join('');
  }

  function cekInkonsisten(H, jumlahVar) {
    for (let b = 0; b < H.length; b++) {
      let semuaNol = true;
      for (let k = 0; k < jumlahVar; k++) {
        if (!H[b][k].adalahNol()) {
          semuaNol = false;
          break;
        }
      }
      if (semuaNol && !H[b][jumlahVar].adalahNol()) {
        return { baris: b, nilai: H[b][jumlahVar] };
      }
    }
    return null;
  }

  function analisisDariEBT(matriksAug, rref, variabel) {
    const jumlahVar = variabel.length;
    const H = rref.hasil;

    const kontra = cekInkonsisten(H, jumlahVar);
    if (kontra) {
      return {
        konsisten: false,
        status: 'inkonsisten',
        variabel,
        matriksAwal: salinMatriks(matriksAug),
        hasilEB: rref.hasilEB,
        hasilRREF: H,
        langkahEB: rref.langkahEB,
        langkahEBT: rref.langkahEBT,
        langkah: rref.langkah,
        kolomPivot: rref.kolomPivot,
        rank: rref.rank,
        barisKontradiksi: kontra.baris,
        nilaiKontradiksi: kontra.nilai,
        pesan: `Pada baris ${kontra.baris + 1} hasil reduksi menjadi 0 = ${kontra.nilai.keString()}.`,
      };
    }

    const setPivot = new Set(rref.kolomPivot);
    const kolomBebas = [];
    for (let k = 0; k < jumlahVar; k++) {
      if (!setPivot.has(k)) kolomBebas.push(k);
    }

    if (kolomBebas.length === 0) {
      const nilai = Array(jumlahVar).fill(Pecahan.NOL);
      rref.kolomPivot.forEach((kol, idxBaris) => {
        nilai[kol] = H[idxBaris][jumlahVar];
      });

      const verifikasi = matriksAug.map((baris, idx) => {
        let kiri = Pecahan.NOL;
        for (let k = 0; k < jumlahVar; k++) {
          kiri = kiri.tambah(baris[k].kali(nilai[k]));
        }
        const kanan = baris[jumlahVar];
        return { persamaan: idx + 1, kiri, kanan, cocok: kiri.samaDengan(kanan) };
      });

      return {
        konsisten: true,
        status: 'tunggal',
        variabel,
        matriksAwal: salinMatriks(matriksAug),
        hasilEB: rref.hasilEB,
        hasilRREF: H,
        langkahEB: rref.langkahEB,
        langkahEBT: rref.langkahEBT,
        langkah: rref.langkah,
        kolomPivot: rref.kolomPivot,
        kolomBebas: [],
        rank: rref.rank,
        nilai,
        verifikasi,
      };
    }

    const namaParamPool = ['t', 's', 'r', 'u', 'v'];
    const parameter = kolomBebas.map((kol, idx) => ({
      nama: namaParamPool[idx] || `t${idx + 1}`,
      kolom: kol,
      variabel: variabel[kol],
    }));

    const partikular = Array(jumlahVar).fill(Pecahan.NOL);
    const vektorParam = parameter.map(() => Array(jumlahVar).fill(Pecahan.NOL));
    const definisi = [];

    for (let k = 0; k < jumlahVar; k++) {
      const idxBarisPivot = rref.kolomPivot.indexOf(k);
      if (idxBarisPivot === -1) {
        const pIdx = kolomBebas.indexOf(k);
        vektorParam[pIdx][k] = Pecahan.SATU;
        definisi.push({
          variabel: variabel[k],
          bebas: true,
          konstanta: Pecahan.NOL,
          suku: [{ param: parameter[pIdx].nama, koef: Pecahan.SATU }],
        });
      } else {
        const konst = H[idxBarisPivot][jumlahVar];
        partikular[k] = konst;
        const suku = [];
        kolomBebas.forEach((kb, pIdx) => {
          const koef = H[idxBarisPivot][kb].negasi();
          vektorParam[pIdx][k] = koef;
          if (!koef.adalahNol()) {
            suku.push({ param: parameter[pIdx].nama, koef });
          }
        });
        definisi.push({
          variabel: variabel[k],
          bebas: false,
          konstanta: konst,
          suku,
        });
      }
    }

    return {
      konsisten: true,
      status: 'parametrik',
      variabel,
      parameter,
      partikular,
      vektorParam,
      definisi,
      matriksAwal: salinMatriks(matriksAug),
      hasilEB: rref.hasilEB,
      hasilRREF: H,
      langkahEB: rref.langkahEB,
      langkahEBT: rref.langkahEBT,
      langkah: rref.langkah,
      kolomPivot: rref.kolomPivot,
      kolomBebas,
      rank: rref.rank,
      susunEkspresiParametrik,
    };
  }

  function selesaikanSPL(matriksAug, namaVariabel = null) {
    const jumlahPers = matriksAug.length;
    const jumlahVar = matriksAug[0].length - 1;
    if (jumlahPers < 1 || jumlahVar < 1) {
      throw new Error('SPL harus memiliki minimal 1 persamaan dan 1 variabel.');
    }

    const variabel =
      namaVariabel && namaVariabel.length === jumlahVar
        ? namaVariabel
        : Array.from({ length: jumlahVar }, (_, i) => `x${i + 1}`);

    const rref = hitungRREF(matriksAug, jumlahVar);
    return {
      metode: 'gauss-jordan',
      ...analisisDariEBT(matriksAug, rref, variabel),
    };
  }

  // buat cramer: A harus persegi & det != 0
  function validasiPersegiNonSingular(matriksAug) {
    const jumlahPers = matriksAug.length;
    const jumlahVar = matriksAug[0].length - 1;
    if (jumlahPers !== jumlahVar) {
      return {
        bisa: false,
        alasan: `Matriks koefisien tidak persegi (${jumlahPers} persamaan dan ${jumlahVar} variabel).`,
        saran: 'Gunakan metode Gauss-Jordan.',
      };
    }

    const A = matriksAug.map((baris) => baris.slice(0, jumlahVar));
    const infoDet = determinanReduksiBaris(A);
    if (infoDet.singular) {
      return {
        bisa: false,
        determinan: infoDet.nilai,
        alasan: 'Determinan matriks koefisien bernilai 0 (singular).',
        saran: 'Gunakan Gauss-Jordan untuk memeriksa apakah solusinya tak hingga atau tidak ada.',
      };
    }

    return { bisa: true, A, infoDet };
  }

  function selesaikanSPLCramer(matriksAug, namaVariabel = null) {
    const jumlahPers = matriksAug.length;
    const jumlahVar = matriksAug[0].length - 1;
    const variabel =
      namaVariabel && namaVariabel.length === jumlahVar
        ? namaVariabel
        : Array.from({ length: jumlahVar }, (_, i) => `x${i + 1}`);

    const cek = validasiPersegiNonSingular(matriksAug);
    if (!cek.bisa) {
      return {
        metode: 'cramer',
        dapatDihitung: false,
        variabel,
        matriksAwal: salinMatriks(matriksAug),
        alasan: cek.alasan,
        saran: cek.saran,
        determinan: cek.determinan || null,
      };
    }

    const A = cek.A;
    const detA = cek.infoDet.nilai;
    const bKolom = matriksAug.map((baris) => baris[jumlahVar]);

    const daftarAj = [];
    const nilai = [];

    for (let j = 0; j < jumlahVar; j++) {
      const Aj = salinMatriks(A);
      for (let i = 0; i < jumlahVar; i++) {
        Aj[i][j] = bKolom[i];
      }
      const detAj = determinanReduksiBaris(Aj).nilai;
      const xj = detAj.bagi(detA);
      daftarAj.push({
        indeks: j + 1,
        variabel: variabel[j],
        matriks: Aj,
        detAj,
        nilai: xj,
      });
      nilai.push(xj);
    }

    const verifikasi = matriksAug.map((baris, idx) => {
      let kiri = Pecahan.NOL;
      for (let k = 0; k < jumlahVar; k++) {
        kiri = kiri.tambah(baris[k].kali(nilai[k]));
      }
      const kanan = baris[jumlahVar];
      return { persamaan: idx + 1, kiri, kanan, cocok: kiri.samaDengan(kanan) };
    });

    return {
      metode: 'cramer',
      dapatDihitung: true,
      konsisten: true,
      status: 'tunggal',
      variabel,
      matriksAwal: salinMatriks(matriksAug),
      A,
      detA,
      daftarAj,
      nilai,
      verifikasi,
    };
  }

  global.Aljabar = {
    hitungRREF,
    determinanReduksiBaris,
    determinanKofaktor,
    hitungInvers,
    selesaikanSPL,
    selesaikanSPLCramer,
    susunEkspresiParametrik,
  };
})(window);
