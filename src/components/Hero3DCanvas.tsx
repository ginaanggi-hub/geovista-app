import { useEffect, useRef } from 'react';
import { TransformType } from '../types/geometry';

export type PolyhedronType = 'kubus' | 'oktahedron' | 'prisma';

interface Hero3DCanvasProps {
  mode: TransformType;
  shape: PolyhedronType;
  autoCycle: boolean;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function getPolyhedron(shape: PolyhedronType): {
  vertices: Vec3[];
  edges: [number, number][];
  faces: number[][];
} {
  if (shape === 'oktahedron') {
    const r = 1.45;
    const vertices: Vec3[] = [
      { x: 0, y: r, z: 0 },
      { x: r, y: 0, z: 0 },
      { x: 0, y: 0, z: r },
      { x: -r, y: 0, z: 0 },
      { x: 0, y: 0, z: -r },
      { x: 0, y: -r, z: 0 },
    ];
    const edges: [number, number][] = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1],
    ];
    const faces = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
      [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4],
    ];
    return { vertices, edges, faces };
  }

  if (shape === 'prisma') {
    const r = 1.15;
    const h = 1.1;
    const vertices: Vec3[] = [];
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      vertices.push({ x: r * Math.cos(ang), y: h, z: r * Math.sin(ang) });
    }
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      vertices.push({ x: r * Math.cos(ang), y: -h, z: r * Math.sin(ang) });
    }
    const edges: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const next = (i + 1) % 6;
      edges.push([i, next], [i + 6, next + 6], [i, i + 6]);
    }
    const faces: number[][] = [
      [0, 1, 2, 3, 4, 5],
      [6, 7, 8, 9, 10, 11],
      ...Array.from({ length: 6 }, (_, i) => [i, (i + 1) % 6, ((i + 1) % 6) + 6, i + 6]),
    ];
    return { vertices, edges, faces };
  }

  // Default: Kubus
  const s = 1.05;
  const vertices: Vec3[] = [
    { x: -s, y: -s, z: -s },
    { x: s, y: -s, z: -s },
    { x: s, y: s, z: -s },
    { x: -s, y: s, z: -s },
    { x: -s, y: -s, z: s },
    { x: s, y: -s, z: s },
    { x: s, y: s, z: s },
    { x: -s, y: s, z: s },
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const faces = [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [0, 1, 5, 4],
    [2, 3, 7, 6],
    [1, 2, 6, 5],
    [0, 3, 7, 4],
  ];
  return { vertices, edges, faces };
}

