import { CustomShapeKind, Point2D } from '../types/geometry';

export const CUSTOM_SHAPE_PRESETS: Record<
  CustomShapeKind,
  { name: string; properties: string; points: Point2D[] }
> = {
  segitiga: {
    name: 'Segitiga',
    properties: 'Memiliki 3 titik sudut dan 3 sisi; jumlah sudut dalam 180°.',
    points: [
      { x: 2, y: 3, label: 'A' },
      { x: 5, y: 3, label: 'B' },
      { x: 4, y: 6, label: 'C' },
    ],
  },
  persegi: {
    name: 'Persegi',
    properties: 'Keempat sisi sama panjang dan keempat sudut siku-siku 90°.',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 4, y: 1, label: 'B' },
      { x: 4, y: 4, label: 'C' },
      { x: 1, y: 4, label: 'D' },
    ],
  },
  'persegi-panjang': {
    name: 'Persegi Panjang',
    properties: 'Sisi berhadapan sejajar serta sama panjang, sudut dalam 90°.',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 6, y: 1, label: 'B' },
      { x: 6, y: 4, label: 'C' },
      { x: 1, y: 4, label: 'D' },
    ],
  },
  'jajar-genjang': {
    name: 'Jajar Genjang',
    properties: 'Dua pasang sisi berhadapan sejajar dan sama panjang.',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 5, y: 1, label: 'B' },
      { x: 6, y: 4, label: 'C' },
      { x: 2, y: 4, label: 'D' },
    ],
  },
  trapesium: {
    name: 'Trapesium',
    properties: 'Memiliki tepat sepasang sisi berhadapan yang sejajar.',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 6, y: 1, label: 'B' },
      { x: 5, y: 4, label: 'C' },
      { x: 2, y: 4, label: 'D' },
    ],
  },
  'layang-layang': {
    name: 'Layang-Layang',
    properties:
      'Dua pasang sisi berdekatan sama panjang dan diagonal berpotongan tegak lurus.',
    points: [
      { x: 3, y: 0, label: 'A' },
      { x: 5, y: 3, label: 'B' },
      { x: 3, y: 5, label: 'C' },
      { x: 1, y: 3, label: 'D' },
    ],
  },
  'poligon-bebas': {
    name: 'Poligon Bebas',
    properties:
      'Segi-n bebas dengan jumlah titik sudut dan koordinat yang dapat diatur mandiri.',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 5, y: 1, label: 'B' },
      { x: 6, y: 3, label: 'C' },
      { x: 3, y: 5, label: 'D' },
      { x: 0, y: 3, label: 'E' },
    ],
  },
};

export function generateRegularPolygon(
  vertexCount: number,
  radius = 3
): Point2D[] {
  const count = Math.max(3, Math.min(10, vertexCount));
  const pts: Point2D[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    const x = Math.round(3 + radius * Math.cos(angle));
    const y = Math.round(3 + radius * Math.sin(angle));
    pts.push({
      x,
      y,
      label: String.fromCharCode(65 + i),
    });
  }
  return pts;
}

export function computePolygonMetrics(pts: Point2D[]) {
  if (pts.length === 0) {
    return {
      sides: [] as { name: string; length: number }[],
      perimeter: 0,
      area: 0,
      centroid: { x: 0, y: 0 },
    };
  }

  const sides: { name: string; length: number }[] = [];
  let perimeter = 0;
  let areaSum = 0;
  let cx = 0;
  let cy = 0;

  for (let i = 0; i < pts.length; i++) {
    cx += pts[i].x;
    cy += pts[i].y;

    if (pts.length >= 2) {
      if (!(pts.length === 2 && i === 1)) {
        const j = (i + 1) % pts.length;
        const len = Math.hypot(pts[j].x - pts[i].x, pts[j].y - pts[i].y);
        perimeter += len;
        const lblA = pts[i].label || `P${i + 1}`;
        const lblB = pts[j].label || `P${j + 1}`;
        sides.push({ name: `${lblA}${lblB}`, length: len });
      }
    }

    if (pts.length >= 3) {
      const j = (i + 1) % pts.length;
      areaSum += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
    }
  }

  return {
    sides,
    perimeter,
    area: pts.length >= 3 ? Math.abs(areaSum) / 2 : 0,
    centroid: {
      x: cx / pts.length,
      y: cy / pts.length,
    },
  };
}

function approxEqual(a: number, b: number, eps = 1e-3): boolean {
  return Math.abs(a - b) < eps;
}

function areParallel(
  a1: Point2D,
  a2: Point2D,
  b1: Point2D,
  b2: Point2D
): boolean {
  const vx1 = a2.x - a1.x;
  const vy1 = a2.y - a1.y;
  const vx2 = b2.x - b1.x;
  const vy2 = b2.y - b1.y;
  const len1 = Math.hypot(vx1, vy1);
  const len2 = Math.hypot(vx2, vy2);
  if (len1 < 1e-5 || len2 < 1e-5) return false;
  const cross = Math.abs(vx1 * vy2 - vy1 * vx2) / (len1 * len2);
  return cross < 1e-3;
}

function isPerpendicular(
  pPrev: Point2D,
  pCurr: Point2D,
  pNext: Point2D
): boolean {
  const ux = pPrev.x - pCurr.x;
  const uy = pPrev.y - pCurr.y;
  const vx = pNext.x - pCurr.x;
  const vy = pNext.y - pCurr.y;
  const lu = Math.hypot(ux, uy);
  const lv = Math.hypot(vx, vy);
  if (lu < 1e-5 || lv < 1e-5) return false;
  return Math.abs(ux * vx + uy * vy) / (lu * lv) < 1e-3;
}

