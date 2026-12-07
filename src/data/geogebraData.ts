import { GeoGebraSlot } from '../types/geometry';

export const DEFAULT_GEOGEBRA_SLOTS: GeoGebraSlot[] = [
  {
    id: 'translasi',
    title: 'Media GeoGebra 01: Eksplorasi Translasi',
    topicLabel: 'Translasi (Pergeseran)',
    description:
      'Amati bagaimana vektor geser T(a, b) memindahkan setiap titik sudut poligon dengan jarak dan arah sejajar pada bidang Kartesius.',
    sampleEmbedUrl:
      'https://www.geogebra.org/material/iframe/id/k7d6r66g/width/1000/height/560/border/e2e8f0/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/false/rc/false/ld/false/sdz/true/ctl/false',
    customInput: 'https://www.geogebra.org/m/k7d6r66g',
    resolvedEmbedUrl:
      'https://www.geogebra.org/material/iframe/id/k7d6r66g/width/1000/height/560/border/e2e8f0/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/false/rc/false/ld/false/sdz/true/ctl/false',
    stemSteps: [
      'Ubah komponen vektor geser a dan b, lalu catat perubahan koordinat setiap titik sudut.',
      'Bandingkan panjang sisi bangun asal dan bayangannya: apakah terjadi perubahan ukuran?',
      'Tempelkan tautan aktivitas GeoGebra kelas Anda pada kolom editor di atas jika ingin mengganti media.',
    ],
  },
  {
    id: 'refleksi',
    title: 'Media GeoGebra 02: Eksplorasi Refleksi',
    topicLabel: 'Refleksi (Pencerminan)',
    description:
      'Selidiki hubungan jarak tegak lurus antara titik asal dan bayangan terhadap berbagai garis cermin simetri.',
    sampleEmbedUrl:
      'https://www.geogebra.org/material/iframe/id/u89d7n2x/width/1000/height/560/border/e2e8f0/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/false/rc/false/ld/false/sdz/true/ctl/false',
    customInput: 'https://www.geogebra.org/m/u89d7n2x',
    resolvedEmbedUrl:
      'https://www.geogebra.org/material/iframe/id/u89d7n2x/width/1000/height/560/border/e2e8f0/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/false/rc/false/ld/false/sdz/true/ctl/false',
    stemSteps: [
      'Pilih garis cermin (sumbu-X, sumbu-Y, y = x, atau y = -x) dan geser posisi bangun asal.',
      'Perhatikan urutan huruf A → B → C dibanding A\' → B\' → C\' (apakah orientasinya berbalik?).',
      'Ganti tautan GeoGebra di kolom input kapan saja dengan tautan aktivitas GeoGebra Anda sendiri.',
    ],
  },
  {
    id: 'rotasi',
    title: 'Media GeoGebra 03: Eksplorasi Rotasi',
    topicLabel: 'Rotasi (Perputaran)',
    description:
      'Visualisasikan lintasan busur lingkaran titik-titik bangun saat diputar terhadap pusat P(a, b) dengan sudut θ.',
    sampleEmbedUrl:
      'https://www.geogebra.org/material/iframe/id/f8v6y4yq/width/1000/height/560/border/e2e8f0/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/false/rc/false/ld/false/sdz/true/ctl/false',
    customInput: 'https://www.geogebra.org/m/f8v6y4yq',
    resolvedEmbedUrl:
      'https://www.geogebra.org/material/iframe/id/f8v6y4yq/width/1000/height/560/border/e2e8f0/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/false/rc/false/ld/false/sdz/true/ctl/false',
    stemSteps: [
      'Geser sudut rotasi ke +90°, +180°, dan -90°, lalu amati kesesuaiannya dengan aturan matriks rotasi.',
      'Ubah posisi pusat rotasi P(a, b) dari (0, 0) ke titik lain dan bandingkan koordinat bayangan.',
      'Anda dapat beralih ke Mode Simulasi Lokal jika jaringan sekolah membatasi akses geogebra.org.',
    ],
  },
  {
    id: 'dilatasi',
    title: 'Media GeoGebra 04: Eksplorasi Dilatasi',
    topicLabel: 'Dilatasi (Perubahan Ukuran)',
    description:
      'Eksplorasi garis proyeksi dari pusat dilatasi P(a, b) dan pengaruh faktor skala k positif, pecahan, maupun negatif.',
    sampleEmbedUrl:
      'https://www.geogebra.org/material/iframe/id/p7f6z2mv/width/1000/height/560/border/e2e8f0/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/false/rc/false/ld/false/sdz/true/ctl/false',
    customInput: 'https://www.geogebra.org/m/p7f6z2mv',
    resolvedEmbedUrl:
      'https://www.geogebra.org/material/iframe/id/p7f6z2mv/width/1000/height/560/border/e2e8f0/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/false/rc/false/ld/false/sdz/true/ctl/false',
    stemSteps: [
      'Amati apa yang terjadi saat faktor skala k berada di antara 0 dan 1 dibanding k > 1.',
      'Uji nilai k negatif (misalnya k = -1,5) dan amati letak bayangan terhadap pusat dilatasi.',
      'Bandingkan rasio luas bangun bayangan terhadap bangun asal untuk membuktikan Luas\' = k² × Luas.',
    ],
  },
];