export default function Hero3DCanvas({
  mode,
  shape,
}: Hero3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const modeRef = useRef(mode);
  const shapeRef = useRef(shape);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let startTime = performance.now();

    const particles = Array.from({ length: 44 }, (_, idx) => ({
      x: (Math.sin(idx * 12.9898) * 0.5) * 9,
      y: (Math.cos(idx * 78.233) * 0.5) * 6,
      z: ((idx % 11) - 5) * 0.85,
      r: 1.2 + (idx % 3) * 0.7,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.targetX = nx * 0.35;
      pointerRef.current.targetY = ny * 0.25;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const project = (
      p: Vec3,
      w: number,
      h: number,
      camYaw: number,
      camPitch: number
    ) => {
      // Camera rotation around Y and X
      const cy = Math.cos(camYaw);
      const sy = Math.sin(camYaw);
      const x1 = p.x * cy - p.z * sy;
      const z1 = p.x * sy + p.z * cy;

      const cp = Math.cos(camPitch);
      const sp = Math.sin(camPitch);
      const y2 = p.y * cp - z1 * sp;
      const z2 = p.y * sp + z1 * cp;

      const dist = 6.2;
      const fov = Math.min(w, h) * 0.85;
      const depth = dist + z2;
      const scale = depth > 0.5 ? fov / depth : fov / 0.5;
      return {
        sx: w * 0.5 + x1 * scale,
        sy: h * 0.48 - y2 * scale,
        z: z2,
        scale,
      };
    };

    const rotateVec = (v: Vec3, rx: number, ry: number, rz: number): Vec3 => {
      // Rotate Y
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const x1 = v.x * cy - v.z * sy;
      const z1 = v.x * sy + v.z * cy;
      // Rotate X
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const y2 = v.y * cx - z1 * sx;
      const z2 = v.y * sx + z1 * cx;
      // Rotate Z
      const cz = Math.cos(rz);
      const sz = Math.sin(rz);
      return {
        x: x1 * cz - y2 * sz,
        y: x1 * sz + y2 * cz,
        z: z2,
      };
    };

    const drawPoly = (
      verts: Vec3[],
      edges: [number, number][],
      faces: number[][],
      w: number,
      h: number,
      camYaw: number,
      camPitch: number,
      strokeColor: string,
      fillColor: string,
      vertexColor: string,
      dashed = false
    ) => {
      const projected = verts.map((v) => project(v, w, h, camYaw, camPitch));

      // Sort faces painter's algorithm
      const sortedFaces = faces
        .map((f) => ({
          f,
          avgZ: f.reduce((acc, idx) => acc + projected[idx].z, 0) / f.length,
        }))
        .sort((a, b) => b.avgZ - a.avgZ);

      ctx.save();
      for (const { f } of sortedFaces) {
        ctx.beginPath();
        f.forEach((vIdx, idx) => {
          const p = projected[vIdx];
          if (idx === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();
      }

      if (dashed) ctx.setLineDash([5, 4]);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.65;
      for (const [a, b] of edges) {
        ctx.beginPath();
        ctx.moveTo(projected[a].sx, projected[a].sy);
        ctx.lineTo(projected[b].sx, projected[b].sy);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      for (const p of projected) {
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = vertexColor;
        ctx.fill();
      }
      ctx.restore();
      return projected;
    };

    const render = (now: number) => {
      const t = (now - startTime) * 0.001;
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : 900;
      const h = parent ? parent.clientHeight : 600;

      // Smooth pointer parallax
      pointerRef.current.x +=
        (pointerRef.current.targetX - pointerRef.current.x) * 0.06;
      pointerRef.current.y +=
        (pointerRef.current.targetY - pointerRef.current.y) * 0.06;

      ctx.clearRect(0, 0, w, h);

      // Background subtle radial depth glow
      const bgGrad = ctx.createRadialGradient(
        w * 0.56,
        h * 0.44,
        20,
        w * 0.52,
        h * 0.48,
        Math.max(w, h) * 0.68
      );
      bgGrad.addColorStop(0, 'rgba(124, 58, 237, 0.22)');
      bgGrad.addColorStop(0.45, 'rgba(37, 99, 235, 0.12)');
      bgGrad.addColorStop(1, 'rgba(6, 13, 33, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const camYaw = 0.45 + pointerRef.current.x * 0.6;
      const camPitch = 0.34 + pointerRef.current.y * 0.4;

      // 1. 3D Floor Coordinate Grid
      ctx.save();
      const gridY = -1.75;
      const gridLim = 4;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1;
      for (let i = -gridLim; i <= gridLim; i++) {
        const p1 = project({ x: i, y: gridY, z: -gridLim }, w, h, camYaw, camPitch);
        const p2 = project({ x: i, y: gridY, z: gridLim }, w, h, camYaw, camPitch);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();

        const p3 = project({ x: -gridLim, y: gridY, z: i }, w, h, camYaw, camPitch);
        const p4 = project({ x: gridLim, y: gridY, z: i }, w, h, camYaw, camPitch);
        ctx.beginPath();
        ctx.moveTo(p3.sx, p3.sy);
        ctx.lineTo(p4.sx, p4.sy);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Floating Geometric Particles
      for (const pt of particles) {
        const py = pt.y + Math.sin(t * 0.8 + pt.x) * 0.15;
        const p = project({ x: pt.x, y: py, z: pt.z }, w, h, camYaw, camPitch);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(167, 139, 250, 0.45)';
        ctx.fill();
      }

      // 3. 3D Coordinate Axes (X, Y, Z)
      const drawAxis = (end: Vec3, color: string, label: string) => {
        const o = project({ x: 0, y: 0, z: 0 }, w, h, camYaw, camPitch);
        const e = project(end, w, h, camYaw, camPitch);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(o.sx, o.sy);
        ctx.lineTo(e.sx, e.sy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillStyle = color;
        ctx.fillText(label, e.sx + 5, e.sy - 4);
        ctx.restore();
      };
      drawAxis({ x: 2.8, y: 0, z: 0 }, 'rgba(56, 189, 248, 0.7)', 'X');
      drawAxis({ x: 0, y: 2.5, z: 0 }, 'rgba(167, 139, 250, 0.75)', 'Y');
      drawAxis({ x: 0, y: 0, z: 2.8 }, 'rgba(148, 163, 184, 0.6)', 'Z');

      // 4. Orbital Trajectory Ring
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const orbitR = 2.25;
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const p = project(
          { x: orbitR * Math.cos(a), y: 0, z: orbitR * Math.sin(a) },
          w,
          h,
          camYaw,
          camPitch
        );
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
      ctx.restore();

      // 5. Render Polyhedron According to Active Transformation Mode
      const poly = getPolyhedron(shapeRef.current);
      const activeMode = modeRef.current;
      const baseSpinY = t * 0.45;
      const baseSpinX = Math.sin(t * 0.4) * 0.22;

      // Offset slightly right on wide screens so left hero copy stays super readable
      const centerOffset = w >= 1024 ? 0.55 : 0;

      if (activeMode === 'translasi') {
        const progress = (Math.sin(t * 1.15) + 1) * 0.5; // 0..1
        const startOffset = { x: centerOffset - 1.15, y: -0.35, z: -0.4 };
        const vec = { x: 2.1, y: 0.75, z: 0.6 };

        const origVerts = poly.vertices.map((v) => {
          const rv = rotateVec(v, baseSpinX, baseSpinY, 0);
          return {
            x: rv.x * 0.72 + startOffset.x,
            y: rv.y * 0.72 + startOffset.y,
            z: rv.z * 0.72 + startOffset.z,
          };
        });
        const movedVerts = poly.vertices.map((v) => {
          const rv = rotateVec(v, baseSpinX, baseSpinY, 0);
          return {
            x: rv.x * 0.72 + startOffset.x + vec.x * progress,
            y: rv.y * 0.72 + startOffset.y + vec.y * progress,
            z: rv.z * 0.72 + startOffset.z + vec.z * progress,
          };
        });

        const pOrig = drawPoly(
          origVerts,
          poly.edges,
          poly.faces,
          w,
          h,
          camYaw,
          camPitch,
          'rgba(56, 189, 248, 0.5)',
          'rgba(56, 189, 248, 0.05)',
          '#38BDF8',
          true
        );
        const pMoved = drawPoly(
          movedVerts,
          poly.edges,
          poly.faces,
          w,
          h,
          camYaw,
          camPitch,
          'rgba(167, 139, 250, 0.95)',
          'rgba(124, 58, 237, 0.16)',
          '#F8FAFC'
        );

        // Vector lines connecting corresponding vertices
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.setLineDash([3, 3]);
        for (let i = 0; i < Math.min(4, pOrig.length); i++) {
          ctx.beginPath();
          ctx.moveTo(pOrig[i].sx, pOrig[i].sy);
          ctx.lineTo(pMoved[i].sx, pMoved[i].sy);
          ctx.stroke();
        }
        ctx.restore();
      } else if (activeMode === 'refleksi') {
        const shift = 1.25;
        // Draw 3D vertical mirror plane at x = centerOffset
        const mirrorPts = [
          { x: centerOffset, y: -1.6, z: -1.8 },
          { x: centerOffset, y: 1.6, z: -1.8 },
          { x: centerOffset, y: 1.6, z: 1.8 },
          { x: centerOffset, y: -1.6, z: 1.8 },
        ].map((v) => project(v, w, h, camYaw, camPitch));

        ctx.save();
        ctx.beginPath();
        mirrorPts.forEach((p, idx) =>
          idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)
        );
        ctx.closePath();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.10)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        const leftVerts = poly.vertices.map((v) => {
          const rv = rotateVec(v, baseSpinX, baseSpinY, 0);
          return { x: rv.x * 0.72 + centerOffset - shift, y: rv.y * 0.72, z: rv.z * 0.72 };
        });
        const rightVerts = leftVerts.map((v) => ({
          x: 2 * centerOffset - v.x,
          y: v.y,
          z: v.z,
        }));

        const pL = drawPoly(
          leftVerts,
          poly.edges,
          poly.faces,
          w,
          h,
          camYaw,
          camPitch,
          'rgba(56, 189, 248, 0.9)',
          'rgba(14, 165, 233, 0.14)',
          '#38BDF8'
        );
        const pR = drawPoly(
          rightVerts,
          poly.edges,
          poly.faces,
          w,
          h,
          camYaw,
          camPitch,
          'rgba(167, 139, 250, 0.95)',
          'rgba(124, 58, 237, 0.16)',
          '#FFFFFF'
        );

        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.setLineDash([2, 3]);
        for (let i = 0; i < Math.min(4, pL.length); i++) {
          ctx.beginPath();
          ctx.moveTo(pL[i].sx, pL[i].sy);
          ctx.lineTo(pR[i].sx, pR[i].sy);
          ctx.stroke();
        }
        ctx.restore();
      } else if (activeMode === 'rotasi') {
        const rotAngle = t * 0.95;
        const verts = poly.vertices.map((v) => {
          const rv = rotateVec(v, 0.35 + Math.sin(t * 0.7) * 0.25, rotAngle, 0.15);
          return { x: rv.x * 1.05 + centerOffset, y: rv.y * 1.05, z: rv.z * 1.05 };
        });
        const ghostVerts = poly.vertices.map((v) => {
          const rv = rotateVec(v, 0.35, rotAngle - 0.65, 0.15);
          return { x: rv.x * 1.05 + centerOffset, y: rv.y * 1.05, z: rv.z * 1.05 };
        });

        drawPoly(
          ghostVerts,
          poly.edges,
          poly.faces,
          w,
          h,
          camYaw,
          camPitch,
          'rgba(56, 189, 248, 0.35)',
          'rgba(56, 189, 248, 0.04)',
          '#38BDF8',
          true
        );
        drawPoly(
          verts,
          poly.edges,
          poly.faces,
          w,
          h,
          camYaw,
          camPitch,
          'rgba(167, 139, 250, 0.95)',
          'rgba(124, 58, 237, 0.18)',
          '#FFFFFF'
        );
      } else {
        // Dilatasi: scale pulsing smoothly between 0.55 and 1.38 with projection rays
        const scaleFactor = 0.96 + Math.sin(t * 1.35) * 0.4;
        const baseVerts = poly.vertices.map((v) => {
          const rv = rotateVec(v, baseSpinX, baseSpinY, 0);
          return { x: rv.x * 0.65 + centerOffset, y: rv.y * 0.65, z: rv.z * 0.65 };
        });
        const dilatedVerts = poly.vertices.map((v) => {
          const rv = rotateVec(v, baseSpinX, baseSpinY, 0);
          return {
            x: rv.x * 0.65 * scaleFactor * 1.35 + centerOffset,
            y: rv.y * 0.65 * scaleFactor * 1.35,
            z: rv.z * 0.65 * scaleFactor * 1.35,
          };
        });

        const originProj = project(
          { x: centerOffset, y: 0, z: 0 },
          w,
          h,
          camYaw,
          camPitch
        );

        const pScaled = drawPoly(
          dilatedVerts,
          poly.edges,
          poly.faces,
          w,
          h,
          camYaw,
          camPitch,
          'rgba(167, 139, 250, 0.95)',
          'rgba(124, 58, 237, 0.15)',
          '#FFFFFF'
        );
        drawPoly(
          baseVerts,
          poly.edges,
          poly.faces,
          w,
          h,
          camYaw,
          camPitch,
          'rgba(56, 189, 248, 0.75)',
          'rgba(56, 189, 248, 0.08)',
          '#38BDF8',
          true
        );

        // Projection rays from center
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.setLineDash([3, 3]);
        for (const p of pScaled) {
          ctx.beginPath();
          ctx.moveTo(originProj.sx, originProj.sy);
          ctx.lineTo(p.sx, p.sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      aria-label="Visualisasi objek geometri 3D interaktif"
    />
  );
}