export function classifyPolygonShape(pts: Point2D[]): {
  typeName: string;
  detail: string;
} {
  if (pts.length === 0) {
    return {
      typeName: 'Belum Ada Titik',
      detail: 'Tambahkan titik pada bidang koordinat untuk membentuk bangun.',
    };
  }
  if (pts.length === 1) {
    return {
      typeName: 'Titik Koordinat',
      detail: 'Terdiri dari 1 titik posisi pada bidang Kartesius.',
    };
  }
  if (pts.length === 2) {
    return {
      typeName: 'Ruas Garis',
      detail: 'Segmen garis lurus yang menghubungkan 2 titik koordinat.',
    };
  }
  if (pts.length === 3) {
    const a = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    const b = Math.hypot(pts[2].x - pts[1].x, pts[2].y - pts[1].y);
    const c = Math.hypot(pts[0].x - pts[2].x, pts[0].y - pts[2].y);
    const area = computePolygonMetrics(pts).area;
    if (area < 1e-4) {
      return {
        typeName: 'Titik Segaris (Kolinear)',
        detail: 'Ketiga titik terletak pada satu garis lurus sehingga luas = 0.',
      };
    }
    const sq = [a * a, b * b, c * c].sort((x, y) => x - y);
    const rightAngle = approxEqual(sq[0] + sq[1], sq[2], 0.05);
    const eqAB = approxEqual(a, b, 0.02);
    const eqBC = approxEqual(b, c, 0.02);
    const eqAC = approxEqual(a, c, 0.02);

    if (eqAB && eqBC) {
      return {
        typeName: 'Segitiga Sama Sisi',
        detail: 'Ketiga sisi sama panjang dan ketiga sudut dalam 60°.',
      };
    }
    if (rightAngle && (eqAB || eqBC || eqAC)) {
      return {
        typeName: 'Segitiga Siku-Siku Sama Kaki',
        detail: 'Memiliki sudut 90° dan dua sisi tegak lurus sama panjang.',
      };
    }
    if (rightAngle) {
      return {
        typeName: 'Segitiga Siku-Siku',
        detail: 'Memenuhi teorema Pythagoras (salah satu sudut 90°).',
      };
    }
    if (eqAB || eqBC || eqAC) {
      return {
        typeName: 'Segitiga Sama Kaki',
        detail: 'Memiliki tepat dua sisi yang sama panjang.',
      };
    }
    return {
      typeName: 'Segitiga Sembarang',
      detail: 'Ketiga sisi memiliki panjang yang berbeda-beda.',
    };
  }

  if (pts.length === 4) {
    const [p0, p1, p2, p3] = pts;
    const s0 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const s1 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const s2 = Math.hypot(p3.x - p2.x, p3.y - p2.y);
    const s3 = Math.hypot(p0.x - p3.x, p0.y - p3.y);

    const allRight =
      isPerpendicular(p3, p0, p1) &&
      isPerpendicular(p0, p1, p2) &&
      isPerpendicular(p1, p2, p3);
    const allEqual =
      approxEqual(s0, s1, 0.02) &&
      approxEqual(s1, s2, 0.02) &&
      approxEqual(s2, s3, 0.02);

    if (allRight && allEqual) {
      return {
        typeName: 'Persegi',
        detail: 'Keempat sisi sama panjang dan keempat sudut siku-siku (90°).',
      };
    }
    if (allRight) {
      return {
        typeName: 'Persegi Panjang',
        detail: 'Dua pasang sisi berhadapan sama panjang dan keempat sudut 90°.',
      };
    }
    if (allEqual) {
      return {
        typeName: 'Belah Ketupat',
        detail: 'Keempat sisi sama panjang dengan sudut berhadapan sama besar.',
      };
    }

    const par02 = areParallel(p0, p1, p2, p3);
    const par13 = areParallel(p1, p2, p3, p0);
    if (par02 && par13) {
      return {
        typeName: 'Jajar Genjang',
        detail: 'Dua pasang sisi berhadapan sejajar dan sama panjang.',
      };
    }
    if (par02 || par13) {
      return {
        typeName: 'Trapesium',
        detail: 'Memiliki tepat sepasang sisi berhadapan yang sejajar.',
      };
    }

    const adjPair1 = approxEqual(s0, s1, 0.02) && approxEqual(s2, s3, 0.02);
    const adjPair2 = approxEqual(s1, s2, 0.02) && approxEqual(s3, s0, 0.02);
    if (adjPair1 || adjPair2) {
      return {
        typeName: 'Layang-Layang',
        detail:
          'Dua pasang sisi berdekatan sama panjang dan diagonal saling tegak lurus.',
      };
    }

    return {
      typeName: 'Segiempat Sembarang',
      detail: 'Bangun datar 4 sisi dengan kombinasi panjang & sudut bebas.',
    };
  }

  const polygonNames: Record<number, string> = {
    5: 'Segi-5 (Pentagon)',
    6: 'Segi-6 (Heksagon)',
    7: 'Segi-7 (Heptagon)',
    8: 'Segi-8 (Oktagon)',
    9: 'Segi-9 (Nonagon)',
    10: 'Segi-10 (Dekagon)',
  };

  return {
    typeName: polygonNames[pts.length] || `Poligon ${pts.length} Sisi`,
    detail: `Poligon dengan ${pts.length} titik sudut dan ${pts.length} sisi.`,
  };
}
