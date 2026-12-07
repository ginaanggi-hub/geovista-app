import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Crosshair,
  Eye,
  EyeOff,
  Grid3X3,
  Hand,
  Magnet,
  Maximize2,
  Minimize2,
  MousePointerClick,
  MoveDiagonal2,
  Play,
  Ruler,
  Save,
  Share2,
  Target,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CanvasMeasurementReadout,
  Point2D,
  TargetZoneOverlay,
  TransformParams,
} from '../types/geometry';
import { formatNum } from '../utils/geometryMath';

const CANVAS_SNAPSHOT_STORAGE_KEY = 'geovista_canvas_snapshot_v1';

interface CartesianCanvasProps {
  originalPoints: Point2D[];
  transformedPoints?: Point2D[];
  secondaryPoints?: Point2D[];
  transformParams?: TransformParams;
  minRange?: number;
  onDragOriginalPoint?: (index: number, nextPoint: Point2D) => void;
  onCanvasAddPoint?: (point: Point2D) => void;
  addPointMode?: boolean;
  onToggleAddPointMode?: () => void;
  showGuides?: boolean;
  heightClass?: string;
  caption?: string;
  showToolbar?: boolean;
  isDark?: boolean;
  animationKey?: string | number;
  onMeasurementChange?: (measurement: CanvasMeasurementReadout) => void;
  onSaveSnapshot?: () => void;
  targetZone?: TargetZoneOverlay | null;
  challengeActive?: boolean;
  onToggleChallenge?: () => void;
}

