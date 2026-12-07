import {
  Point2D,
  ReflectionAxis,
  TransformParams,
  TransformStepResult,
} from '../types/geometry';

export function roundClean(val: number): number {
  const rounded = Math.round(val * 1000) / 1000;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatNum(val: number): string {
  const clean = roundClean(val);
  if (Number.isInteger(clean)) {
    return String(clean);
  }
  return clean.toFixed(2).replace(/\.?0+$/, '');
}

export function formatPoint(p: Point2D): string {
  return `(${formatNum(p.x)}, ${formatNum(p.y)})`;
}

export function getReflectionLabel(axis: ReflectionAxis, h = 0, kLine = 0): string {
  switch (axis) {
    case 'x-axis':
      return 'Sumbu-X (y = 0)';
    case 'y-axis':
      return 'Sumbu-Y (x = 0)';
    case 'y-eq-x':
      return 'Garis y = x';
    case 'y-eq-neg-x':
      return 'Garis y = -x';
    case 'origin':
      return 'Titik Asal O(0, 0)';
    case 'x-eq-h':
      return `Garis x = ${formatNum(h)}`;
    case 'y-eq-k':
      return `Garis y = ${formatNum(kLine)}`;
  }
}

export function applyTransformToPoint(
  pt: Point2D,
  params: TransformParams
): TransformStepResult {
  const x = pt.x;
  const y = pt.y;
  const label = pt.label ? `${pt.label}'` : "P'";

  if (params.type === 'translasi') {
    const a = params.dx ?? 0;
    const b = params.dy ?? 0;
    const nx = roundClean(x + a);
    const ny = roundClean(y + b);
    return {
      original: pt,
      transformed: { x: nx, y: ny, label },
      formulaText: `(x', y') = (x + a, y + b)`,
      matrixText: `[x' y']ᵀ = [x y]ᵀ + [${formatNum(a)} ${formatNum(b)}]ᵀ`,
      steps: [
        `Diketahui titik ${pt.label || 'P'}(${formatNum(x)}, ${formatNum(y)}) dan vektor translasi T(${formatNum(a)}, ${formatNum(b)}).`,
        `x' = x + a = ${formatNum(x)} + (${formatNum(a)}) = ${formatNum(nx)}`,
        `y' = y + b = ${formatNum(y)} + (${formatNum(b)}) = ${formatNum(ny)}`,
        `Jadi, bayangan titik adalah ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
      ],
    };
  }

  if (params.type === 'refleksi') {
    const axis = params.axis ?? 'x-axis';
    const h = params.h ?? 0;
    const kLine = params.kLine ?? 0;
    let nx = x;
    let ny = y;
    let formulaText = '';
    let matrixText = '';
    let steps: string[] = [];

    switch (axis) {
      case 'x-axis':
        nx = roundClean(x);
        ny = roundClean(-y);
        formulaText = `(x', y') = (x, -y)`;
        matrixText = `[1  0; 0  -1] · [x; y]`;
        steps = [
          `Pencerminan terhadap Sumbu-X mengubah tanda koordinat y.`,
          `x' = ${formatNum(x)}, y' = -(${formatNum(y)}) = ${formatNum(ny)}`,
          `Bayangan: ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
        ];
        break;
      case 'y-axis':
        nx = roundClean(-x);
        ny = roundClean(y);
        formulaText = `(x', y') = (-x, y)`;
        matrixText = `[-1  0; 0  1] · [x; y]`;
        steps = [
          `Pencerminan terhadap Sumbu-Y mengubah tanda koordinat x.`,
          `x' = -(${formatNum(x)}) = ${formatNum(nx)}, y' = ${formatNum(y)}`,
          `Bayangan: ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
        ];
        break;
      case 'y-eq-x':
        nx = roundClean(y);
        ny = roundClean(x);
        formulaText = `(x', y') = (y, x)`;
        matrixText = `[0  1; 1  0] · [x; y]`;
        steps = [
          `Pencerminan terhadap garis y = x menukar posisi x dan y.`,
          `x' = y = ${formatNum(nx)}, y' = x = ${formatNum(ny)}`,
          `Bayangan: ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
        ];
        break;
      case 'y-eq-neg-x':
        nx = roundClean(-y);
        ny = roundClean(-x);
        formulaText = `(x', y') = (-y, -x)`;
        matrixText = `[0  -1; -1  0] · [x; y]`;
        steps = [
          `Pencerminan terhadap garis y = -x menukar posisi sekaligus membalik tanda.`,
          `x' = -(${formatNum(y)}) = ${formatNum(nx)}, y' = -(${formatNum(x)}) = ${formatNum(ny)}`,
          `Bayangan: ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
        ];
        break;
      case 'origin':
        nx = roundClean(-x);
        ny = roundClean(-y);
        formulaText = `(x', y') = (-x, -y)`;
        matrixText = `[-1  0; 0  -1] · [x; y]`;
        steps = [
          `Pencerminan terhadap titik asal O(0, 0) membalik tanda x dan y.`,
          `x' = -(${formatNum(x)}) = ${formatNum(nx)}, y' = -(${formatNum(y)}) = ${formatNum(ny)}`,
          `Bayangan: ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
        ];
        break;
      case 'x-eq-h':
        nx = roundClean(2 * h - x);
        ny = roundClean(y);
        formulaText = `(x', y') = (2h - x, y)`;
        matrixText = `x' = 2(${formatNum(h)}) - x, y' = y`;
        steps = [
          `Pencerminan terhadap garis vertikal x = ${formatNum(h)}.`,
          `x' = 2(${formatNum(h)}) - ${formatNum(x)} = ${formatNum(2 * h)} - ${formatNum(x)} = ${formatNum(nx)}`,
          `y' = ${formatNum(ny)} (tetap)`,
          `Bayangan: ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
        ];
        break;
      case 'y-eq-k':
        nx = roundClean(x);
        ny = roundClean(2 * kLine - y);
        formulaText = `(x', y') = (x, 2k - y)`;
        matrixText = `x' = x, y' = 2(${formatNum(kLine)}) - y`;
        steps = [
          `Pencerminan terhadap garis horizontal y = ${formatNum(kLine)}.`,
          `x' = ${formatNum(nx)} (tetap)`,
          `y' = 2(${formatNum(kLine)}) - ${formatNum(y)} = ${formatNum(2 * kLine)} - ${formatNum(y)} = ${formatNum(ny)}`,
          `Bayangan: ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
        ];
        break;
    }

    return {
      original: pt,
      transformed: { x: nx, y: ny, label },
      formulaText,
      matrixText,
      steps,
    };
  }

  if (params.type === 'rotasi') {
    const angle = params.angleDeg ?? 90;
    const cx = params.cx ?? 0;
    const cy = params.cy ?? 0;
    const rad = (angle * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const dx = x - cx;
    const dy = y - cy;
    const nx = roundClean(cx + dx * cosA - dy * sinA);
    const ny = roundClean(cy + dx * sinA + dy * cosA);

    const cosDisplay = formatNum(Math.abs(cosA) < 1e-10 ? 0 : cosA);
    const sinDisplay = formatNum(Math.abs(sinA) < 1e-10 ? 0 : sinA);

    return {
      original: pt,
      transformed: { x: nx, y: ny, label },
      formulaText: `x' = a + (x - a)cos θ - (y - b)sin θ,  y' = b + (x - a)sin θ + (y - b)cos θ`,
      matrixText: `[cos ${formatNum(angle)}°  -sin ${formatNum(angle)}°; sin ${formatNum(angle)}°  cos ${formatNum(angle)}°]`,
      steps: [
        `Rotasi sebesar θ = ${formatNum(angle)}° dengan pusat P(${formatNum(cx)}, ${formatNum(cy)}).`,
        `cos(${formatNum(angle)}°) ≈ ${cosDisplay}, sin(${formatNum(angle)}°) ≈ ${sinDisplay}`,
        `x' = ${formatNum(cx)} + (${formatNum(x)} - ${formatNum(cx)})(${cosDisplay}) - (${formatNum(y)} - ${formatNum(cy)})(${sinDisplay}) = ${formatNum(nx)}`,
        `y' = ${formatNum(cy)} + (${formatNum(x)} - ${formatNum(cx)})(${sinDisplay}) + (${formatNum(y)} - ${formatNum(cy)})(${cosDisplay}) = ${formatNum(ny)}`,
        `Bayangan: ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
      ],
    };
  }

  // Dilatasi
  const k = params.scale ?? 2;
  const cx = params.cx ?? 0;
  const cy = params.cy ?? 0;
  const nx = roundClean(cx + k * (x - cx));
  const ny = roundClean(cy + k * (y - cy));

  return {
    original: pt,
    transformed: { x: nx, y: ny, label },
    formulaText: `(x', y') = (a + k(x - a), b + k(y - b))`,
    matrixText: `[${formatNum(k)}  0; 0  ${formatNum(k)}] · [x - ${formatNum(cx)}; y - ${formatNum(cy)}] + [${formatNum(cx)}; ${formatNum(cy)}]`,
    steps: [
      `Dilatasi dengan faktor skala k = ${formatNum(k)} dan pusat P(${formatNum(cx)}, ${formatNum(cy)}).`,
      `x' = ${formatNum(cx)} + ${formatNum(k)} · (${formatNum(x)} - ${formatNum(cx)}) = ${formatNum(nx)}`,
      `y' = ${formatNum(cy)} + ${formatNum(k)} · (${formatNum(y)} - ${formatNum(cy)}) = ${formatNum(ny)}`,
      `Bayangan: ${label}(${formatNum(nx)}, ${formatNum(ny)}).`,
    ],
  };
}

export function applyTransformToPoints(
  points: Point2D[],
  params: TransformParams
): Point2D[] {
  return points.map((pt) => applyTransformToPoint(pt, params).transformed);
}

/**
 * Mengubah URL GeoGebra biasa atau kode <iframe> menjadi URL embed yang aman untuk iframe.
 */
export function parseGeoGebraInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';

  // Jika user menempelkan kode <iframe ... src="...">
  const iframeSrcMatch = trimmed.match(/src=["']([^"']+)["']/i);
  const candidate = iframeSrcMatch ? iframeSrcMatch[1].trim() : trimmed;

  // Jika sudah berupa URL iframe material GeoGebra
  if (candidate.includes('geogebra.org/material/iframe/')) {
    return candidate;
  }

  // Ekstrak ID dari URL seperti https://www.geogebra.org/m/abcd1234 atau /classic/abcd1234
  const materialMatch = candidate.match(
    /geogebra\.org\/(?:m|classic|graphing|geometry|3d)\/([a-zA-Z0-9]+)/i
  );
  if (materialMatch && materialMatch[1]) {
    const id = materialMatch[1];
    return `https://www.geogebra.org/material/iframe/id/${id}/width/1000/height/600/border/e2e8f0/sfsb/true/smb/false/stb/false/stbh/false/ai/false/asb/false/sri/false/rc/false/ld/false/sdz/true/ctl/false`;
  }

  // Fallback jika URL valid lainnya
  if (/^https?:\/\//i.test(candidate)) {
    return candidate;
  }

  return '';
}

export interface DetailedTransformExplanation {
  pointLabel: string;
  imageLabel: string;
  originalCoord: string;
  imageCoord: string;
  knownInfo: string[];
  generalFormula: string;
  matrixFormula: string;
  substitutionsX: string[];
  substitutionsY: string[];
  finalResult: string;
  interpretation: string;
}

export function buildDetailedTransformExplanation(
  pt: Point2D,
  params: TransformParams
): DetailedTransformExplanation {
  const x = pt.x;
  const y = pt.y;
  const pLbl = pt.label || 'A';
  const iLbl = `${pLbl}'`;
  const origStr = `${pLbl}(${formatNum(x)}, ${formatNum(y)})`;

  if (params.type === 'translasi') {
    const a = params.dx ?? 0;
    const b = params.dy ?? 0;
    const nx = roundClean(x + a);
    const ny = roundClean(y + b);

    const horizDesc =
      a === 0
        ? 'tidak bergeser secara horizontal'
        : a > 0
        ? `${formatNum(a)} satuan ke kanan`
        : `${formatNum(Math.abs(a))} satuan ke kiri`;
    const vertDesc =
      b === 0
        ? 'tidak bergeser secara vertikal'
        : b > 0
        ? `${formatNum(b)} satuan ke atas`
        : `${formatNum(Math.abs(b))} satuan ke bawah`;

    return {
      pointLabel: pLbl,
      imageLabel: iLbl,
      originalCoord: `(${formatNum(x)}, ${formatNum(y)})`,
      imageCoord: `(${formatNum(nx)}, ${formatNum(ny)})`,
      knownInfo: [
        `Koordinat titik awal: ${origStr} → x = ${formatNum(x)}, y = ${formatNum(y)}`,
        `Vektor translasi: T(${formatNum(a)}, ${formatNum(b)}) → a = ${formatNum(a)}, b = ${formatNum(b)}`,
      ],
      generalFormula: `T(a, b): (x, y) → (x + a, y + b)`,
      matrixFormula: `[x', y']ᵀ = [x, y]ᵀ + [${formatNum(a)}, ${formatNum(b)}]ᵀ`,
      substitutionsX: [
        `x' = x + a`,
        `x' = ${formatNum(x)} + ${a < 0 ? `(${formatNum(a)})` : formatNum(a)}`,
        `x' = ${formatNum(nx)}`,
      ],
      substitutionsY: [
        `y' = y + b`,
        `y' = ${formatNum(y)} + ${b < 0 ? `(${formatNum(b)})` : formatNum(b)}`,
        `y' = ${formatNum(ny)}`,
      ],
      finalResult: `${iLbl}(${formatNum(nx)}, ${formatNum(ny)})`,
      interpretation: `Titik ${pLbl} berpindah ${horizDesc} dan ${vertDesc}. Bentuk dan ukuran bangun tetap kongruen.`,
    };
  }

  if (params.type === 'refleksi') {
    const axis = params.axis ?? 'x-axis';
    const h = params.h ?? 0;
    const kLine = params.kLine ?? 0;
    const step = applyTransformToPoint(pt, params);
    const nx = step.transformed.x;
    const ny = step.transformed.y;
    const axisLabel = getReflectionLabel(axis, h, kLine);

    let generalFormula = '';
    let substitutionsX: string[] = [];
    let substitutionsY: string[] = [];
    let interpretation = '';

    switch (axis) {
      case 'x-axis':
        generalFormula = `(x, y) → (x, -y)`;
        substitutionsX = [`x' = x`, `x' = ${formatNum(x)}`];
        substitutionsY = [
          `y' = -y`,
          `y' = -(${formatNum(y)})`,
          `y' = ${formatNum(ny)}`,
        ];
        interpretation = `Titik ${pLbl} dicerminkan secara tegak lurus terhadap Sumbu X dengan jarak yang sama di sisi berlawanan.`;
        break;
      case 'y-axis':
        generalFormula = `(x, y) → (-x, y)`;
        substitutionsX = [
          `x' = -x`,
          `x' = -(${formatNum(x)})`,
          `x' = ${formatNum(nx)}`,
        ];
        substitutionsY = [`y' = y`, `y' = ${formatNum(y)}`];
        interpretation = `Titik ${pLbl} dicerminkan terhadap Sumbu Y; absis bertanda berlawanan sedangkan ordinat tetap.`;
        break;
      case 'y-eq-x':
        generalFormula = `(x, y) → (y, x)`;
        substitutionsX = [`x' = y`, `x' = ${formatNum(y)}`];
        substitutionsY = [`y' = x`, `y' = ${formatNum(x)}`];
        interpretation = `Pencerminan terhadap garis diagonal y = x menukar nilai koordinat x dan y.`;
        break;
      case 'y-eq-neg-x':
        generalFormula = `(x, y) → (-y, -x)`;
        substitutionsX = [
          `x' = -y`,
          `x' = -(${formatNum(y)})`,
          `x' = ${formatNum(nx)}`,
        ];
        substitutionsY = [
          `y' = -x`,
          `y' = -(${formatNum(x)})`,
          `y' = ${formatNum(ny)}`,
        ];
        interpretation = `Pencerminan terhadap garis y = -x menukar posisi x dan y sekaligus membalik tandanya.`;
        break;
      case 'origin':
        generalFormula = `(x, y) → (-x, -y)`;
        substitutionsX = [
          `x' = -x`,
          `x' = -(${formatNum(x)})`,
          `x' = ${formatNum(nx)}`,
        ];
        substitutionsY = [
          `y' = -y`,
          `y' = -(${formatNum(y)})`,
          `y' = ${formatNum(ny)}`,
        ];
        interpretation = `Titik ${pLbl} dicerminkan melalui titik asal O(0, 0) ke posisi simetris di kuadran berlawanan.`;
        break;
      case 'x-eq-h':
        generalFormula = `(x, y) → (2h - x, y)`;
        substitutionsX = [
          `x' = 2h - x`,
          `x' = 2(${formatNum(h)}) - ${x < 0 ? `(${formatNum(x)})` : formatNum(x)}`,
          `x' = ${formatNum(2 * h)} - ${x < 0 ? `(${formatNum(x)})` : formatNum(x)} = ${formatNum(nx)}`,
        ];
        substitutionsY = [`y' = y`, `y' = ${formatNum(y)}`];
        interpretation = `Jarak horizontal titik ${pLbl} ke garis vertikal x = ${formatNum(h)} sama dengan jarak garis tersebut ke ${iLbl}.`;
        break;
      case 'y-eq-k':
        generalFormula = `(x, y) → (x, 2k - y)`;
        substitutionsX = [`x' = x`, `x' = ${formatNum(x)}`];
        substitutionsY = [
          `y' = 2k - y`,
          `y' = 2(${formatNum(kLine)}) - ${y < 0 ? `(${formatNum(y)})` : formatNum(y)}`,
          `y' = ${formatNum(2 * kLine)} - ${y < 0 ? `(${formatNum(y)})` : formatNum(y)} = ${formatNum(ny)}`,
        ];
        interpretation = `Jarak vertikal titik ${pLbl} ke garis horizontal y = ${formatNum(kLine)} sama dengan jarak garis tersebut ke ${iLbl}.`;
        break;
    }

    return {
      pointLabel: pLbl,
      imageLabel: iLbl,
      originalCoord: `(${formatNum(x)}, ${formatNum(y)})`,
      imageCoord: `(${formatNum(nx)}, ${formatNum(ny)})`,
      knownInfo: [
        `Koordinat titik awal: ${origStr} → x = ${formatNum(x)}, y = ${formatNum(y)}`,
        `Garis / sumbu cermin: ${axisLabel}`,
      ],
      generalFormula: `M: ${generalFormula}`,
      matrixFormula: step.matrixText,
      substitutionsX,
      substitutionsY,
      finalResult: `${iLbl}(${formatNum(nx)}, ${formatNum(ny)})`,
      interpretation: `${interpretation} Ukuran tetap kongruen dengan orientasi terbalik.`,
    };
  }

  if (params.type === 'rotasi') {
    const angle = params.angleDeg ?? 90;
    const cx = params.cx ?? 0;
    const cy = params.cy ?? 0;
    const rad = (angle * Math.PI) / 180;
    const cosRaw = Math.cos(rad);
    const sinRaw = Math.sin(rad);
    const cosVal = Math.abs(cosRaw) < 1e-10 ? 0 : roundClean(cosRaw);
    const sinVal = Math.abs(sinRaw) < 1e-10 ? 0 : roundClean(sinRaw);
    const dxCenter = roundClean(x - cx);
    const dyCenter = roundClean(y - cy);
    const nx = roundClean(cx + dxCenter * cosRaw - dyCenter * sinRaw);
    const ny = roundClean(cy + dxCenter * sinRaw + dyCenter * cosRaw);

    const dirDesc =
      angle === 0
        ? 'tidak berputar (0°)'
        : angle > 0
        ? `${formatNum(angle)}° berlawanan arah jarum jam`
        : `${formatNum(Math.abs(angle))}° searah jarum jam`;

    return {
      pointLabel: pLbl,
      imageLabel: iLbl,
      originalCoord: `(${formatNum(x)}, ${formatNum(y)})`,
      imageCoord: `(${formatNum(nx)}, ${formatNum(ny)})`,
      knownInfo: [
        `Koordinat titik awal: ${origStr}`,
        `Pusat rotasi: P(${formatNum(cx)}, ${formatNum(cy)}) → a = ${formatNum(cx)}, b = ${formatNum(cy)}`,
        `Sudut rotasi: θ = ${formatNum(angle)}° (cos θ = ${formatNum(cosVal)}, sin θ = ${formatNum(sinVal)})`,
      ],
      generalFormula: `x' = a + (x - a)cos θ - (y - b)sin θ  |  y' = b + (x - a)sin θ + (y - b)cos θ`,
      matrixFormula: `[cos ${formatNum(angle)}°  -sin ${formatNum(angle)}°; sin ${formatNum(angle)}°  cos ${formatNum(angle)}°]`,
      substitutionsX: [
        `x' = a + (x - a)cos θ - (y - b)sin θ`,
        `x' = ${formatNum(cx)} + (${formatNum(x)} - ${formatNum(cx)})(${formatNum(cosVal)}) - (${formatNum(y)} - ${formatNum(cy)})(${formatNum(sinVal)})`,
        `x' = ${formatNum(cx)} + (${formatNum(roundClean(dxCenter * cosVal))}) - (${formatNum(roundClean(dyCenter * sinVal))})`,
        `x' = ${formatNum(nx)}`,
      ],
      substitutionsY: [
        `y' = b + (x - a)sin θ + (y - b)cos θ`,
        `y' = ${formatNum(cy)} + (${formatNum(x)} - ${formatNum(cx)})(${formatNum(sinVal)}) + (${formatNum(y)} - ${formatNum(cy)})(${formatNum(cosVal)})`,
        `y' = ${formatNum(cy)} + (${formatNum(roundClean(dxCenter * sinVal))}) + (${formatNum(roundClean(dyCenter * cosVal))})`,
        `y' = ${formatNum(ny)}`,
      ],
      finalResult: `${iLbl}(${formatNum(nx)}, ${formatNum(ny)})`,
      interpretation: `Titik ${pLbl} diputar ${dirDesc} mengelilingi pusat P(${formatNum(cx)}, ${formatNum(cy)}). Jarak ke pusat tetap sama dan bangun tetap kongruen.`,
    };
  }

  // Dilatasi
  const k = params.scale ?? 2;
  const cx = params.cx ?? 0;
  const cy = params.cy ?? 0;
  const dxCenter = roundClean(x - cx);
  const dyCenter = roundClean(y - cy);
  const nx = roundClean(cx + k * dxCenter);
  const ny = roundClean(cy + k * dyCenter);

  const absK = Math.abs(k);
  const scaleDesc =
    absK === 0
      ? 'menyusut ke titik pusat (k = 0)'
      : absK === 1
      ? 'mempertahankan ukuran bangun (|k| = 1)'
      : absK > 1
      ? `memperbesar jarak dan ukuran sisi sebesar ${formatNum(absK)}× (luas menjadi ${formatNum(roundClean(k * k))}×)`
      : `memperkecil jarak dan ukuran sisi sebesar ${formatNum(absK)}× (luas menjadi ${formatNum(roundClean(k * k))}×)`;

  const dirFlip =
    k < 0
      ? ' Karena k bertanda negatif, bayangan berada pada arah berlawanan dari pusat dilatasi.'
      : '';

  return {
    pointLabel: pLbl,
    imageLabel: iLbl,
    originalCoord: `(${formatNum(x)}, ${formatNum(y)})`,
    imageCoord: `(${formatNum(nx)}, ${formatNum(ny)})`,
    knownInfo: [
      `Koordinat titik awal: ${origStr}`,
      `Pusat dilatasi: P(${formatNum(cx)}, ${formatNum(cy)}) → a = ${formatNum(cx)}, b = ${formatNum(cy)}`,
      `Faktor skala: k = ${formatNum(k)}`,
    ],
    generalFormula: `D[P(a, b), k]: (x, y) → (a + k(x - a), b + k(y - b))`,
    matrixFormula: `[${formatNum(k)}  0; 0  ${formatNum(k)}] · [x - ${formatNum(cx)}; y - ${formatNum(cy)}] + [${formatNum(cx)}; ${formatNum(cy)}]`,
    substitutionsX: [
      `x' = a + k(x - a)`,
      `x' = ${formatNum(cx)} + (${formatNum(k)})(${formatNum(x)} - ${formatNum(cx)})`,
      `x' = ${formatNum(cx)} + (${formatNum(roundClean(k * dxCenter))})`,
      `x' = ${formatNum(nx)}`,
    ],
    substitutionsY: [
      `y' = b + k(y - b)`,
      `y' = ${formatNum(cy)} + (${formatNum(k)})(${formatNum(y)} - ${formatNum(cy)})`,
      `y' = ${formatNum(cy)} + (${formatNum(roundClean(k * dyCenter))})`,
      `y' = ${formatNum(ny)}`,
    ],
    finalResult: `${iLbl}(${formatNum(nx)}, ${formatNum(ny)})`,
    interpretation: `Dilatasi dari pusat P(${formatNum(cx)}, ${formatNum(cy)}) ${scaleDesc}.${dirFlip}`,
  };
}

export function formatTransformCommand(params: TransformParams): string {
  if (params.type === 'translasi') {
    return `T(${formatNum(params.dx ?? 0)}, ${formatNum(params.dy ?? 0)})`;
  }
  if (params.type === 'refleksi') {
    const axis = params.axis ?? 'x-axis';
    if (axis === 'x-axis') return 'M_x';
    if (axis === 'y-axis') return 'M_y';
    if (axis === 'y-eq-x') return 'M_{y=x}';
    if (axis === 'y-eq-neg-x') return 'M_{y=-x}';
    if (axis === 'origin') return 'M_O';
    if (axis === 'x-eq-h') return `M_{x=${formatNum(params.h ?? 0)}}`;
    return `M_{y=${formatNum(params.kLine ?? 0)}}`;
  }
  if (params.type === 'rotasi') {
    const cx = params.cx ?? 0;
    const cy = params.cy ?? 0;
    const ang = params.angleDeg ?? 90;
    const center =
      cx === 0 && cy === 0 ? 'O' : `(${formatNum(cx)}, ${formatNum(cy)})`;
    return `R(${center}, ${formatNum(ang)}°)`;
  }
  const cx = params.cx ?? 0;
  const cy = params.cy ?? 0;
  const k = params.scale ?? 1.5;
  const center =
    cx === 0 && cy === 0 ? 'O' : `(${formatNum(cx)}, ${formatNum(cy)})`;
  return `D[${center}, ${formatNum(k)}]`;
}

export type ParsedGeoGebraCommand =
  | { kind: 'transform'; params: TransformParams; normalized: string }
  | { kind: 'point'; label: string; x: number; y: number; normalized: string }
  | { kind: 'error'; message: string };

export function parseGeoGebraCommand(rawInput: string): ParsedGeoGebraCommand {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      kind: 'error',
      message: 'Masukkan rumus seperti T(3,2), M_y, R(O,90), D[O,2], atau A=(2,3).',
    };
  }

  // 1. Point assignment: A = (2, 3) or A(2, 3)
  const ptMatch = trimmed.match(
    /^([A-Za-z][A-Za-z0-9']*)\s*(?:=\s*)?\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)$/
  );
  if (
    ptMatch &&
    !['T', 'M', 'R', 'D'].includes(ptMatch[1].toUpperCase())
  ) {
    const label = ptMatch[1];
    const x = Math.max(-25, Math.min(25, Number(ptMatch[2])));
    const y = Math.max(-25, Math.min(25, Number(ptMatch[3])));
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return { kind: 'error', message: 'Koordinat titik tidak valid.' };
    }
    return {
      kind: 'point',
      label,
      x,
      y,
      normalized: `${label} = (${formatNum(x)}, ${formatNum(y)})`,
    };
  }

  // Compact string without spaces for transformation commands
  const compact = trimmed.replace(/\s+/g, '').replace(/°/g, '');

  // 2. Translation: T(a,b) or Translasi(a,b)
  const transMatch = compact.match(
    /^(?:T|Translasi)\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)$/i
  );
  if (transMatch) {
    const dx = Math.max(-20, Math.min(20, Number(transMatch[1])));
    const dy = Math.max(-20, Math.min(20, Number(transMatch[2])));
    const params: TransformParams = { type: 'translasi', dx, dy };
    return {
      kind: 'transform',
      params,
      normalized: formatTransformCommand(params),
    };
  }

  // 3. Reflection: M_x, M_y, M_{y=x}, M_{y=-x}, M_O, M_{x=h}, M_{y=k}
  if (/^M/i.test(compact)) {
    const inner = compact
      .replace(/^M/i, '')
      .replace(/^_/, '')
      .replace(/^\{(.*)\}$/, '$1')
      .replace(/^\((.*)\)$/, '$1')
      .toLowerCase();

    let params: TransformParams | null = null;
    if (inner === 'x' || inner === 'sumbux' || inner === 'y=0') {
      params = { type: 'refleksi', axis: 'x-axis' };
    } else if (inner === 'y' || inner === 'sumbuy' || inner === 'x=0') {
      params = { type: 'refleksi', axis: 'y-axis' };
    } else if (inner === 'y=x') {
      params = { type: 'refleksi', axis: 'y-eq-x' };
    } else if (inner === 'y=-x') {
      params = { type: 'refleksi', axis: 'y-eq-neg-x' };
    } else if (inner === 'o' || inner === '0' || inner === '0,0') {
      params = { type: 'refleksi', axis: 'origin' };
    } else {
      const xEq = inner.match(/^x=([+-]?\d+(?:\.\d+)?)$/);
      const yEq = inner.match(/^y=([+-]?\d+(?:\.\d+)?)$/);
      if (xEq) {
        const h = Math.max(-15, Math.min(15, Number(xEq[1])));
        params = { type: 'refleksi', axis: 'x-eq-h', h };
      } else if (yEq) {
        const kLine = Math.max(-15, Math.min(15, Number(yEq[1])));
        params = { type: 'refleksi', axis: 'y-eq-k', kLine };
      }
    }

    if (params) {
      return {
        kind: 'transform',
        params,
        normalized: formatTransformCommand(params),
      };
    }
  }

  // 4. Rotation: R(O, 90), R(0, -90), R((1,2), 90), R(90)
  if (/^R/i.test(compact)) {
    const rotCenterMatch = compact.match(
      /^R\(\(([-+]?\d+(?:\.\d+)?),([-+]?\d+(?:\.\d+)?)\),([-+]?\d+(?:\.\d+)?)\)$/i
    );
    const rotOriginMatch = compact.match(
      /^R\((?:O|0),([-+]?\d+(?:\.\d+)?)\)$/i
    );
    const rotShortMatch = compact.match(/^R\(([-+]?\d+(?:\.\d+)?)\)$/i);

    let params: TransformParams | null = null;
    if (rotCenterMatch) {
      params = {
        type: 'rotasi',
        cx: Math.max(-15, Math.min(15, Number(rotCenterMatch[1]))),
        cy: Math.max(-15, Math.min(15, Number(rotCenterMatch[2]))),
        angleDeg: Number(rotCenterMatch[3]),
      };
    } else if (rotOriginMatch) {
      params = {
        type: 'rotasi',
        cx: 0,
        cy: 0,
        angleDeg: Number(rotOriginMatch[1]),
      };
    } else if (rotShortMatch) {
      params = {
        type: 'rotasi',
        cx: 0,
        cy: 0,
        angleDeg: Number(rotShortMatch[1]),
      };
    }

    if (params) {
      return {
        kind: 'transform',
        params,
        normalized: formatTransformCommand(params),
      };
    }
  }

  // 5. Dilation: D[O, 2], D(0, 1.5), D[(1,2), 0.5], D[2]
  if (/^D/i.test(compact)) {
    const dilCenterMatch = compact.match(
      /^D[\[(]\(([-+]?\d+(?:\.\d+)?),([-+]?\d+(?:\.\d+)?)\),([-+]?\d+(?:\.\d+)?)[\])]$/i
    );
    const dilOriginMatch = compact.match(
      /^D[\[(](?:O|0),([-+]?\d+(?:\.\d+)?)[\])]$/i
    );
    const dilShortMatch = compact.match(
      /^D[\[(]([-+]?\d+(?:\.\d+)?)[\])]$/i
    );

    let params: TransformParams | null = null;
    if (dilCenterMatch) {
      params = {
        type: 'dilatasi',
        cx: Math.max(-15, Math.min(15, Number(dilCenterMatch[1]))),
        cy: Math.max(-15, Math.min(15, Number(dilCenterMatch[2]))),
        scale: Math.max(-5, Math.min(5, Number(dilCenterMatch[3]))),
      };
    } else if (dilOriginMatch) {
      params = {
        type: 'dilatasi',
        cx: 0,
        cy: 0,
        scale: Math.max(-5, Math.min(5, Number(dilOriginMatch[1]))),
      };
    } else if (dilShortMatch) {
      params = {
        type: 'dilatasi',
        cx: 0,
        cy: 0,
        scale: Math.max(-5, Math.min(5, Number(dilShortMatch[1]))),
      };
    }

    if (params) {
      return {
        kind: 'transform',
        params,
        normalized: formatTransformCommand(params),
      };
    }
  }

  return {
    kind: 'error',
    message:
      'Format tidak dikenali. Contoh: T(3,2), M_y, M_{y=x}, R(O,90), D[O,2], atau A=(2,3).',
  };
}
