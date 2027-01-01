(function (global) {
  function nilaiMutlak(n) {
    return n < 0n ? -n : n;
  }

  // buat nyederhanain
  function cariFPB(a, b) {
    let x = nilaiMutlak(a);
    let y = nilaiMutlak(b);
    while (y !== 0n) {
      const sisa = x % y;
      x = y;
      y = sisa;
    }
    return x === 0n ? 1n : x;
  }

  class Pecahan {
    constructor(pembilang, penyebut = 1n) {
      let p = BigInt(pembilang);
      let q = BigInt(penyebut);

      if (q === 0n) {
        throw new Error('Penyebut tidak boleh 0.');
      }

      if (p === 0n) {
        this.p = 0n;
        this.q = 1n;
        return;
      }

      if (q < 0n) {
        p = -p;
        q = -q;
      }

      const fpb = cariFPB(p, q);
      this.p = p / fpb;
      this.q = q / fpb;
    }

    // ubah desimal ke pecahan biar gak kena error float
    static dariInput(raw) {
      if (raw instanceof Pecahan) return raw;
      const teks = String(raw ?? '').trim().replace(/,/g, '.');
      if (teks === '') return Pecahan.NOL;

      if (teks.includes('/')) {
        const bagian = teks.split('/');
        if (bagian.length !== 2 || bagian[0].trim() === '' || bagian[1].trim() === '') {
          throw new Error(`Format pecahan tidak valid: "${raw}"`);
        }
        const atas = Pecahan.dariInput(bagian[0]);
        const bawah = Pecahan.dariInput(bagian[1]);
        if (bawah.adalahNol()) {
          throw new Error(`Pembagian dengan nol pada input: "${raw}"`);
        }
        return atas.bagi(bawah);
      }

      if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(teks)) {
        if (!teks.includes('.')) {
          return new Pecahan(BigInt(teks), 1n);
        }
        const negatif = teks.startsWith('-');
        const bersih = teks.replace(/^[+-]/, '');
        const [bulat, desimal = ''] = bersih.split('.');
        const skala = 10n ** BigInt(desimal.length);
        const gabungan = (bulat === '' ? '0' : bulat) + desimal;
        let pembilang = BigInt(gabungan);
        if (negatif) pembilang = -pembilang;
        return new Pecahan(pembilang, skala);
      }

      throw new Error(`Nilai tidak dikenali: "${raw}". Gunakan angka bulat, desimal, atau pecahan a/b.`);
    }

    adalahNol() {
      return this.p === 0n;
    }

    adalahSatu() {
      return this.p === 1n && this.q === 1n;
    }

    adalahNegatif() {
      return this.p < 0n;
    }

    samaDengan(lain) {
      return this.p === lain.p && this.q === lain.q;
    }

    negasi() {
      return new Pecahan(-this.p, this.q);
    }

    mutlak() {
      return new Pecahan(nilaiMutlak(this.p), this.q);
    }

    tambah(lain) {
      return new Pecahan(this.p * lain.q + lain.p * this.q, this.q * lain.q);
    }

    kurang(lain) {
      return new Pecahan(this.p * lain.q - lain.p * this.q, this.q * lain.q);
    }

    kali(lain) {
      return new Pecahan(this.p * lain.p, this.q * lain.q);
    }

    bagi(lain) {
      if (lain.adalahNol()) {
        throw new Error('Tidak dapat membagi dengan nol.');
      }
      return new Pecahan(this.p * lain.q, this.q * lain.p);
    }

    kebalikan() {
      if (this.adalahNol()) {
        throw new Error('Bilangan nol tidak memiliki kebalikan.');
      }
      return new Pecahan(this.q, this.p);
    }

    keDesimal(jumlahDigit = 4) {
      if (this.adalahNol()) return '0';
      if (this.q === 1n) return this.p.toString();

      const negatif = this.p < 0n;
      let sisa = nilaiMutlak(this.p);
      const pembagi = this.q;

      const bulat = sisa / pembagi;
      sisa = sisa % pembagi;
      if (sisa === 0n) return (negatif ? '-' : '') + bulat.toString();

      let pecahan = '';
      for (let i = 0; i < jumlahDigit + 1; i++) {
        sisa *= 10n;
        const digit = sisa / pembagi;
        sisa = sisa % pembagi;
        pecahan += digit.toString();
      }

      let digitArr = pecahan.split('').map(Number);
      const terakhir = digitArr.pop();
      let bulatAkhir = bulat;

      if (terakhir >= 5) {
        let bawa = 1;
        for (let i = digitArr.length - 1; i >= 0; i--) {
          const hasil = digitArr[i] + bawa;
          if (hasil >= 10) {
            digitArr[i] = 0;
            bawa = 1;
          } else {
            digitArr[i] = hasil;
            bawa = 0;
            break;
          }
        }
        if (bawa === 1) bulatAkhir += 1n;
      }

      let strDesimal = digitArr.join('').replace(/0+$/, '');
      const tanda = negatif ? '-' : '';
      return strDesimal === '' ? tanda + bulatAkhir.toString() : `${tanda}${bulatAkhir}.${strDesimal}`;
    }

    keString() {
      if (this.q === 1n) return this.p.toString();
      return `${this.p}/${this.q}`;
    }

    tampil(mode = 'pecahan') {
      if (mode === 'desimal') return this.keDesimal(4);
      return this.keString();
    }
  }

  Pecahan.NOL = new Pecahan(0n, 1n);
  Pecahan.SATU = new Pecahan(1n, 1n);
  Pecahan.MIN_SATU = new Pecahan(-1n, 1n);

  global.Pecahan = Pecahan;
  global.cariFPB = cariFPB;
})(window);