export default function CartesianCanvas({
  originalPoints,
  transformedPoints = [],
  secondaryPoints = [],
  transformParams,
  minRange = 8,
  onDragOriginalPoint,
  onCanvasAddPoint,
  addPointMode = false,
  onToggleAddPointMode,
  showGuides: initialShowGuides = true,
  heightClass = 'h-[400px] sm:h-[460px]',
  caption,
  showToolbar = true,
  isDark: isDarkProp,
  animationKey,
  onMeasurementChange,
  onSaveSnapshot,
  targetZone,
  challengeActive = false,
  onToggleChallenge,
}: CartesianCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [hoverCoords, setHoverCoords] = useState<Point2D | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);
  const [canvasToast, setCanvasToast] = useState<string | null>(null);

  // Interactive GeoGebra-like viewport state
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isPanning, setIsPanning] = useState(false);
  const [panToolActive, setPanToolActive] = useState(false);
  const panStartRef = useRef<{
    svgX: number;
    svgY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);

  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showGuides, setShowGuides] = useState(initialShowGuides);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [measureTool, setMeasureTool] = useState<'none' | 'ruler' | 'protractor'>(
    'none'
  );
  const [rulerPoints, setRulerPoints] = useState<Point2D[]>([]);
  const [protractorPoints, setProtractorPoints] = useState<Point2D[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activePointersRef = useRef<
    Map<number, { clientX: number; clientY: number }>
  >(new Map());
  const pinchStateRef = useRef<{
    startDist: number;
    startZoom: number;
    startMidSvgX: number;
    startMidSvgY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);

  const [detectedDark, setDetectedDark] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  );

  useEffect(() => {
    if (isDarkProp !== undefined) {
      setDetectedDark(isDarkProp);
      return;
    }
    const observer = new MutationObserver(() => {
      setDetectedDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    setDetectedDark(document.documentElement.classList.contains('dark'));
    return () => observer.disconnect();
  }, [isDarkProp]);

  const isDark = isDarkProp ?? detectedDark;

  // Smooth animation of transformedPoints when transformation parameters/mode change
  const [animatedTransformed, setAnimatedTransformed] =
    useState<Point2D[]>(transformedPoints);
  const prevAnimatedRef = useRef<Point2D[]>(transformedPoints);
  const prevTypeRef = useRef<string | undefined>(transformParams?.type);
  const prevReplayRef = useRef<number>(0);
  const prevAnimKeyRef = useRef<string | number | undefined>(animationKey);

  useEffect(() => {
    const isReplaying =
      replayNonce !== prevReplayRef.current ||
      animationKey !== prevAnimKeyRef.current;
    const typeChanged = transformParams?.type !== prevTypeRef.current;

    prevReplayRef.current = replayNonce;
    prevAnimKeyRef.current = animationKey;
    prevTypeRef.current = transformParams?.type;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (
      draggingIndex !== null ||
      reduceMotion ||
      transformedPoints.length === 0
    ) {
      prevAnimatedRef.current = transformedPoints;
      setAnimatedTransformed(transformedPoints);
      return;
    }

    const fromPoints =
      (isReplaying || typeChanged) &&
      originalPoints.length === transformedPoints.length
        ? originalPoints
        : prevAnimatedRef.current.length === transformedPoints.length
        ? prevAnimatedRef.current
        : transformedPoints;

    const changed = fromPoints.some(
      (p, idx) =>
        Math.abs(p.x - transformedPoints[idx].x) > 1e-4 ||
        Math.abs(p.y - transformedPoints[idx].y) > 1e-4
    );

    if (!changed) {
      prevAnimatedRef.current = transformedPoints;
      setAnimatedTransformed(transformedPoints);
      return;
    }

    let rafId = 0;
    const duration = isReplaying || typeChanged ? 420 : 120;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const interpolated = transformedPoints.map((target, idx) => {
        const src = fromPoints[idx] ?? target;
        return {
          ...target,
          x: src.x + (target.x - src.x) * eased,
          y: src.y + (target.y - src.y) * eased,
        };
      });
      prevAnimatedRef.current = interpolated;
      setAnimatedTransformed(interpolated);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevAnimatedRef.current = transformedPoints;
        setAnimatedTransformed(transformedPoints);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [
    transformedPoints,
    originalPoints,
    transformParams?.type,
    draggingIndex,
    replayNonce,
    animationKey,
  ]);

  const renderedTransformed =
    animatedTransformed.length === transformedPoints.length
      ? animatedTransformed
      : transformedPoints;

  const baseRange = useMemo(() => {
    const allPts = [
      ...originalPoints,
      ...transformedPoints,
      ...secondaryPoints,
      ...(targetZone?.points ?? []),
    ];
    if (transformParams?.cx !== undefined && transformParams?.cy !== undefined) {
      allPts.push({ x: transformParams.cx, y: transformParams.cy });
    }
    let maxAbs = minRange;
    for (const p of allPts) {
      if (Number.isFinite(p.x)) {
        maxAbs = Math.max(maxAbs, Math.ceil(Math.abs(p.x)) + 2);
      }
      if (Number.isFinite(p.y)) {
        maxAbs = Math.max(maxAbs, Math.ceil(Math.abs(p.y)) + 2);
      }
    }
    return Math.min(Math.max(maxAbs, minRange), 40);
  }, [
    originalPoints,
    transformedPoints,
    secondaryPoints,
    transformParams,
    minRange,
  ]);

  const viewHalfSpan = Math.max(3, Math.min(48, baseRange / zoomScale));
  const minX = panOffset.x - viewHalfSpan;
  const maxX = panOffset.x + viewHalfSpan;
  const minY = panOffset.y - viewHalfSpan;
  const maxY = panOffset.y + viewHalfSpan;

  const size = 480;
  const padding = 28;
  const plotSize = size - padding * 2;
  const pxPerUnit = plotSize / (viewHalfSpan * 2);

  const toSvgX = (x: number) => padding + (x - minX) * pxPerUnit;
  const toSvgY = (y: number) => padding + (maxY - y) * pxPerUnit;

  // Pixel-exact conversion from client coordinates to SVG user space (viewBox 0..480)
  const clientToSvgPoint = (
    clientX: number,
    clientY: number
  ): { sx: number; sy: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const transformed = pt.matrixTransform(ctm.inverse());
      return { sx: transformed.x, sy: transformed.y };
    }
    const rect = svg.getBoundingClientRect();
    return {
      sx: ((clientX - rect.left) / rect.width) * size,
      sy: ((clientY - rect.top) / rect.height) * size,
    };
  };

  // Non-passive mouse-wheel zoom so scrolling over the canvas zooms without scrolling the page
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !showToolbar) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.9;
      setZoomScale((prev) => Math.max(0.4, Math.min(2.8, prev * factor)));
    };

    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [showToolbar]);

  const toMathCoords = (clientX: number, clientY: number): Point2D | null => {
    const svgPt = clientToSvgPoint(clientX, clientY);
    if (!svgPt) return null;
    const rawX = minX + (svgPt.sx - padding) / pxPerUnit;
    const rawY = maxY - (svgPt.sy - padding) / pxPerUnit;
    const mx = snapToGrid ? Math.round(rawX) : Math.round(rawX * 4) / 4;
    const my = snapToGrid ? Math.round(rawY) : Math.round(rawY * 4) / 4;
    return {
      x: Math.max(-36, Math.min(36, mx)),
      y: Math.max(-36, Math.min(36, my)),
    };
  };

  const resolveSnappedVertexOrGrid = (
    clientX: number,
    clientY: number
  ): Point2D | null => {
    const svgPt = clientToSvgPoint(clientX, clientY);
    if (!svgPt) return null;
    const rawX = minX + (svgPt.sx - padding) / pxPerUnit;
    const rawY = maxY - (svgPt.sy - padding) / pxPerUnit;

    for (const pt of originalPoints) {
      if (Math.hypot(pt.x - rawX, pt.y - rawY) <= 0.6) {
        return { x: pt.x, y: pt.y, label: pt.label };
      }
    }
    for (const pt of renderedTransformed) {
      if (Math.hypot(pt.x - rawX, pt.y - rawY) <= 0.6) {
        return { x: pt.x, y: pt.y, label: pt.label };
      }
    }
    return toMathCoords(clientX, clientY);
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.set(e.pointerId, {
      clientX: e.clientX,
      clientY: e.clientY,
    });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(
        pts[1].clientX - pts[0].clientX,
        pts[1].clientY - pts[0].clientY
      );
      const midClientX = (pts[0].clientX + pts[1].clientX) / 2;
      const midClientY = (pts[0].clientY + pts[1].clientY) / 2;
      const midSvg = clientToSvgPoint(midClientX, midClientY);
      if (midSvg && dist > 8) {
        setDraggingIndex(null);
        setIsPanning(true);
        panStartRef.current = null;
        pinchStateRef.current = {
          startDist: dist,
          startZoom: zoomScale,
          startMidSvgX: midSvg.sx,
          startMidSvgY: midSvg.sy,
          startPanX: panOffset.x,
          startPanY: panOffset.y,
        };
      }
      return;
    }

    if (draggingIndex !== null) return;

    const isTouchPan = e.pointerType === 'touch' && !addPointMode;
    if (panToolActive || e.button === 1 || e.shiftKey || isTouchPan) {
      const svgPt = clientToSvgPoint(e.clientX, e.clientY);
      if (!svgPt) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsPanning(true);
      panStartRef.current = {
        svgX: svgPt.sx,
        svgY: svgPt.sy,
        startPanX: panOffset.x,
        startPanY: panOffset.y,
      };
      return;
    }

    if (measureTool === 'ruler') {
      const picked = resolveSnappedVertexOrGrid(e.clientX, e.clientY);
      if (picked) {
        setRulerPoints((prev) => (prev.length >= 2 ? [picked] : [...prev, picked]));
      }
      return;
    }

    if (measureTool === 'protractor') {
      const picked = resolveSnappedVertexOrGrid(e.clientX, e.clientY);
      if (picked) {
        setProtractorPoints((prev) =>
          prev.length >= 3 ? [picked] : [...prev, picked]
        );
      }
      return;
    }

    if (addPointMode && onCanvasAddPoint) {
      const coords = toMathCoords(e.clientX, e.clientY);
      if (coords) {
        onCanvasAddPoint(coords);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const hoverSvg = clientToSvgPoint(e.clientX, e.clientY);
    if (hoverSvg) {
      const rawX = minX + (hoverSvg.sx - padding) / pxPerUnit;
      const rawY = maxY - (hoverSvg.sy - padding) / pxPerUnit;
      if (
        hoverSvg.sx >= padding &&
        hoverSvg.sx <= size - padding &&
        hoverSvg.sy >= padding &&
        hoverSvg.sy <= size - padding
      ) {
        setHoverCoords({
          x: Math.round(rawX * 10) / 10,
          y: Math.round(rawY * 10) / 10,
        });
      } else {
        setHoverCoords(null);
      }
    }

    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, {
        clientX: e.clientX,
        clientY: e.clientY,
      });
    }

    if (activePointersRef.current.size === 2 && pinchStateRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(
        pts[1].clientX - pts[0].clientX,
        pts[1].clientY - pts[0].clientY
      );
      const ratio = dist / Math.max(10, pinchStateRef.current.startDist);
      const nextZoom = Math.max(
        0.4,
        Math.min(2.8, pinchStateRef.current.startZoom * ratio)
      );
      setZoomScale(nextZoom);

      const midClientX = (pts[0].clientX + pts[1].clientX) / 2;
      const midClientY = (pts[0].clientY + pts[1].clientY) / 2;
      const midSvg = clientToSvgPoint(midClientX, midClientY);
      if (midSvg) {
        const dxSvg = midSvg.sx - pinchStateRef.current.startMidSvgX;
        const dySvg = midSvg.sy - pinchStateRef.current.startMidSvgY;
        const nextSpan = Math.max(3, Math.min(48, baseRange / nextZoom));
        const nextPxPerUnit = plotSize / (nextSpan * 2);
        setPanOffset({
          x: Math.max(
            -24,
            Math.min(
              24,
              pinchStateRef.current.startPanX - dxSvg / nextPxPerUnit
            )
          ),
          y: Math.max(
            -24,
            Math.min(
              24,
              pinchStateRef.current.startPanY + dySvg / nextPxPerUnit
            )
          ),
        });
      }
      return;
    }

    if (isPanning && panStartRef.current) {
      const svgPt = clientToSvgPoint(e.clientX, e.clientY);
      if (!svgPt) return;
      const dxSvg = svgPt.sx - panStartRef.current.svgX;
      const dySvg = svgPt.sy - panStartRef.current.svgY;
      const dxMath = dxSvg / pxPerUnit;
      const dyMath = dySvg / pxPerUnit;
      setPanOffset({
        x: Math.max(-24, Math.min(24, panStartRef.current.startPanX - dxMath)),
        y: Math.max(-24, Math.min(24, panStartRef.current.startPanY + dyMath)),
      });
      return;
    }

    if (draggingIndex === null || !onDragOriginalPoint) return;
    const coords = toMathCoords(e.clientX, e.clientY);
    if (!coords) return;
    const prev = originalPoints[draggingIndex];
    if (!prev) return;
    onDragOriginalPoint(draggingIndex, {
      ...prev,
      x: coords.x,
      y: coords.y,
    });
  };

  const handlePointerUp = (e?: React.PointerEvent<SVGSVGElement>) => {
    if (e) {
      activePointersRef.current.delete(e.pointerId);
    } else {
      activePointersRef.current.clear();
    }
    if (activePointersRef.current.size < 2) {
      pinchStateRef.current = null;
    }
    if (activePointersRef.current.size === 0) {
      setDraggingIndex(null);
      setIsPanning(false);
      panStartRef.current = null;
    }
  };

  const handleResetView = () => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    setPanToolActive(false);
  };

  const handleZoomToFit = () => {
    const allVisiblePts = [
      ...originalPoints,
      ...transformedPoints,
      ...secondaryPoints,
    ];
    if (transformParams?.cx !== undefined && transformParams?.cy !== undefined) {
      allVisiblePts.push({ x: transformParams.cx, y: transformParams.cy });
    }
    if (allVisiblePts.length === 0) {
      handleResetView();
      return;
    }

    let minPx = Infinity;
    let maxPx = -Infinity;
    let minPy = Infinity;
    let maxPy = -Infinity;
    for (const p of allVisiblePts) {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      minPx = Math.min(minPx, p.x);
      maxPx = Math.max(maxPx, p.x);
      minPy = Math.min(minPy, p.y);
      maxPy = Math.max(maxPy, p.y);
    }

    if (!Number.isFinite(minPx)) {
      handleResetView();
      return;
    }

    const centerX = (minPx + maxPx) / 2;
    const centerY = (minPy + maxPy) / 2;
    const halfW = (maxPx - minPx) / 2;
    const halfH = (maxPy - minPy) / 2;
    const neededHalfSpan = Math.max(3.5, Math.max(halfW, halfH) + 1.8);
    const targetZoom = Math.max(0.4, Math.min(2.8, baseRange / neededHalfSpan));

    setPanOffset({
      x: Math.max(-24, Math.min(24, Math.round(centerX * 10) / 10)),
      y: Math.max(-24, Math.min(24, Math.round(centerY * 10) / 10)),
    });
    setZoomScale(targetZoom);
  };

  useEffect(() => {
    if (!canvasToast) return;
    const timer = window.setTimeout(() => setCanvasToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [canvasToast]);

  const handleSaveCanvasSnapshot = () => {
    try {
      const payload = {
        originalPoints,
        transformedPoints,
        transformParams: transformParams ?? null,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(CANVAS_SNAPSHOT_STORAGE_KEY, JSON.stringify(payload));
      onSaveSnapshot?.();
      setCanvasToast('Status objek & transformasi tersimpan!');
    } catch {
      setCanvasToast('Gagal menyimpan ke penyimpanan lokal.');
    }
  };

  const handleShareCanvas = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : 'https://geovista.app';
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      // Fallback safely when clipboard permission is unavailable in sandboxed iframe
    }
    setCanvasToast('Tautan berhasil disalin!');
  };

  const liveMeasurement = useMemo<CanvasMeasurementReadout>(() => {
    if (measureTool === 'ruler') {
      if (rulerPoints.length === 2) {
        const [p1, p2] = rulerPoints;
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const l1 = p1.label || 'P₁';
        const l2 = p2.label || 'P₂';
        return {
          mode: 'ruler',
          items: [
            {
              id: 'ruler-custom',
              label: `Panjang ${l1}${l2}`,
              value: `${formatNum(dist)} satuan`,
            },
          ],
        };
      }
      if (rulerPoints.length === 1) {
        const p1 = rulerPoints[0];
        return {
          mode: 'ruler',
          items: [
            {
              id: 'ruler-pending',
              label: `Titik awal ${p1.label || 'P₁'}`,
              value: `(${formatNum(p1.x)}, ${formatNum(p1.y)}) — pilih titik ke-2`,
            },
          ],
        };
      }
      if (originalPoints.length >= 2) {
        const edgeCount =
          originalPoints.length === 2 ? 1 : originalPoints.length;
        const items = Array.from({ length: edgeCount }).map((_, idx) => {
          const a = originalPoints[idx];
          const b = originalPoints[(idx + 1) % originalPoints.length];
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          const la = a.label || `P${idx + 1}`;
          const lb = b.label || `P${((idx + 1) % originalPoints.length) + 1}`;
          return {
            id: `ruler-edge-${idx}`,
            label: `Panjang ${la}${lb}`,
            value: `${formatNum(dist)} satuan`,
          };
        });
        return { mode: 'ruler', items };
      }
    }

    if (measureTool === 'protractor') {
      const calcDeg = (p1: Point2D, vertex: Point2D, p2: Point2D) => {
        const v1x = p1.x - vertex.x;
        const v1y = p1.y - vertex.y;
        const v2x = p2.x - vertex.x;
        const v2y = p2.y - vertex.y;
        const m1 = Math.hypot(v1x, v1y);
        const m2 = Math.hypot(v2x, v2y);
        const cosA =
          m1 > 0 && m2 > 0
            ? Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)))
            : 1;
        return Math.acos(cosA) * (180 / Math.PI);
      };

      if (protractorPoints.length === 3) {
        const [p1, vertex, p2] = protractorPoints;
        const deg = calcDeg(p1, vertex, p2);
        const l1 = p1.label || 'P₁';
        const lv = vertex.label || 'V';
        const l2 = p2.label || 'P₂';
        return {
          mode: 'protractor',
          items: [
            {
              id: 'prot-custom',
              label: `Sudut ∠${l1}${lv}${l2}`,
              value: `${deg.toFixed(1)}°`,
            },
          ],
        };
      }

      if (protractorPoints.length > 0) {
        return {
          mode: 'protractor',
          items: [
            {
              id: 'prot-pending',
              label: 'Busur Derajat',
              value: `${protractorPoints.length}/3 titik dipilih`,
            },
          ],
        };
      }

      if (originalPoints.length >= 3) {
        const p1 = originalPoints[0];
        const vertex = originalPoints[1];
        const p2 = originalPoints[2];
        const deg = calcDeg(p1, vertex, p2);
        const l1 = p1.label || 'A';
        const lv = vertex.label || 'B';
        const l2 = p2.label || 'C';
        return {
          mode: 'protractor',
          items: [
            {
              id: 'prot-auto',
              label: `Sudut ∠${l1}${lv}${l2}`,
              value: `${deg.toFixed(1)}°`,
            },
          ],
        };
      }
    }

    return { mode: 'none', items: [] };
  }, [measureTool, rulerPoints, protractorPoints, originalPoints]);

  useEffect(() => {
    onMeasurementChange?.(liveMeasurement);
  }, [liveMeasurement, onMeasurementChange]);

  const gridLinesX = useMemo(() => {
    const start = Math.ceil(minX);
    const end = Math.floor(maxX);
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }, [minX, maxX]);

  const gridLinesY = useMemo(() => {
    const start = Math.ceil(minY);
    const end = Math.floor(maxY);
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }, [minY, maxY]);

  const tickStep = viewHalfSpan > 22 ? 5 : viewHalfSpan > 12 ? 2 : 1;

  const buildPolygonPoints = (pts: Point2D[]) =>
    pts.map((p) => `${toSvgX(p.x)},${toSvgY(p.y)}`).join(' ');

  const colors = {
    bg: '#FFFFFF',
    grid: 'rgba(148, 163, 184, 0.24)',
    axis: '#312E81',
    tickText: '#475569',
    origStroke: '#DB2777',
    origFill: '#F472B6',
    origLabel: '#9D174D',
    transStroke: '#059669',
    transFill: '#34D399',
    transLabel: '#065F46',
    secStroke: '#EA580C',
    secFill: '#FDBA74',
    secLabel: '#9A3412',
    guideLine: '#94A3B8',
    pointBorder: '#FFFFFF',
    centerFill: '#F97316',
    centerLabel: '#C2410C',
  };

  const renderGuides = () => {
    if (!showGuides || !transformParams) return null;

    if (transformParams.type === 'translasi') {
      return originalPoints.map((pt, idx) => {
        const target = renderedTransformed[idx];
        if (!target) return null;
        return (
          <line
            key={`vec-${idx}`}
            x1={toSvgX(pt.x)}
            y1={toSvgY(pt.y)}
            x2={toSvgX(target.x)}
            y2={toSvgY(target.y)}
            stroke={colors.transStroke}
            strokeWidth="1.6"
            strokeDasharray="4 4"
            markerEnd="url(#arrow-transform)"
            opacity="0.85"
          />
        );
      });
    }

    if (transformParams.type === 'refleksi') {
      const axis = transformParams.axis ?? 'x-axis';
      const h = transformParams.h ?? 0;
      const kLine = transformParams.kLine ?? 0;
      let lineCoords: { x1: number; y1: number; x2: number; y2: number } | null =
        null;

      if (axis === 'x-axis') {
        lineCoords = { x1: minX, y1: 0, x2: maxX, y2: 0 };
      } else if (axis === 'y-axis') {
        lineCoords = { x1: 0, y1: minY, x2: 0, y2: maxY };
      } else if (axis === 'y-eq-x') {
        const dMin = Math.min(minX, minY);
        const dMax = Math.max(maxX, maxY);
        lineCoords = { x1: dMin, y1: dMin, x2: dMax, y2: dMax };
      } else if (axis === 'y-eq-neg-x') {
        const dMin = Math.min(minX, -maxY);
        const dMax = Math.max(maxX, -minY);
        lineCoords = { x1: dMin, y1: -dMin, x2: dMax, y2: -dMax };
      } else if (axis === 'x-eq-h') {
        lineCoords = { x1: h, y1: minY, x2: h, y2: maxY };
      } else if (axis === 'y-eq-k') {
        lineCoords = { x1: minX, y1: kLine, x2: maxX, y2: kLine };
      }

      return (
        <g>
          {lineCoords && (
            <line
              x1={toSvgX(lineCoords.x1)}
              y1={toSvgY(lineCoords.y1)}
              x2={toSvgX(lineCoords.x2)}
              y2={toSvgY(lineCoords.y2)}
              stroke={colors.origStroke}
              strokeWidth="2.2"
              strokeDasharray="6 4"
            />
          )}
          {axis === 'origin' && (
            <g>
              <circle
                cx={toSvgX(0)}
                cy={toSvgY(0)}
                r={5.5}
                fill={colors.centerFill}
                stroke={colors.pointBorder}
                strokeWidth="1.5"
              />
              <text
                x={toSvgX(0) + 7}
                y={toSvgY(0) - 7}
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fill={colors.centerLabel}
                fontWeight="600"
              >
                O(0,0)
              </text>
            </g>
          )}
          {originalPoints.map((pt, idx) => {
            const target = renderedTransformed[idx];
            if (!target) return null;
            return (
              <line
                key={`ref-${idx}`}
                x1={toSvgX(pt.x)}
                y1={toSvgY(pt.y)}
                x2={toSvgX(target.x)}
                y2={toSvgY(target.y)}
                stroke={colors.guideLine}
                strokeWidth="1.3"
                strokeDasharray="3 3"
              />
            );
          })}
        </g>
      );
    }

    if (transformParams.type === 'rotasi') {
      const cx = transformParams.cx ?? 0;
      const cy = transformParams.cy ?? 0;
      const ang = transformParams.angleDeg ?? 0;

      return (
        <g>
          <circle
            cx={toSvgX(cx)}
            cy={toSvgY(cy)}
            r={5.5}
            fill={colors.centerFill}
            stroke={colors.pointBorder}
            strokeWidth="1.5"
          />
          <text
            x={toSvgX(cx) + 7}
            y={toSvgY(cy) - 7}
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
            fill={colors.centerLabel}
            fontWeight="600"
          >
            Pusat({formatNum(cx)},{formatNum(cy)})
          </text>

          {/* Connecting lines and arcs */}
          {originalPoints.map((pt, idx) => {
            const target = renderedTransformed[idx];
            if (!target) return null;
            const rMath = Math.hypot(pt.x - cx, pt.y - cy);
            let arcPath = '';
            if (rMath > 0.1) {
              const rSvg = rMath * pxPerUnit;
              const absAng = Math.abs(ang) % 360;
              if (absAng > 0 && absAng < 359) {
                const largeArc = absAng > 180 ? 1 : 0;
                const sweep = ang >= 0 ? 0 : 1;
                arcPath = `M ${toSvgX(pt.x)} ${toSvgY(
                  pt.y
                )} A ${rSvg} ${rSvg} 0 ${largeArc} ${sweep} ${toSvgX(
                  target.x
                )} ${toSvgY(target.y)}`;
              }
            }

            return (
              <g key={`rot-guide-${idx}`}>
                {idx === 0 && (
                  <>
                    <line
                      x1={toSvgX(cx)}
                      y1={toSvgY(cy)}
                      x2={toSvgX(pt.x)}
                      y2={toSvgY(pt.y)}
                      stroke={colors.origStroke}
                      strokeWidth="1.3"
                      strokeDasharray="3 3"
                      opacity="0.7"
                    />
                    <line
                      x1={toSvgX(cx)}
                      y1={toSvgY(cy)}
                      x2={toSvgX(target.x)}
                      y2={toSvgY(target.y)}
                      stroke={colors.transStroke}
                      strokeWidth="1.3"
                      strokeDasharray="3 3"
                      opacity="0.8"
                    />
                  </>
                )}
                {arcPath && (
                  <path
                    d={arcPath}
                    fill="none"
                    stroke={idx === 0 ? colors.centerFill : colors.guideLine}
                    strokeWidth={idx === 0 ? '1.8' : '1.1'}
                    strokeDasharray="4 3"
                    markerEnd={idx === 0 ? 'url(#arrow-transform)' : undefined}
                    opacity={idx === 0 ? 0.95 : 0.45}
                  />
                )}
              </g>
            );
          })}
        </g>
      );
    }

    if (transformParams.type === 'dilatasi') {
      const cx = transformParams.cx ?? 0;
      const cy = transformParams.cy ?? 0;
      return (
        <g>
          <circle
            cx={toSvgX(cx)}
            cy={toSvgY(cy)}
            r={5.5}
            fill={colors.centerFill}
            stroke={colors.pointBorder}
            strokeWidth="1.5"
          />
          <text
            x={toSvgX(cx) + 7}
            y={toSvgY(cy) - 7}
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
            fill={colors.centerLabel}
            fontWeight="600"
          >
            Pusat({formatNum(cx)},{formatNum(cy)})
          </text>
          {originalPoints.map((pt, idx) => {
            const target = renderedTransformed[idx];
            if (!target) return null;
            return (
              <g key={`dil-${idx}`}>
                <line
                  x1={toSvgX(cx)}
                  y1={toSvgY(cy)}
                  x2={toSvgX(pt.x)}
                  y2={toSvgY(pt.y)}
                  stroke={colors.origStroke}
                  strokeWidth="1.1"
                  strokeDasharray="3 3"
                  opacity="0.55"
                />
                <line
                  x1={toSvgX(cx)}
                  y1={toSvgY(cy)}
                  x2={toSvgX(target.x)}
                  y2={toSvgY(target.y)}
                  stroke={colors.transStroke}
                  strokeWidth="1.3"
                  strokeDasharray="3 3"
                  opacity="0.75"
                />
                <line
                  x1={toSvgX(pt.x)}
                  y1={toSvgY(pt.y)}
                  x2={toSvgX(target.x)}
                  y2={toSvgY(target.y)}
                  stroke={colors.guideLine}
                  strokeWidth="1.2"
                  strokeDasharray="2 3"
                  opacity="0.7"
                />
              </g>
            );
          })}
        </g>
      );
    }

    return null;
  };

  const renderMeasurements = () => {
    if (measureTool === 'ruler') {
      // Custom 2-point ruler measurement OR auto polygon edge lengths
      if (rulerPoints.length > 0) {
        const p1 = rulerPoints[0];
        const p2 = rulerPoints[1];
        const dist = p2 ? Math.hypot(p2.x - p1.x, p2.y - p1.y) : 0;
        return (
          <g>
            {p2 && (
              <>
                <line
                  x1={toSvgX(p1.x)}
                  y1={toSvgY(p1.y)}
                  x2={toSvgX(p2.x)}
                  y2={toSvgY(p2.y)}
                  stroke="#EA580C"
                  strokeWidth="2.6"
                  strokeDasharray="6 3"
                />
                <rect
                  x={(toSvgX(p1.x) + toSvgX(p2.x)) / 2 - 34}
                  y={(toSvgY(p1.y) + toSvgY(p2.y)) / 2 - 22}
                  width="68"
                  height="18"
                  rx="9"
                  fill="#FFF7ED"
                  stroke="#EA580C"
                  strokeWidth="1.2"
                />
                <text
                  x={(toSvgX(p1.x) + toSvgX(p2.x)) / 2}
                  y={(toSvgY(p1.y) + toSvgY(p2.y)) / 2 - 10}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill="#9A3412"
                >
                  d = {formatNum(dist)}
                </text>
              </>
            )}
            {rulerPoints.map((pt, idx) => (
              <circle
                key={`ruler-pt-${idx}`}
                cx={toSvgX(pt.x)}
                cy={toSvgY(pt.y)}
                r={5.5}
                fill="#F97316"
                stroke="#FFFFFF"
                strokeWidth="1.8"
              />
            ))}
          </g>
        );
      }

      if (originalPoints.length >= 2) {
        const edgeCount =
          originalPoints.length === 2 ? 1 : originalPoints.length;
        return (
          <g>
            {Array.from({ length: edgeCount }).map((_, idx) => {
              const a = originalPoints[idx];
              const b = originalPoints[(idx + 1) % originalPoints.length];
              const dist = Math.hypot(b.x - a.x, b.y - a.y);
              const mx = (toSvgX(a.x) + toSvgX(b.x)) / 2;
              const my = (toSvgY(a.y) + toSvgY(b.y)) / 2;
              return (
                <g key={`auto-edge-${idx}`}>
                  <rect
                    x={mx - 22}
                    y={my - 9}
                    width="44"
                    height="15"
                    rx="7.5"
                    fill="#FFF7ED"
                    stroke="#FB923C"
                    strokeWidth="1"
                  />
                  <text
                    x={mx}
                    y={my + 1.5}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fill="#9A3412"
                  >
                    {formatNum(dist)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      }
    }

    if (measureTool === 'protractor') {
      let p1: Point2D | null = null;
      let vertex: Point2D | null = null;
      let p2: Point2D | null = null;

      if (protractorPoints.length === 3) {
        [p1, vertex, p2] = protractorPoints;
      } else if (protractorPoints.length === 0 && originalPoints.length >= 3) {
        p1 = originalPoints[0];
        vertex = originalPoints[1];
        p2 = originalPoints[2];
      }

      if (p1 && vertex && p2) {
        const vx = toSvgX(vertex.x);
        const vy = toSvgY(vertex.y);
        const a1 = Math.atan2(toSvgY(p1.y) - vy, toSvgX(p1.x) - vx);
        const a2 = Math.atan2(toSvgY(p2.y) - vy, toSvgX(p2.x) - vx);
        const v1x = p1.x - vertex.x;
        const v1y = p1.y - vertex.y;
        const v2x = p2.x - vertex.x;
        const v2y = p2.y - vertex.y;
        const m1 = Math.hypot(v1x, v1y);
        const m2 = Math.hypot(v2x, v2y);
        const cosA =
          m1 > 0 && m2 > 0
            ? Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)))
            : 1;
        const deg = Math.acos(cosA) * (180 / Math.PI);

        const r = 34;
        let diff = a2 - a1;
        while (diff <= -Math.PI) diff += 2 * Math.PI;
        while (diff > Math.PI) diff -= 2 * Math.PI;
        const sweep = diff >= 0 ? 1 : 0;
        const arcStartX = vx + r * Math.cos(a1);
        const arcStartY = vy + r * Math.sin(a1);
        const arcEndX = vx + r * Math.cos(a2);
        const arcEndY = vy + r * Math.sin(a2);
        const midA = a1 + diff / 2;

        return (
          <g>
            {/* Protractor reference rays when custom 3-point mode */}
            {protractorPoints.length === 3 && (
              <>
                <line
                  x1={vx}
                  y1={vy}
                  x2={toSvgX(p1.x)}
                  y2={toSvgY(p1.y)}
                  stroke="#7C3AED"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                />
                <line
                  x1={vx}
                  y1={vy}
                  x2={toSvgX(p2.x)}
                  y2={toSvgY(p2.y)}
                  stroke="#7C3AED"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                />
              </>
            )}
            {/* Protractor translucent arc */}
            <path
              d={`M ${vx} ${vy} L ${arcStartX} ${arcStartY} A ${r} ${r} 0 0 ${sweep} ${arcEndX} ${arcEndY} Z`}
              fill="#DDD6FE"
              fillOpacity="0.45"
              stroke="#7C3AED"
              strokeWidth="1.6"
            />
            <rect
              x={vx + (r + 18) * Math.cos(midA) - 24}
              y={vy + (r + 18) * Math.sin(midA) - 9}
              width="48"
              height="17"
              rx="8.5"
              fill="#F5F3FF"
              stroke="#7C3AED"
              strokeWidth="1.1"
            />
            <text
              x={vx + (r + 18) * Math.cos(midA)}
              y={vy + (r + 18) * Math.sin(midA) + 2.5}
              textAnchor="middle"
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fill="#5B21B6"
            >
              {deg.toFixed(1)}°
            </text>
          </g>
        );
      }

      return (
        <g>
          {protractorPoints.map((pt, idx) => (
            <circle
              key={`prot-pt-${idx}`}
              cx={toSvgX(pt.x)}
              cy={toSvgY(pt.y)}
              r={5}
              fill="#7C3AED"
              stroke="#FFFFFF"
              strokeWidth="1.6"
            />
          ))}
        </g>
      );
    }

    return null;
  };

  const axisXZeroVisible = 0 >= minX && 0 <= maxX;
  const axisYZeroVisible = 0 >= minY && 0 <= maxY;

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#F8FAFC] text-[#1E1B4B] p-3 sm:p-5 flex flex-col'
          : 'bg-[#FFFFFF] text-[#1E1B4B] border border-purple-200/80 dark:border-slate-600/80 rounded-[20px] p-3.5 sm:p-4 flex flex-col shadow-[0_12px_30px_-10px_rgba(109,93,166,0.16)] dark:shadow-[0_16px_38px_-10px_rgba(0,0,0,0.55)]'
      }
    >
      {/* Legend & GeoGebra-style Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#9D174D]">
            <span className="w-3 h-3 rounded-full bg-[#F472B6] border border-[#DB2777] inline-block" />
            Bangun Awal
          </span>
          {transformedPoints.length > 0 && (
            <span className="inline-flex items-center gap-1.5 font-bold text-[#065F46]">
              <span className="w-3 h-3 rounded-full bg-[#34D399] border border-[#059669] inline-block" />
              Hasil Transformasi (T₁)
            </span>
          )}
          {secondaryPoints.length > 0 && (
            <span className="inline-flex items-center gap-1.5 font-bold text-[#9A3412]">
              <span className="w-3 h-3 rounded-full bg-[#FDBA74] border border-[#EA580C] inline-block" />
              Komposisi (T₂)
            </span>
          )}
        </div>

        {showToolbar && (
          <div className="flex flex-wrap items-center gap-1 bg-[#F8FAFC] border border-slate-200/90 rounded-[20px] p-1">
            {onToggleAddPointMode && (
              <button
                type="button"
                onClick={() => {
                  setPanToolActive(false);
                  setMeasureTool('none');
                  onToggleAddPointMode();
                }}
                title="Klik bidang untuk tambah titik"
                className={`pastel-bouncy inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-2xl text-[11px] font-bold min-h-[34px] sm:min-h-0 ${
                  addPointMode && !panToolActive && measureTool === 'none'
                    ? 'bg-[#FBCFE8] text-[#831843] border border-[#F472B6]'
                    : 'text-[#312E81] hover:bg-white'
                }`}
              >
                <MousePointerClick className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">+Titik</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setPanToolActive(false);
                setRulerPoints([]);
                setMeasureTool((m) => (m === 'ruler' ? 'none' : 'ruler'));
              }}
              title="Alat Ukur Penggaris (Panjang Garis)"
              aria-label="Aktifkan penggaris ukur panjang garis"
              className={`pastel-bouncy inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-2xl text-[11px] font-bold min-h-[34px] sm:min-h-0 ${
                measureTool === 'ruler'
                  ? 'bg-[#FFEDD5] text-[#9A3412] border border-[#FB923C]'
                  : 'text-[#312E81] hover:bg-white'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Penggaris</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPanToolActive(false);
                setProtractorPoints([]);
                setMeasureTool((m) =>
                  m === 'protractor' ? 'none' : 'protractor'
                );
              }}
              title="Alat Ukur Busur Derajat (Sudut Bangun)"
              aria-label="Aktifkan busur derajat ukur sudut bangun"
              className={`pastel-bouncy inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-2xl text-[11px] font-bold min-h-[34px] sm:min-h-0 ${
                measureTool === 'protractor'
                  ? 'bg-[#EDE9FE] text-[#5B21B6] border border-[#A78BFA]'
                  : 'text-[#312E81] hover:bg-white'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3 18a9 9 0 0 1 18 0Z" />
                <path d="M12 9v3" />
                <path d="M7.5 11.2l1.8 2.2" />
                <path d="M16.5 11.2l-1.8 2.2" />
              </svg>
              <span className="hidden sm:inline">Busur</span>
            </button>
            <button
              type="button"
              onClick={() => setSnapToGrid((s) => !s)}
              title={
                snapToGrid
                  ? 'Snap to Grid Aktif (menempel ke kotak grid)'
                  : 'Snap to Grid Nonaktif (geser bebas 0.25)'
              }
              aria-label="Toggle snap to grid"
              className={`pastel-bouncy inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-2xl text-[11px] font-bold ${
                snapToGrid
                  ? 'bg-[#D1FAE5] text-[#065F46] border border-[#6EE7B7]'
                  : 'text-slate-500 hover:bg-white/80'
              }`}
            >
              <Magnet className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Snap</span>
            </button>
            <button
              type="button"
              onClick={() => setPanToolActive((p) => !p)}
              title={panToolActive ? 'Mode Geser Aktif' : 'Geser Bidang (Pan)'}
              aria-label="Geser bidang koordinat"
              className={`pastel-bouncy p-2 sm:p-1.5 rounded-2xl ${
                panToolActive
                  ? 'bg-[#BAE6FD] text-[#0C4A6E] border border-[#38BDF8]'
                  : 'text-[#312E81] hover:bg-white'
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((g) => !g)}
              title="Tampilkan/Sembunyikan Grid"
              aria-label="Tampilkan atau sembunyikan grid"
              className={`pastel-bouncy p-2 sm:p-1.5 rounded-2xl ${
                showGrid
                  ? 'bg-white text-[#059669] shadow-2xs border border-slate-200/70'
                  : 'text-slate-500'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowLabels((l) => !l)}
              title={showLabels ? 'Sembunyikan Label' : 'Tampilkan Label'}
              aria-label="Tampilkan atau sembunyikan label koordinat"
              className={`pastel-bouncy p-2 sm:p-1.5 rounded-2xl ${
                showLabels
                  ? 'bg-white text-[#DB2777] shadow-2xs border border-slate-200/70'
                  : 'text-slate-500'
              }`}
            >
              {showLabels ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowGuides((g) => !g)}
              title="Tampilkan Garis Bantu Transformasi"
              className={`pastel-bouncy px-2.5 py-1.5 sm:py-1 rounded-2xl text-[11px] font-bold ${
                showGuides
                  ? 'bg-white text-[#6D28D9] shadow-2xs border border-slate-200/70'
                  : 'text-slate-500'
              }`}
            >
              Bantu
            </button>
            {transformedPoints.length > 0 && (
              <button
                type="button"
                onClick={() => setReplayNonce((n) => n + 1)}
                title="Putar Animasi Transformasi"
                aria-label="Putar ulang animasi transformasi"
                className="pastel-bouncy inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-2xl text-[11px] font-bold bg-[#D1FAE5] text-[#065F46] hover:brightness-95 border border-[#6EE7B7]"
              >
                <Play className="w-3 h-3" />
                <span className="hidden sm:inline">Animasi</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveCanvasSnapshot}
              title="Simpan status bangun & transformasi ke browser"
              aria-label="Simpan status canvas"
              className="pastel-bouncy inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-2xl text-[11px] font-bold bg-[#EFFBF5] text-[#065F46] border border-[#6EE7B7] hover:brightness-97"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Simpan</span>
            </button>
            <button
              type="button"
              onClick={handleShareCanvas}
              title="Bagikan tautan kanvas"
              aria-label="Bagikan tautan"
              className="pastel-bouncy inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-2xl text-[11px] font-bold bg-[#E0F2FE] text-[#0369A1] border border-[#7DD3FC] hover:brightness-97"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bagikan</span>
            </button>
            {onToggleChallenge && (
              <button
                type="button"
                onClick={onToggleChallenge}
                title={
                  challengeActive
                    ? 'Tutup Tantangan Area Target'
                    : 'Mulai Tantangan Area Target (XP)'
                }
                aria-label={
                  challengeActive ? 'Tutup Tantangan' : 'Mulai Tantangan'
                }
                className={`pastel-bouncy inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-2xl text-[11px] font-bold border ${
                  challengeActive
                    ? 'bg-gradient-to-r from-[#6EE7B7] to-[#34D399] text-[#064E3B] border-[#10B981]'
                    : 'bg-gradient-to-r from-[#FEF08A] via-[#FDE68A] to-[#FBCFE8] text-[#78350F] border-[#FBBF24]'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>{challengeActive ? 'Tantangan Aktif' : 'Mulai Tantangan'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsFullscreen((f) => !f)}
              title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
              aria-label={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
              className="pastel-bouncy p-2 sm:p-1.5 rounded-2xl text-[#312E81] hover:bg-white hover:text-pink-600"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Interactive SVG Canvas (Clean Pure-White GeoGebra Grid) */}
      <div
        className={`w-full ${
          isFullscreen ? 'flex-1 min-h-0' : heightClass
        } flex items-center justify-center bg-[#FFFFFF] rounded-[20px] border border-purple-200/80 dark:border-purple-300/30 overflow-hidden relative shadow-inner`}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${size} ${size}`}
          className={`w-full h-full ${
            isFullscreen ? 'max-w-[92vmin] max-h-[92vmin]' : 'max-w-[540px] max-h-[540px]'
          } select-none touch-none ${
            panToolActive
              ? isPanning
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : addPointMode || measureTool !== 'none'
              ? 'cursor-crosshair'
              : ''
          }`}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            setHoverCoords(null);
            handlePointerUp();
          }}
          role="img"
          aria-label="Bidang Koordinat Kartesius Interaktif GEOVISTA"
        >
          <defs>
            <marker
              id="arrow-transform"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill={colors.transStroke} />
            </marker>
            <marker
              id="axis-arrow-end"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill={colors.axis} />
            </marker>
            <clipPath id="plot-clip">
              <rect
                x={padding - 2}
                y={padding - 2}
                width={plotSize + 4}
                height={plotSize + 4}
              />
            </clipPath>
          </defs>

          <rect
            x={padding}
            y={padding}
            width={plotSize}
            height={plotSize}
            fill={colors.bg}
            rx="4"
          />

          <g clipPath="url(#plot-clip)">
            {/* Minor GeoGebra sub-grid (0.5 unit) when zoomed in/normal */}
            {showGrid && viewHalfSpan <= 16 && (
              <g opacity="0.5">
                {gridLinesX.map((n) => (
                  <line
                    key={`sgx-${n}`}
                    x1={toSvgX(n + 0.5)}
                    y1={padding}
                    x2={toSvgX(n + 0.5)}
                    y2={size - padding}
                    stroke={colors.grid}
                    strokeWidth="0.45"
                  />
                ))}
                {gridLinesY.map((n) => (
                  <line
                    key={`sgy-${n}`}
                    x1={padding}
                    y1={toSvgY(n + 0.5)}
                    x2={size - padding}
                    y2={toSvgY(n + 0.5)}
                    stroke={colors.grid}
                    strokeWidth="0.45"
                  />
                ))}
              </g>
            )}

            {/* Grid lines X */}
            {gridLinesX.map((n) => (
              <g key={`gx-${n}`}>
                {showGrid && n !== 0 && (
                  <line
                    x1={toSvgX(n)}
                    y1={padding}
                    x2={toSvgX(n)}
                    y2={size - padding}
                    stroke={colors.grid}
                    strokeWidth="0.85"
                  />
                )}
                {n === 0 && (
                  <line
                    x1={toSvgX(0)}
                    y1={size - padding}
                    x2={toSvgX(0)}
                    y2={padding + 4}
                    stroke={colors.axis}
                    strokeWidth="1.75"
                    markerEnd="url(#axis-arrow-end)"
                  />
                )}
                {n !== 0 && n % tickStep === 0 && axisYZeroVisible && (
                  <line
                    x1={toSvgX(n)}
                    y1={toSvgY(0) - 3}
                    x2={toSvgX(n)}
                    y2={toSvgY(0) + 3}
                    stroke={colors.axis}
                    strokeWidth="1.1"
                  />
                )}
                {n !== 0 && n % tickStep === 0 && (
                  <text
                    x={toSvgX(n)}
                    y={
                      axisYZeroVisible
                        ? Math.min(
                            size - padding - 4,
                            Math.max(padding + 12, toSvgY(0) + 12)
                          )
                        : size - padding - 5
                    }
                    textAnchor="middle"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                    fill={colors.tickText}
                  >
                    {n}
                  </text>
                )}
              </g>
            ))}

            {/* Grid lines Y */}
            {gridLinesY.map((n) => (
              <g key={`gy-${n}`}>
                {showGrid && n !== 0 && (
                  <line
                    x1={padding}
                    y1={toSvgY(n)}
                    x2={size - padding}
                    y2={toSvgY(n)}
                    stroke={colors.grid}
                    strokeWidth="0.85"
                  />
                )}
                {n === 0 && (
                  <line
                    x1={padding}
                    y1={toSvgY(0)}
                    x2={size - padding - 4}
                    y2={toSvgY(0)}
                    stroke={colors.axis}
                    strokeWidth="1.75"
                    markerEnd="url(#axis-arrow-end)"
                  />
                )}
                {n !== 0 && n % tickStep === 0 && axisXZeroVisible && (
                  <line
                    x1={toSvgX(0) - 3}
                    y1={toSvgY(n)}
                    x2={toSvgX(0) + 3}
                    y2={toSvgY(n)}
                    stroke={colors.axis}
                    strokeWidth="1.1"
                  />
                )}
                {n !== 0 && n % tickStep === 0 && (
                  <text
                    x={
                      axisXZeroVisible
                        ? Math.max(
                            padding + 14,
                            Math.min(size - padding - 6, toSvgX(0) - 6)
                          )
                        : padding + 18
                    }
                    y={toSvgY(n) + 3}
                    textAnchor="end"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                    fill={colors.tickText}
                  >
                    {n}
                  </text>
                )}
              </g>
            ))}

            {/* Origin O */}
            {axisXZeroVisible && axisYZeroVisible && (
              <text
                x={toSvgX(0) - 9}
                y={toSvgY(0) + 12}
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
                fill={colors.tickText}
              >
                O
              </text>
            )}

            {/* Guides */}
            {renderGuides()}

            {/* TAHAP 2: Area Target Transparan (Mint Dashed Zone) */}
            {targetZone && targetZone.points.length > 0 && (() => {
              const xs = targetZone.points.map((p) => toSvgX(p.x));
              const ys = targetZone.points.map((p) => toSvgY(p.y));
              const boxX = Math.min(...xs) - 10;
              const boxY = Math.min(...ys) - 10;
              const boxW = Math.max(24, Math.max(...xs) - Math.min(...xs) + 20);
              const boxH = Math.max(24, Math.max(...ys) - Math.min(...ys) + 20);
              const zoneColor = targetZone.matched ? '#059669' : '#10B981';
              const zoneFill = targetZone.matched ? '#6EE7B7' : '#A7F3D0';
              return (
                <g>
                  <rect
                    x={boxX}
                    y={boxY}
                    width={boxW}
                    height={boxH}
                    rx="10"
                    fill={zoneFill}
                    fillOpacity={targetZone.matched ? 0.28 : 0.16}
                    stroke={zoneColor}
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  {targetZone.points.length >= 3 && (
                    <polygon
                      points={buildPolygonPoints(targetZone.points)}
                      fill={zoneFill}
                      fillOpacity={targetZone.matched ? 0.36 : 0.24}
                      stroke={zoneColor}
                      strokeWidth="2.2"
                      strokeDasharray="5 3"
                      strokeLinejoin="round"
                    />
                  )}
                  {targetZone.points.length === 2 && (
                    <line
                      x1={xs[0]}
                      y1={ys[0]}
                      x2={xs[1]}
                      y2={ys[1]}
                      stroke={zoneColor}
                      strokeWidth="3"
                      strokeDasharray="5 3"
                    />
                  )}
                  {targetZone.points.length === 1 && (
                    <circle
                      cx={xs[0]}
                      cy={ys[0]}
                      r={9}
                      fill={zoneFill}
                      fillOpacity="0.4"
                      stroke={zoneColor}
                      strokeWidth="2"
                      strokeDasharray="3 2"
                    />
                  )}
                  <rect
                    x={boxX}
                    y={Math.max(padding + 2, boxY - 19)}
                    width="78"
                    height="16"
                    rx="8"
                    fill="#ECFDF5"
                    stroke={zoneColor}
                    strokeWidth="1.1"
                  />
                  <text
                    x={boxX + 39}
                    y={Math.max(padding + 2, boxY - 19) + 11}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontFamily="Quicksand, sans-serif"
                    fontWeight="700"
                    fill="#065F46"
                  >
                    {targetZone.label || 'Area Target'}
                  </text>
                </g>
              );
            })()}

            {/* Alat Ukur: Penggaris & Busur Derajat */}
            {renderMeasurements()}

            {/* Original shape */}
            {originalPoints.length >= 3 && (
              <polygon
                points={buildPolygonPoints(originalPoints)}
                fill={colors.origFill}
                fillOpacity="0.16"
                stroke={colors.origStroke}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            )}
            {originalPoints.length === 2 && (
              <line
                x1={toSvgX(originalPoints[0].x)}
                y1={toSvgY(originalPoints[0].y)}
                x2={toSvgX(originalPoints[1].x)}
                y2={toSvgY(originalPoints[1].y)}
                stroke={colors.origStroke}
                strokeWidth="2.4"
              />
            )}

            {/* Transformed shape */}
            {renderedTransformed.length >= 3 && (
              <polygon
                points={buildPolygonPoints(renderedTransformed)}
                fill={colors.transFill}
                fillOpacity="0.22"
                stroke={colors.transStroke}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            )}
            {renderedTransformed.length === 2 && (
              <line
                x1={toSvgX(renderedTransformed[0].x)}
                y1={toSvgY(renderedTransformed[0].y)}
                x2={toSvgX(renderedTransformed[1].x)}
                y2={toSvgY(renderedTransformed[1].y)}
                stroke={colors.transStroke}
                strokeWidth="2.4"
              />
            )}

            {/* Secondary polygon */}
            {secondaryPoints.length >= 3 && (
              <polygon
                points={buildPolygonPoints(secondaryPoints)}
                fill={colors.secFill}
                fillOpacity="0.18"
                stroke={colors.secStroke}
                strokeWidth="2"
                strokeDasharray="4 2"
                strokeLinejoin="round"
              />
            )}
            {secondaryPoints.length === 2 && (
              <line
                x1={toSvgX(secondaryPoints[0].x)}
                y1={toSvgY(secondaryPoints[0].y)}
                x2={toSvgX(secondaryPoints[1].x)}
                y2={toSvgY(secondaryPoints[1].y)}
                stroke={colors.secStroke}
                strokeWidth="2"
                strokeDasharray="4 2"
              />
            )}

            {/* Original vertices (Interactive Drag Handles) */}
            {originalPoints.map((pt, idx) => {
              const isActiveDrag = draggingIndex === idx;
              return (
                <g key={`orig-pt-${idx}`}>
                  {onDragOriginalPoint && !panToolActive && (
                    <>
                      <circle
                        cx={toSvgX(pt.x)}
                        cy={toSvgY(pt.y)}
                        r={22}
                        fill="transparent"
                        className="cursor-grab active:cursor-grabbing"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          activePointersRef.current.set(e.pointerId, {
                            clientX: e.clientX,
                            clientY: e.clientY,
                          });
                          e.currentTarget.setPointerCapture(e.pointerId);
                          setDraggingIndex(idx);
                        }}
                      />
                      <circle
                        cx={toSvgX(pt.x)}
                        cy={toSvgY(pt.y)}
                        r={isActiveDrag ? 14 : 11}
                        fill={colors.origFill}
                        fillOpacity={isActiveDrag ? 0.25 : 0.14}
                        className="pointer-events-none"
                      />
                    </>
                  )}
                  <circle
                    cx={toSvgX(pt.x)}
                    cy={toSvgY(pt.y)}
                    r={onDragOriginalPoint && !panToolActive ? 6.5 : 5}
                    fill={colors.origStroke}
                    stroke={colors.pointBorder}
                    strokeWidth="1.8"
                    className={
                      onDragOriginalPoint && !panToolActive
                        ? 'cursor-grab active:cursor-grabbing'
                        : ''
                    }
                    onPointerDown={(e) => {
                      if (!onDragOriginalPoint || panToolActive) return;
                      e.stopPropagation();
                      activePointersRef.current.set(e.pointerId, {
                        clientX: e.clientX,
                        clientY: e.clientY,
                      });
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDraggingIndex(idx);
                    }}
                  />
                  {showLabels && (
                    <text
                      x={toSvgX(pt.x) + 9}
                      y={toSvgY(pt.y) - 7}
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                      fill={colors.origLabel}
                    >
                      {pt.label || `P${idx + 1}`}(
                      {formatNum(pt.x)},{formatNum(pt.y)})
                    </text>
                  )}
                </g>
              );
            })}

            {/* Transformed vertices */}
            {renderedTransformed.map((pt, idx) => (
              <g key={`trans-pt-${idx}`}>
                <circle
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r={4.8}
                  fill={colors.transStroke}
                  stroke={colors.pointBorder}
                  strokeWidth="1.6"
                />
                {showLabels && (
                  <text
                    x={toSvgX(pt.x) + 8}
                    y={toSvgY(pt.y) + 12}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fill={colors.transLabel}
                  >
                    {pt.label || `P'${idx + 1}`}(
                    {formatNum(pt.x)},{formatNum(pt.y)})
                  </text>
                )}
              </g>
            ))}

            {/* Secondary vertices */}
            {secondaryPoints.map((pt, idx) => (
              <g key={`sec-pt-${idx}`}>
                <circle
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r={4.2}
                  fill={colors.secStroke}
                  stroke={colors.pointBorder}
                  strokeWidth="1.5"
                />
                {showLabels && (
                  <text
                    x={toSvgX(pt.x) - 8}
                    y={toSvgY(pt.y) - 8}
                    textAnchor="end"
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                    fill={colors.secLabel}
                  >
                    {pt.label || `P''${idx + 1}`}(
                    {formatNum(pt.x)},{formatNum(pt.y)})
                  </text>
                )}
              </g>
            ))}
          </g>

          {/* Outer axis labels */}
          {axisYZeroVisible && (
            <text
              x={size - padding + 10}
              y={Math.min(
                size - padding,
                Math.max(padding + 10, toSvgY(0) + 4)
              )}
              fontSize="11"
              fontWeight="700"
              fontFamily="Quicksand, sans-serif"
              fill={colors.axis}
            >
              X
            </text>
          )}
          {axisXZeroVisible && (
            <text
              x={Math.min(
                size - padding - 10,
                Math.max(padding + 4, toSvgX(0) + 6)
              )}
              y={padding - 8}
              fontSize="11"
              fontWeight="700"
              fontFamily="Quicksand, sans-serif"
              fill={colors.axis}
            >
              Y
            </text>
          )}
        </svg>

        {panToolActive && (
          <div className="absolute bottom-2.5 left-2.5 text-[11px] font-semibold px-3 py-1 rounded-2xl bg-[#312E81]/90 text-white pointer-events-none">
            Mode Geser Aktif — seret bidang untuk menggeser tampilan
          </div>
        )}
        {measureTool === 'ruler' && !panToolActive && (
          <div className="absolute bottom-2.5 left-2.5 flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-2xl bg-[#EA580C] text-white shadow-xs">
            <span>
              Penggaris Aktif —{' '}
              {rulerPoints.length === 1
                ? 'klik titik ke-2 untuk mengukur jarak'
                : 'klik 2 titik di grid (atau lihat panjang sisi)'}
            </span>
            {rulerPoints.length > 0 && (
              <button
                type="button"
                onClick={() => setRulerPoints([])}
                className="underline font-bold"
              >
                Bersihkan
              </button>
            )}
          </div>
        )}
        {measureTool === 'protractor' && !panToolActive && (
          <div className="absolute bottom-2.5 left-2.5 flex items-center gap-2 text-[11px] font-semibold px-3 py-1 rounded-2xl bg-[#7C3AED] text-white shadow-xs">
            <span>
              Busur Derajat Aktif —{' '}
              {protractorPoints.length > 0 && protractorPoints.length < 3
                ? `klik titik ke-${protractorPoints.length + 1} (3 titik: sisi-sudut-sisi)`
                : 'klik 3 titik untuk ukur sudut custom'}
            </span>
            {protractorPoints.length > 0 && (
              <button
                type="button"
                onClick={() => setProtractorPoints([])}
                className="underline font-bold"
              >
                Reset
              </button>
            )}
          </div>
        )}
        {addPointMode && !panToolActive && measureTool === 'none' && (
          <div className="absolute bottom-2.5 left-2.5 text-[11px] font-semibold px-3 py-1 rounded-2xl bg-[#DB2777]/90 text-white pointer-events-none">
            Mode +Titik Aktif — klik grid untuk menambahkan titik baru
          </div>
        )}
        {canvasToast && (
          <div
            role="status"
            aria-live="polite"
            className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-[#D1FAE5] via-[#E0F2FE] to-[#FCE7F3] border border-[#6EE7B7] text-[#1E1B4B] text-xs font-bold shadow-md pointer-events-none"
          >
            <Check className="w-3.5 h-3.5 text-[#059669]" />
            <span>{canvasToast}</span>
          </div>
        )}
        {hoverCoords && (
          <div className="absolute top-2.5 right-2.5 font-mono text-[11px] font-bold px-2.5 py-1 rounded-2xl bg-[#FFF9F2]/95 border border-purple-200 text-[#312E81] pointer-events-none tabular-nums shadow-xs">
            ({formatNum(hoverCoords.x)}, {formatNum(hoverCoords.y)})
          </div>
        )}

        {/* TUGAS 5 & TAHAP 1: Floating Zoom In (+), Zoom Out (-), Zoom to Fit, and Reset View at Bottom-Right Corner */}
        {showToolbar && (
          <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 bg-[#F8FAFC]/95 border border-slate-200 rounded-2xl p-1 shadow-[0_6px_18px_-6px_rgba(49,46,129,0.22)]">
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.min(2.8, z * 1.2))}
              title="Perbesar (Zoom In +)"
              aria-label="Zoom In"
              className="pastel-bouncy inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white text-[#1E1B4B] border border-slate-200 hover:bg-[#FCE7F3] font-bold"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.max(0.4, z * 0.85))}
              title="Perkecil (Zoom Out -)"
              aria-label="Zoom Out"
              className="pastel-bouncy inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white text-[#1E1B4B] border border-slate-200 hover:bg-[#E0F2FE] font-bold"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleZoomToFit}
              title="Zoom to Fit (Sesuaikan bangun agar pas di layar)"
              aria-label="Zoom to Fit"
              className="pastel-bouncy inline-flex items-center gap-1 px-2 h-8 rounded-xl bg-[#EDE9FE] text-[#5B21B6] border border-[#C4B5FD] hover:brightness-97 text-[11px] font-bold"
            >
              <MoveDiagonal2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fit</span>
            </button>
            <button
              type="button"
              onClick={handleResetView}
              title="Reset View ke posisi awal (0,0)"
              aria-label="Reset View"
              className="pastel-bouncy inline-flex items-center gap-1 px-2.5 h-8 rounded-xl bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#DDD6FE] text-[#1E1B4B] border border-[#6EE7B7] text-[11px] font-bold"
            >
              <Crosshair className="w-3 h-3" />
              <span>Reset View</span>
            </button>
          </div>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
        <span>
          {caption ||
            (onDragOriginalPoint
              ? 'Tekan & seret titik pink dengan mouse, atau ubah X/Y di panel koordinat.'
              : 'Gunakan zoom atau mode geser untuk meninjau detail koordinat.')}
        </span>
        <span className="font-mono tabular-nums text-[11px] font-semibold text-[#312E81]">
          Zoom {Math.round(zoomScale * 100)}%
        </span>
      </div>
    </div>
  );
}
