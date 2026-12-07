import { QuizQuestion } from '../types/geometry';

export const QUIZ_DATA: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'translasi',
    stemTag: 'Navigasi Drone',
    question:
      'Sebuah drone pemetaan berada di koordinat A(-2, 7). Drone bergeser mengikuti vektor translasi T(5, -3). Koordinat posisi drone sekarang adalah ...',
    options: ['(3, 4)', '(-7, 10)', '(3, 10)', '(7, -4)'],
    correctIndex: 0,
    explanation:
      "Dengan rumus translasi (x', y') = (x + a, y + b), diperoleh x' = -2 + 5 = 3 dan y' = 7 + (-3) = 4. Jadi posisinya di (3, 4).",
  },
  {
    id: 'q2',
    topic: 'translasi',
    stemTag: 'Komposisi Vektor',
    question:
      'Titik P(4, -1) ditranslasikan oleh T₁(-2, 5) kemudian dilanjutkan oleh T₂(3, -2). Koordinat bayangan akhir titik P adalah ...',
    options: ['(5, 2)', '(3, 4)', '(5, 6)', '(-1, 2)'],
    correctIndex: 0,
    explanation:
      "Total vektor translasi T = T₁ + T₂ = (-2 + 3, 5 - 2) = (1, 3). Maka P'' = (4 + 1, -1 + 3) = (5, 2).",
  },
  {
    id: 'q3',
    topic: 'translasi',
    stemTag: 'Lintasan Linier',
    question:
      'Garis g dengan persamaan 2x - 3y + 6 = 0 ditranslasikan oleh T(1, -2). Persamaan bayangan garis g adalah ...',
    options: [
      '2x - 3y - 2 = 0',
      '2x - 3y + 14 = 0',
      '2x - 3y + 4 = 0',
      '2x - 3y - 8 = 0',
    ],
    correctIndex: 0,
    explanation:
      'Substitusikan x = x\' - 1 dan y = y\' + 2 ke persamaan awal: 2(x\' - 1) - 3(y\' + 2) + 6 = 0 ⇒ 2x\' - 2 - 3y\' - 6 + 6 = 0 ⇒ 2x - 3y - 2 = 0.',
  },
  {
    id: 'q4',
    topic: 'refleksi',
    stemTag: 'Simetri Optik',
    question:
      'Titik B(-5, 3) dicerminkan terhadap garis y = x. Koordinat bayangan titik B adalah ...',
    options: ['(3, -5)', '(-3, 5)', '(5, -3)', '(-5, -3)'],
    correctIndex: 0,
    explanation:
      'Pencerminan terhadap garis y = x memetakan (x, y) menjadi (y, x). Maka B(-5, 3) menjadi B\'(3, -5).',
  },
  {
    id: 'q5',
    topic: 'refleksi',
    stemTag: 'Arsitektur Simetris',
    question:
      'Titik K(2, -4) dicerminkan terhadap garis x = 5, kemudian hasilnya dicerminkan lagi terhadap Sumbu-X. Bayangan akhirnya adalah ...',
    options: ['(8, 4)', '(8, -4)', '(-2, 4)', '(3, 4)'],
    correctIndex: 0,
    explanation:
      'Refleksi terhadap x = 5: K\'(2(5) - 2, -4) = K\'(8, -4). Kemudian refleksi terhadap Sumbu-X mengubah tanda y: K\'\'(8, 4).',
  },
  {
    id: 'q6',
    topic: 'refleksi',
    stemTag: 'Kurva Refleksi',
    question:
      'Persamaan bayangan kurva y = x² - 4 setelah dicerminkan terhadap Sumbu-Y adalah ...',
    options: [
      'y = x² - 4',
      'y = -x² + 4',
      'y = -x² - 4',
      'x = y² - 4',
    ],
    correctIndex: 0,
    explanation:
      'Refleksi terhadap Sumbu-Y mengganti x dengan -x dan y tetap. Karena (-x)² = x², maka y = (-x)² - 4 = x² - 4 (kurva simetris terhadap Sumbu-Y).',
  },
  {
    id: 'q7',
    topic: 'rotasi',
    stemTag: 'Lengan Robot',
    question:
      'Ujung lengan robot berada di titik M(6, 2). Lengan berputar sebesar 90° berlawanan arah jarum jam terhadap poros O(0, 0). Koordinat baru ujung lengan tersebut adalah ...',
    options: ['(-2, 6)', '(2, -6)', '(-6, -2)', '(2, 6)'],
    correctIndex: 0,
    explanation:
      'Rotasi +90° dengan pusat O(0, 0) memetakan (x, y) menjadi (-y, x). Maka M(6, 2) → M\'(-2, 6).',
  },
  {
    id: 'q8',
    topic: 'rotasi',
    stemTag: 'Rotasi Pusat P(a,b)',
    question:
      'Titik C(4, 5) dirotasikan sebesar 90° searah jarum jam (-90°) dengan pusat P(1, 2). Bayangan titik C adalah ...',
    options: ['(4, -1)', '(-2, 5)', '(4, 5)', '(-2, -1)'],
    correctIndex: 0,
    explanation:
      "Dengan θ = -90° (cos = 0, sin = -1): x' = 1 + (4-1)(0) - (5-2)(-1) = 1 + 3 = 4; y' = 2 + (4-1)(-1) + (5-2)(0) = 2 - 3 = -1. Jadi C'(4, -1).",
  },
  {
    id: 'q9',
    topic: 'rotasi',
    stemTag: 'Matriks Transformasi',
    question:
      'Transformasi yang bersesuaian dengan matriks [0  1 ; -1  0] terhadap pusat O(0, 0) adalah ...',
    options: [
      'Rotasi 90° searah jarum jam (-90°)',
      'Rotasi 90° berlawanan arah jarum jam (+90°)',
      'Refleksi terhadap garis y = x',
      'Refleksi terhadap garis y = -x',
    ],
    correctIndex: 0,
    explanation:
      'Matriks [cos θ  -sin θ ; sin θ  cos θ] menghasilkan [0  1 ; -1  0] saat cos θ = 0 dan sin θ = -1, yaitu θ = -90° atau 270°.',
  },
  {
    id: 'q10',
    topic: 'dilatasi',
    stemTag: 'CAD 3D Printing',
    question:
      'Titik D(-3, 6) didilatasikan dengan pusat O(0, 0) dan faktor skala k = 1/3. Koordinat bayangan titik D adalah ...',
    options: ['(-1, 2)', '(-9, 18)', '(1, -2)', '(-1, -2)'],
    correctIndex: 0,
    explanation:
      "Untuk dilatasi pusat O(0, 0), (x', y') = (kx, ky) = ((1/3)(-3), (1/3)(6)) = (-1, 2).",
  },
  {
    id: 'q11',
    topic: 'dilatasi',
    stemTag: 'Dilatasi Pusat P(a,b)',
    question:
      'Titik E(3, -2) didilatasikan dengan faktor skala k = -2 terhadap pusat P(1, 0). Bayangan titik E adalah ...',
    options: ['(-3, 4)', '(-5, 4)', '(5, -4)', '(-3, -4)'],
    correctIndex: 0,
    explanation:
      "x' = 1 + (-2)(3 - 1) = 1 - 4 = -3, dan y' = 0 + (-2)(-2 - 0) = 4. Jadi E'(-3, 4).",
  },
  {
    id: 'q12',
    topic: 'dilatasi',
    stemTag: 'Skala Fotogrametri',
    question:
      'Sebuah segitiga memiliki luas 12 cm². Setelah didilatasikan dengan faktor skala k = 2,5, luas segitiga bayangannya adalah ...',
    options: ['75 cm²', '30 cm²', '60 cm²', '150 cm²'],
    correctIndex: 0,
    explanation:
      "Luas bayangan = k² × Luas asal = (2,5)² × 12 = 6,25 × 12 = 75 cm².",
  },
];
