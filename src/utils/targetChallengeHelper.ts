import { Point2D, TransformParams, TransformType } from '../types/geometry';
import { applyTransformToPoints } from './geometryMath';

export interface ActiveTargetChallenge {
  id: string;
  topic: TransformType;
  targetPoints: Point2D[];
  instruction: string;
  solved: boolean;
}

export interface TargetFeedbackResult {
  isMatched: boolean;
  tone: 'success' | 'close' | 'far';
  message: string;
}

function getCentroid(pts: Point2D[]): Point2D {
  if (pts.length === 0) return { x: 0, y: 0 };
  const sum = pts.reduce(
    (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
    { x: 0, y: 0 }
  );
  return { x: sum.x / pts.length, y: sum.y / pts.length };
}

export function createTargetChallenge(
  points: Point2D[],
  topic: TransformType,
  currentParams: TransformParams
): ActiveTargetChallenge {
  let targetParams: TransformParams;
  let instruction: string;

  if (topic === 'translasi') {
    const isAlreadyDefaultTarget =
      (currentParams.dx ?? 0) === 4 && (currentParams.dy ?? 0) === -2;
    const dx = isAlreadyDefaultTarget ? -3 : 4;
    const dy = isAlreadyDefaultTarget ? 3 : -2;
    targetParams = { type: 'translasi', dx, dy };
    instruction = `Gunakan slider Translasi (a, b) agar bayangan bangun tepat masuk ke Area Target mint!`;
  } else if (topic === 'rotasi') {
    const isAlready90 = (currentParams.angleDeg ?? 0) === 90;
    const angleDeg = isAlready90 ? 180 : 90;
    targetParams = { type: 'rotasi', angleDeg, cx: 0, cy: 0 };
    instruction = `Putar slider sudut θ (pusat O(0,0)) hingga bayangan bangun tepat menempati Area Target mint!`;
  } else if (topic === 'refleksi') {
    const isAlreadyYx = currentParams.axis === 'y-eq-x';
    const axis = isAlreadyYx ? 'x-axis' : 'y-eq-x';
    targetParams = { type: 'refleksi', axis };
    instruction = `Pilih garis pencerminan yang tepat agar bayangan jatuh tepat di Area Target mint!`;
  } else {
    const isAlready2 = Math.abs((currentParams.scale ?? 1) - 2) < 0.05;
    const scale = isAlready2 ? 0.5 : 2;
    targetParams = { type: 'dilatasi', scale, cx: 0, cy: 0 };
    instruction = `Geser slider skala k hingga ukuran & posisi bayangan tepat berada di Area Target mint!`;
  }

  const targetPoints = applyTransformToPoints(points, targetParams);
  return {
    id: `${topic}-${Date.now()}`,
    topic,
    targetPoints,
    instruction,
    solved: false,
  };
}

export function evaluateTargetChallenge(
  transformedPoints: Point2D[],
  targetPoints: Point2D[],
  topic: TransformType
): TargetFeedbackResult {
  if (
    transformedPoints.length === 0 ||
    targetPoints.length === 0 ||
    transformedPoints.length !== targetPoints.length
  ) {
    return {
      isMatched: false,
      tone: 'far',
      message:
        'Pastikan bayangan tampil dan jumlah titik bangun sesuai dengan Area Target.',
    };
  }

  // Vertex-to-nearest-target check (handles both ordered & symmetric polygons)
  const maxVertexError = transformedPoints.reduce((worst, pt) => {
    const nearest = targetPoints.reduce(
      (best, tp) => Math.min(best, Math.hypot(pt.x - tp.x, pt.y - tp.y)),
      Infinity
    );
    return Math.max(worst, nearest);
  }, 0);

  if (maxVertexError <= 0.35) {
    return {
      isMatched: true,
      tone: 'success',
      message: 'Berhasil! Bangun tepat berada di dalam Area Target! (+60 XP)',
    };
  }

  const curCenter = getCentroid(transformedPoints);
  const tgtCenter = getCentroid(targetPoints);
  const dx = tgtCenter.x - curCenter.x;
  const dy = tgtCenter.y - curCenter.y;
  const dist = Math.hypot(dx, dy);

  const hints: string[] = [];
  if (Math.abs(dx) >= 0.45) {
    const steps = Math.max(1, Math.round(Math.abs(dx)));
    hints.push(`${steps} langkah ke ${dx > 0 ? 'kanan' : 'kiri'}`);
  }
  if (Math.abs(dy) >= 0.45) {
    const steps = Math.max(1, Math.round(Math.abs(dy)));
    hints.push(`${steps} langkah ke ${dy > 0 ? 'atas' : 'bawah'}`);
  }

  const isClose = dist <= 2.6;

  if (hints.length === 0) {
    if (topic === 'rotasi') {
      return {
        isMatched: false,
        tone: 'close',
        message:
          'Sedikit lagi! Posisi pusat hampir pas — coba putar slider sudut θ agar orientasi sejajar Area Target.',
      };
    }
    if (topic === 'dilatasi') {
      return {
        isMatched: false,
        tone: 'close',
        message:
          'Sedikit lagi! Coba atur slider faktor skala k agar ukuran bangun pas menutupi Area Target.',
      };
    }
    return {
      isMatched: false,
      tone: 'close',
      message:
        'Sedikit lagi! Sesuaikan parameter transformasi agar seluruh sudut bangun masuk ke Area Target.',
    };
  }

  const movePhrase = hints.join(' dan ');
  if (topic === 'rotasi') {
    return {
      isMatched: false,
      tone: isClose ? 'close' : 'far',
      message: isClose
        ? `Sedikit lagi! Putar sudut θ agar bayangan bergeser ${movePhrase}.`
        : `Jauh dari target! Putar slider sudut θ supaya bayangan bergerak sekitar ${movePhrase}.`,
    };
  }

  return {
    isMatched: false,
    tone: isClose ? 'close' : 'far',
    message: isClose
      ? `Sedikit lagi! Coba geser ${movePhrase}.`
      : `Belum tepat di target! Coba geser ${movePhrase}.`,
  };
}
