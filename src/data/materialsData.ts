import { MaterialModule } from '../types/geometry';

export const MATERIALS_DATA: MaterialModule[] = [
  {
    id: 'translasi',
    number: '01',
    title: 'Translasi (Pergeseran)',
    subtitle: 'Memindahkan setiap titik suatu objek dengan jarak dan arah yang sama.',
    stemContextTitle: 'Aplikasi STEM: Pergeseran Kepala Mesin CNC & Lengan Otomasi',
    stemContextBody:
      'Pada mesin pemotong laser CNC dan printer 3D di industri manufaktur, kepala ekstruder bergerak dari koordinat awal ke koordinat target menggunakan perintah vektor pergeseran (Δx, Δy) tanpa mengubah ukuran maupun kemiringan komponen yang dibuat.',
    definition:
      'Translasi adalah transformasi geometri yang memindahkan setiap titik pada bidang Kartesius sejauh arah dan jarak tertentu yang dinyatakan oleh sebuah vektor kolom T(a, b). Nilai a menyatakan pergeseran horizontal (kanan jika a > 0, kiri jika a < 0), sedangkan b menyatakan pergeseran vertikal (atas jika b > 0, bawah jika b < 0).',
    deepLearningQuestion:
      'Mengapa translasi dua kali berturut-turut dengan T₁(a, b) lalu T₂(c, d) menghasilkan posisi akhir yang sama meskipun urutannya dibalik?',
    deepLearningInsight:
      'Karena translasi bekerja melalui penjumlahan vektor (komutatif): (x + a + c, y + b + d) = (x + c + a, y + d + b). Ukuran, bentuk, dan orientasi objek selalu terjaga secara identik (transformasi isometri langsung).',
    properties: [
      'Bangun yang digeser tidak mengalami perubahan bentuk maupun ukuran (kongruen).',
      'Orientasi arah titik-titik sudut bangun tetap sama (tidak terbalik).',
      'Ruas garis yang menghubungkan setiap titik asal dan bayangannya selalu sejajar dan sama panjang.',
      'Komposisi dua translasi T₁ dilanjutkan T₂ ekuivalen dengan translasi tunggal T₁ + T₂.',
    ],
    formulas: [
      {
        name: 'Translasi Titik P(x, y) oleh T(a, b)',
        algebraic: "(x', y') = (x + a, y + b)",
        matrix: '[x\' ; y\'] = [x ; y] + [a ; b]',
        note: 'a > 0 geser kanan, a < 0 geser kiri; b > 0 geser atas, b < 0 geser bawah.',
      },
      {
        name: 'Komposisi Translasi T₂ ∘ T₁',
        algebraic: "(x'', y'') = (x + a₁ + a₂, y + b₁ + b₂)",
        matrix: '[x\'\' ; y\'\'] = [x ; y] + [a₁ + a₂ ; b₁ + b₂]',
        note: 'Bersifat komutatif: urutan translasi tidak mengubah hasil akhir.',
      },
      {
        name: 'Translasi Kurva y = f(x) oleh T(a, b)',
        algebraic: 'y - b = f(x - a)',
        matrix: 'Substitusi x = x\' - a dan y = y\' - b',
        note: 'Digunakan untuk menentukan persamaan garis atau parabola bayangan.',
      },
    ],
    examples: [
      {
        id: 'tr-ex-1',
        title: 'Contoh 1: Pergeseran Segitiga pada Bidang Kartesius',
        contextLabel: 'Konseptual Dasar',
        problem:
          'Segitiga ABC memiliki titik sudut A(1, 2), B(4, 2), dan C(2, 5). Tentukan koordinat bayangan segitiga A\'B\'C\' setelah ditranslasikan oleh T(3, -4)!',
        steps: [
          'Gunakan rumus translasi: (x\', y\') = (x + 3, y - 4).',
          'Titik A(1, 2) → A\'(1 + 3, 2 - 4) = A\'(4, -2).',
          'Titik B(4, 2) → B\'(4 + 3, 2 - 4) = B\'(7, -2).',
          'Titik C(2, 5) → C\'(2 + 3, 5 - 4) = C\'(5, 1).',
        ],
        finalAnswer: "A'(4, -2), B'(7, -2), dan C'(5, 1)",
      },
      {
        id: 'tr-ex-2',
        title: 'Contoh 2: Jalur Drone Inspeksi Panel Surya',
        contextLabel: 'Aplikasi STEM',
        problem:
          'Sebuah drone pemetaan terbang mengikuti lintasan garis lurus 2x - y + 4 = 0. Karena hembusan angin, lintasan drone bergeser sejauh vektor T(2, -3). Tentukan persamaan lintasan baru drone!',
        steps: [
          'Misalkan titik (x, y) ditranslasikan oleh T(2, -3) menjadi (x\', y\').',
          'Diperoleh x\' = x + 2 ⇒ x = x\' - 2 dan y\' = y - 3 ⇒ y = y\' + 3.',
          'Substitusikan ke persamaan awal: 2(x\' - 2) - (y\' + 3) + 4 = 0.',
          'Sederhanakan: 2x\' - 4 - y\' - 3 + 4 = 0 ⇒ 2x\' - y\' - 3 = 0.',
        ],
        finalAnswer: '2x - y - 3 = 0',
      },
    ],
    practices: [
      {
        id: 'tr-p1',
        question:
          'Titik P(-3, 5) ditranslasikan oleh T(6, -2). Koordinat bayangan titik P\' adalah ...',
        options: ['(3, 3)', '(3, 7)', '(-9, 3)', '(9, -7)'],
        correctIndex: 0,
        hint: 'Tambahkan absis dengan 6 dan ordinat dengan -2.',
        explanation:
          "x' = -3 + 6 = 3 dan y' = 5 + (-2) = 3. Jadi bayangannya P'(3, 3).",
      },
      {
        id: 'tr-p2',
        question:
          'Sebuah robot bergerak dari titik Q(2, -1) menuju Q\'(-4, 5). Vektor translasi T yang menggerakkan robot tersebut adalah ...',
        options: ['T(-6, 6)', 'T(6, -6)', 'T(-2, 4)', 'T(2, -6)'],
        correctIndex: 0,
        hint: 'Gunakan T = (x\' - x, y\' - y).',
        explanation:
          'a = x\' - x = -4 - 2 = -6 dan b = y\' - y = 5 - (-1) = 6. Maka T(-6, 6).',
      },
      {
        id: 'tr-p3',
        question:
          'Garis 3x + 2y = 6 ditranslasikan oleh T(1, 2). Persamaan garis bayangannya adalah ...',
        options: [
          '3x + 2y = 13',
          '3x + 2y = -1',
          '3x + 2y = 11',
          '3x + 2y = 5',
        ],
        correctIndex: 0,
        hint: 'Substitusikan x = x\' - 1 dan y = y\' - 2 ke dalam 3x + 2y = 6.',
        explanation:
          '3(x\' - 1) + 2(y\' - 2) = 6 ⇒ 3x\' - 3 + 2y\' - 4 = 6 ⇒ 3x\' + 2y\' = 13.',
      },
    ],
  },
  {
    id: 'refleksi',
    number: '02',
    title: 'Refleksi (Pencerminan)',
    subtitle: 'Memindahkan setiap titik dengan sifat bayangan cermin datar terhadap sumbu atau garis tertentu.',
    stemContextTitle: 'Aplikasi STEM: Simetri Struktur Jembatan & Optik Pemantul',
    stemContextBody:
      'Dalam arsitektur jembatan kabel maupun perancangan teleskop cermin parabola, konsep refleksi memastikan distribusi beban dan pemantulan berkas cahaya memiliki jarak yang sama persis terhadap sumbu simetri.',
    definition:
      'Refleksi adalah transformasi geometri yang memindahkan setiap titik pada bidang terhadap suatu garis atau titik tertentu yang bertindak sebagai cermin. Jarak titik asal ke cermin selalu sama dengan jarak bayangan ke cermin secara tegak lurus.',
    deepLearningQuestion:
      'Mengapa matriks refleksi memiliki determinan bernilai -1, berbeda dengan matriks rotasi yang determinannya +1?',
    deepLearningInsight:
      'Determinan bernilai -1 menunjukkan bahwa refleksi mempertahankan luas dan panjang (isometri), namun membalik orientasi urutan titik sudut bangun (misalnya dari searah jarum jam menjadi berlawanan arah jarum jam).',
    properties: [
      'Jarak titik asal ke garis cermin sama dengan jarak bayangan ke garis cermin.',
      'Garis penghubung titik asal dan bayangannya selalu tegak lurus terhadap garis cermin.',
      'Ukuran dan bentuk bangun tetap sama (kongruen), tetapi orientasi bangun terbalik.',
      'Titik-titik yang berada tepat pada garis cermin tidak berpindah (titik invarian).',
    ],
    formulas: [
      {
        name: 'Terhadap Sumbu-X & Sumbu-Y',
        algebraic: "Sumbu-X: (x, -y)  |  Sumbu-Y: (-x, y)",
        matrix: 'Mx = [1  0 ; 0  -1]   |   My = [-1  0 ; 0  1]',
      },
      {
        name: 'Terhadap Garis y = x & y = -x',
        algebraic: 'y = x: (y, x)  |  y = -x: (-y, -x)',
        matrix: 'M(y=x) = [0  1 ; 1  0]   |   M(y=-x) = [0  -1 ; -1  0]',
      },
      {
        name: 'Terhadap Garis x = h & y = k',
        algebraic: "x = h: (2h - x, y)  |  y = k: (x, 2k - y)",
        matrix: 'Menggeser sumbu simetri sebesar 2h atau 2k',
        note: 'Untuk titik asal O(0, 0): (x\', y\') = (-x, -y).',
      },
    ],
    examples: [
      {
        id: 'rf-ex-1',
        title: 'Contoh 1: Refleksi Titik terhadap Garis y = x lalu x = 4',
        contextLabel: 'Komposisi Refleksi',
        problem:
          'Titik A(2, 5) dicerminkan terhadap garis y = x, kemudian hasilnya dicerminkan lagi terhadap garis x = 4. Tentukan koordinat bayangan akhirnya!',
        steps: [
          'Tahap 1 — Refleksi A(2, 5) terhadap garis y = x menukar x dan y → A\'(5, 2).',
          'Tahap 2 — Refleksi A\'(5, 2) terhadap garis x = 4 menggunakan rumus (2h - x, y).',
          'x\'\' = 2(4) - 5 = 8 - 5 = 3, sedangkan y\'\' = 2.',
        ],
        finalAnswer: "A''(3, 2)",
      },
      {
        id: 'rf-ex-2',
        title: 'Contoh 2: Desain Sayap Simetris Panel Arsitektur',
        contextLabel: 'Aplikasi STEM',
        problem:
          'Sebuah panel rangka baja memiliki segmen garis batas y = 2x - 3. Untuk sisi kanan yang simetris terhadap sumbu-Y, tentukan persamaan garis panel cerminnya!',
        steps: [
          'Refleksi terhadap sumbu-Y memetakan (x, y) → (-x, y), sehingga x = -x\' dan y = y\'.',
          'Substitusikan ke persamaan y = 2x - 3:',
          'y\' = 2(-x\') - 3 ⇒ y\' = -2x\' - 3.',
        ],
        finalAnswer: 'y = -2x - 3',
      },
    ],
    practices: [
      {
        id: 'rf-p1',
        question:
          'Bayangan titik K(4, -7) jika dicerminkan terhadap garis y = -x adalah ...',
        options: ['(7, -4)', '(-7, 4)', '(-4, 7)', '(7, 4)'],
        correctIndex: 0,
        hint: 'Refleksi terhadap y = -x menghasilkan (-y, -x).',
        explanation:
          "x' = -(-7) = 7 dan y' = -4. Jadi bayangannya K'(7, -4).",
      },
      {
        id: 'rf-p2',
        question:
          'Titik M(-2, 6) dicerminkan terhadap garis x = 3. Koordinat bayangan titik M adalah ...',
        options: ['(8, 6)', '(4, 6)', '(-2, 0)', '(5, 6)'],
        correctIndex: 0,
        hint: 'Gunakan rumus refleksi terhadap x = h yaitu (2h - x, y).',
        explanation:
          "x' = 2(3) - (-2) = 6 + 2 = 8, dan y' = 6 tetap. Jadi M'(8, 6).",
      },
      {
        id: 'rf-p3',
        question:
          'Bayangan garis 4x - y + 5 = 0 setelah dicerminkan terhadap Sumbu-X adalah ...',
        options: [
          '4x + y + 5 = 0',
          '-4x - y + 5 = 0',
          '4x - y - 5 = 0',
          '-4x + y + 5 = 0',
        ],
        correctIndex: 0,
        hint: 'Pada refleksi terhadap Sumbu-X, x = x\' dan y = -y\'.',
        explanation:
          'Substitusi y = -y\' ke persamaan: 4x\' - (-y\') + 5 = 0 ⇒ 4x + y + 5 = 0.',
      },
    ],
  },
  {
    id: 'rotasi',
    number: '03',
    title: 'Rotasi (Perputaran)',
    subtitle: 'Memutar setiap titik terhadap titik pusat tertentu dengan sudut dan arah putar tertentu.',
    stemContextTitle: 'Aplikasi STEM: Kinematika Lengan Robot & Turbin Angin',
    stemContextBody:
      'Setiap sendi pada lengan robot industri berputar dengan sudut θ tertentu terhadap titik poros (a, b). Untuk memprediksi posisi ujung gripper secara presisi, insinyur menggunakan matriks rotasi dua dimensi.',
    definition:
      'Rotasi adalah transformasi yang memutar setiap titik pada bidang sejauh sudut θ terhadap sebuah titik pusat rotasi. Berdasarkan kesepakatan matematika, sudut θ bernilai positif jika berputar berlawanan arah jarum jam (CCW) dan negatif jika searah jarum jam (CW).',
    deepLearningQuestion:
      'Bagaimana cara menurunkan rumus rotasi pusat P(a, b) dari rumus rotasi pusat O(0, 0)?',
    deepLearningInsight:
      'Kita dapat memandang prosesnya sebagai 3 langkah berantai: geser pusat P(a, b) ke titik asal (kurangi a dan b), putar sejauh θ menggunakan matriks rotasi O(0, 0), lalu geser kembali ke P(a, b) dengan menambahkan a dan b.',
    properties: [
      'Jarak setiap titik ke titik pusat rotasi selalu tetap sebelum dan sesudah diputar.',
      'Bentuk, ukuran, dan orientasi urutan titik sudut bangun tidak berubah (isometri langsung).',
      'Rotasi +90° (berlawanan jarum jam) ekuivalen dengan rotasi -270° (searah jarum jam).',
      'Komposisi dua rotasi dengan pusat yang sama menghasilkan rotasi sebesar jumlah kedua sudutnya (θ₁ + θ₂).',
    ],
    formulas: [
      {
        name: 'Rotasi Pusat O(0, 0) sejauh θ',
        algebraic: "x' = x cos θ - y sin θ  |  y' = x sin θ + y cos θ",
        matrix: '[cos θ  -sin θ ; sin θ  cos θ] · [x ; y]',
      },
      {
        name: 'Rotasi Sudut Istimewa Pusat O(0, 0)',
        algebraic: '90°: (-y, x)  |  180°: (-x, -y)  |  -90° / 270°: (y, -x)',
        matrix: 'R(90°)=[0 -1; 1 0], R(180°)=[-1 0; 0 -1], R(-90°)=[0 1; -1 0]',
      },
      {
        name: 'Rotasi Pusat P(a, b) sejauh θ',
        algebraic: "x' = a + (x - a)cos θ - (y - b)sin θ,  y' = b + (x - a)sin θ + (y - b)cos θ",
        matrix: '[x\'-a ; y\'-b] = [cos θ  -sin θ ; sin θ  cos θ] · [x-a ; y-b]',
      },
    ],
    examples: [
      {
        id: 'rt-ex-1',
        title: 'Contoh 1: Rotasi Titik dengan Pusat Bukan O(0, 0)',
        contextLabel: 'Konseptual Kelas XII',
        problem:
          'Tentukan bayangan titik B(5, 3) jika dirotasikan sebesar 90° berlawanan arah jarum jam terhadap titik pusat P(2, 1)!',
        steps: [
          'Diketahui x = 5, y = 3, pusat a = 2, b = 1, dan θ = +90° (cos 90° = 0, sin 90° = 1).',
          'x\' = 2 + (5 - 2)(0) - (3 - 1)(1) = 2 + 0 - 2 = 0.',
          'y\' = 1 + (5 - 2)(1) + (3 - 1)(0) = 1 + 3 + 0 = 4.',
        ],
        finalAnswer: "B'(0, 4)",
      },
      {
        id: 'rt-ex-2',
        title: 'Contoh 2: Posisi Ujung Bilah Turbin Saat Berputar 180°',
        contextLabel: 'Aplikasi STEM',
        problem:
          'Sebuah ujung bilah sensor turbin berada pada koordinat S(4, -6) relatif terhadap poros O(0, 0). Jika rotor berputar 90° searah jarum jam, di manakah posisi baru sensor tersebut?',
        steps: [
          'Berputar 90° searah jarum jam berarti θ = -90°.',
          'Gunakan aturan sudut istimewa R(O, -90°): (x, y) → (y, -x).',
          'Substitusi S(4, -6): x\' = -6 dan y\' = -(4) = -4.',
        ],
        finalAnswer: "S'(-6, -4)",
      },
    ],
    practices: [
      {
        id: 'rt-p1',
        question:
          'Titik A(3, -5) dirotasikan sejauh 90° berlawanan arah jarum jam dengan pusat O(0, 0). Bayangan titik A adalah ...',
        options: ['(5, 3)', '(-5, -3)', '(-3, 5)', '(5, -3)'],
        correctIndex: 0,
        hint: 'Rotasi +90° pusat O(0, 0) mengubah (x, y) menjadi (-y, x).',
        explanation:
          "x' = -y = -(-5) = 5, dan y' = x = 3. Maka A'(5, 3).",
      },
      {
        id: 'rt-p2',
        question:
          'Titik C(4, 2) diputar 180° dengan pusat P(1, -1). Koordinat bayangan titik C adalah ...',
        options: ['(-2, -4)', '(-4, -2)', '(2, 4)', '(-2, 4)'],
        correctIndex: 0,
        hint: 'Untuk θ = 180°, x\' = 2a - x dan y\' = 2b - y.',
        explanation:
          "cos 180° = -1, sin 180° = 0. x' = 1 + (4 - 1)(-1) = -2 dan y' = -1 + (2 - (-1))(-1) = -4. Jadi C'(-2, -4).",
      },
      {
        id: 'rt-p3',
        question:
          'Titik D(-2, 7) dirotasikan berturut-turut +40° lalu +50° terhadap pusat O(0, 0). Bayangan akhirnya adalah ...',
        options: ['(-7, -2)', '(7, 2)', '(-7, 2)', '(2, -7)'],
        correctIndex: 0,
        hint: 'Jumlahkan kedua sudut rotasi terlebih dahulu karena pusatnya sama.',
        explanation:
          "Total sudut = 40° + 50° = +90°. Rotasi +90° pusat O(0, 0) memetakan (-2, 7) menjadi (-7, -2).",
      },
    ],
  },
  {
    id: 'dilatasi',
    number: '04',
    title: 'Dilatasi (Perubahan Ukuran)',
    subtitle: 'Memperbesar atau memperkecil ukuran bangun terhadap titik pusat dengan faktor skala k.',
    stemContextTitle: 'Aplikasi STEM: Penskalaan Model 3D Printing & Fotogrametri',
    stemContextBody:
      'Dalam rekayasa prototipe dan pemetaan drone (fotogrametri), model digital diperbesar atau diperkecil dengan faktor skala k secara seragam di semua sumbu agar proporsi sudut dan perbandingan panjang tetap akurat.',
    definition:
      'Dilatasi adalah transformasi non-isometri yang mengubah ukuran (memperbesar atau memperkecil) suatu bangun geometri berdasarkan titik pusat P(a, b) dan faktor skala k, namun tetap mempertahankan bentuk dan besar sudutnya (kesebangunan).',
    deepLearningQuestion:
      'Apa perbedaan geometris antara faktor skala k = 2, k = 0,5, dan k = -2 pada hasil dilatasi?',
    deepLearningInsight:
      'Jika |k| > 1 bangun diperbesar; jika 0 < |k| < 1 bangun diperkecil. Tanda negatif (k < 0) menyebabkan posisi bayangan berada di sisi berlawanan terhadap titik pusat (sekaligus mengalami putaran 180°) dengan luas berubah menjadi k² kali luas semula.',
    properties: [
      'Bentuk dan besar sudut bangun selalu tetap (bangun asal dan bayangan sebangun).',
      'Jika k > 1 diperbesar searah; jika 0 < k < 1 diperkecil searah.',
      'Jika k < 0 bayangan terletak pada arah berlawanan dari titik pusat.',
      'Luas bayangan hasil dilatasi dengan faktor skala k adalah k² × Luas bangun asal.',
    ],
    formulas: [
      {
        name: 'Dilatasi Pusat O(0, 0) Faktor Skala k',
        algebraic: "(x', y') = (kx, ky)",
        matrix: '[k  0 ; 0  k] · [x ; y]',
      },
      {
        name: 'Dilatasi Pusat P(a, b) Faktor Skala k',
        algebraic: "x' = a + k(x - a)  |  y' = b + k(y - b)",
        matrix: '[x\'-a ; y\'-b] = [k  0 ; 0  k] · [x-a ; y-b]',
      },
      {
        name: 'Hubungan Luas Hasil Dilatasi',
        algebraic: "Luas' = k² × Luas Awal",
        matrix: 'det(Matriks Dilatasi) = k²',
        note: 'Nilai determinan matriks transformasi langsung menyatakan faktor pengali luas.',
      },
    ],
    examples: [
      {
        id: 'dl-ex-1',
        title: 'Contoh 1: Dilatasi dengan Pusat P(a, b) dan Skala Negatif',
        contextLabel: 'Konseptual Kelas XII',
        problem:
          'Titik K(4, -1) didilatasikan dengan faktor skala k = -2 terhadap titik pusat P(1, 2). Tentukan koordinat bayangan K\'!',
        steps: [
          'Gunakan rumus dilatasi pusat P(a, b): x\' = a + k(x - a) dan y\' = b + k(y - b).',
          'x\' = 1 + (-2)(4 - 1) = 1 + (-2)(3) = 1 - 6 = -5.',
          'y\' = 2 + (-2)(-1 - 2) = 2 + (-2)(-3) = 2 + 6 = 8.',
        ],
        finalAnswer: "K'(-5, 8)",
      },
      {
        id: 'dl-ex-2',
        title: 'Contoh 2: Penskalaan Luas Komponen Cetak 3D',
        contextLabel: 'Aplikasi STEM',
        problem:
          'Sebuah pelat segitiga dengan titik sudut A(0,0), B(4,0), dan C(0,3) diperbesar dengan dilatasi [O, 3] pada perangkat lunak CAD. Berapakah luas pelat setelah diperbesar?',
        steps: [
          'Hitung luas segitiga awal: L = 1/2 × alas × tinggi = 1/2 × 4 × 3 = 6 satuan luas.',
          'Faktor skala k = 3, sehingga luas bayangan L\' = k² × L.',
          'L\' = 3² × 6 = 9 × 6 = 54 satuan luas.',
        ],
        finalAnswer: '54 satuan luas',
      },
    ],
    practices: [
      {
        id: 'dl-p1',
        question:
          'Titik R(-4, 6) didilatasikan dengan pusat O(0, 0) dan faktor skala k = 1/2. Bayangan titik R adalah ...',
        options: ['(-2, 3)', '(-8, 12)', '(2, -3)', '(-2, 12)'],
        correctIndex: 0,
        hint: 'Kalikan masing-masing koordinat x dan y dengan 1/2.',
        explanation:
          "x' = (1/2)(-4) = -2 dan y' = (1/2)(6) = 3. Jadi R'(-2, 3).",
      },
      {
        id: 'dl-p2',
        question:
          'Titik S(5, 1) didilatasikan terhadap pusat P(2, -1) dengan faktor skala k = 3. Koordinat bayangan S\' adalah ...',
        options: ['(11, 5)', '(15, 3)', '(9, 4)', '(11, 2)'],
        correctIndex: 0,
        hint: 'Hitung x\' = 2 + 3(5 - 2) dan y\' = -1 + 3(1 - (-1)).',
        explanation:
          "x' = 2 + 3(3) = 11 dan y' = -1 + 3(2) = 5. Jadi S'(11, 5).",
      },
      {
        id: 'dl-p3',
        question:
          'Persegi panjang berukuran 4 cm × 3 cm mengalami dilatasi dengan faktor skala k = -2. Luas persegi panjang bayangannya adalah ...',
        options: ['48 cm²', '24 cm²', '-48 cm²', '12 cm²'],
        correctIndex: 0,
        hint: 'Ingat bahwa Luas\' = k² × Luas awal dan luas selalu bernilai positif.',
        explanation:
          'Luas awal = 4 × 3 = 12 cm². Luas bayangan = (-2)² × 12 = 4 × 12 = 48 cm².',
      },
    ],
  },
];
