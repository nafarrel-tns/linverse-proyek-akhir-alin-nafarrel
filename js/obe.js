(function (global) {
  function salinMatriks(matriks) {
    return matriks.map((baris) => baris.map((sel) => sel));
  }

  function formatBaris(indeks) {
    return `b${indeks + 1}`;
  }

  function formatKoefPositif(k) {
    if (k.q === 1n) return k.p.toString();
    return `${k.p}/${k.q}`;
  }

  // 3 OBE, notasi b1 b2 kayak di kelas
  function tukarBaris(matriks, i, j) {
    const temp = matriks[i];
    matriks[i] = matriks[j];
    matriks[j] = temp;
    return `${formatBaris(i)} ↔ ${formatBaris(j)}`;
  }

  function kalikanBaris(matriks, i, k) {
    for (let c = 0; c < matriks[i].length; c++) {
      matriks[i][c] = matriks[i][c].kali(k);
    }

    const neg = k.adalahNegatif();
    const absK = k.mutlak();
    const bStr = formatBaris(i);

    if (absK.adalahSatu()) {
      return neg ? `−${bStr}` : bStr;
    }

    const koefStr = formatKoefPositif(absK);
    const tanda = neg ? '−' : '';
    return `${tanda}${koefStr} ${bStr}`;
  }

  function tambahKelipatanBaris(matriks, tujuan, sumber, k) {
    for (let c = 0; c < matriks[tujuan].length; c++) {
      matriks[tujuan][c] = matriks[tujuan][c].tambah(k.kali(matriks[sumber][c]));
    }

    const neg = k.adalahNegatif();
    const absK = k.mutlak();
    const tanda = neg ? '−' : '';
    const sumberStr = formatBaris(sumber);
    const tujuanStr = formatBaris(tujuan);

    let sukuSumber;
    if (absK.adalahSatu()) {
      sukuSumber = `${tanda}${sumberStr}`;
    } else if (absK.q === 1n) {
      sukuSumber = `${tanda}${absK.p}${sumberStr}`;
    } else {
      sukuSumber = `${tanda}${absK.p}/${absK.q} ${sumberStr}`;
    }

    return `${sukuSumber} + ${tujuanStr}`;
  }

  function buatMatriksIdentitas(n) {
    const hasil = [];
    for (let i = 0; i < n; i++) {
      const baris = [];
      for (let j = 0; j < n; j++) {
        baris.push(i === j ? Pecahan.SATU : Pecahan.NOL);
      }
      hasil.push(baris);
    }
    return hasil;
  }

  function kaliMatriks(A, B) {
    const barisA = A.length;
    const kolomA = A[0].length;
    const kolomB = B[0].length;
    const hasil = [];

    for (let i = 0; i < barisA; i++) {
      const baris = [];
      for (let j = 0; j < kolomB; j++) {
        let jumlah = Pecahan.NOL;
        for (let k = 0; k < kolomA; k++) {
          jumlah = jumlah.tambah(A[i][k].kali(B[k][j]));
        }
        baris.push(jumlah);
      }
      hasil.push(baris);
    }
    return hasil;
  }

  function adalahIdentitas(matriks) {
    const n = matriks.length;
    if (n === 0 || matriks[0].length !== n) return false;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const harap = i === j ? Pecahan.SATU : Pecahan.NOL;
        if (!matriks[i][j].samaDengan(harap)) return false;
      }
    }
    return true;
  }

  global.OBE = {
    salinMatriks,
    tukarBaris,
    kalikanBaris,
    tambahKelipatanBaris,
    buatMatriksIdentitas,
    kaliMatriks,
    adalahIdentitas,
  };
})(window);
