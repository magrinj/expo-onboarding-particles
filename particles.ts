import { FillType, Skia, TileMode, type SkImage, type SkPath } from "@shopify/react-native-skia";

export const PARTICLE_COUNT = 2000;
export const SPRITE_SIZE = 16;

const DESIGN_SIZE = 100;
const RASTER_SIZE = 160;

function rocketPath(): SkPath {
  return Skia.PathBuilder.Make()
    .moveTo(50, 4)
    .quadTo(68, 22, 66, 48)
    .lineTo(66, 70)
    .lineTo(34, 70)
    .lineTo(34, 48)
    .quadTo(32, 22, 50, 4)
    .close()
    .moveTo(34, 50)
    .lineTo(18, 76)
    .lineTo(34, 70)
    .close()
    .moveTo(66, 50)
    .lineTo(82, 76)
    .lineTo(66, 70)
    .close()
    .moveTo(42, 74)
    .lineTo(50, 94)
    .lineTo(58, 74)
    .close()
    .addCircle(50, 34, 7)
    .setFillType(FillType.EvenOdd)
    .detach();
}

function boltPath(): SkPath {
  return Skia.PathBuilder.Make()
    .moveTo(58, 2)
    .lineTo(22, 56)
    .lineTo(44, 56)
    .lineTo(36, 98)
    .lineTo(78, 40)
    .lineTo(52, 40)
    .close()
    .detach();
}

function heartPath(): SkPath {
  return Skia.PathBuilder.Make()
    .moveTo(50, 88)
    .cubicTo(40, 76, 20, 64, 12, 48)
    .cubicTo(4, 32, 8, 12, 26, 12)
    .cubicTo(40, 12, 50, 25, 50, 35)
    .cubicTo(50, 25, 60, 12, 74, 12)
    .cubicTo(92, 12, 96, 32, 88, 48)
    .cubicTo(80, 64, 60, 76, 50, 88)
    .close()
    .detach();
}

function rasterize(path: SkPath): { x: number; y: number }[] {
  const surface = Skia.Surface.MakeOffscreen(RASTER_SIZE, RASTER_SIZE);
  if (!surface) throw new Error("MakeOffscreen failed");
  const canvas = surface.getCanvas();
  const paint = Skia.Paint();
  paint.setColor(Skia.Color("white"));
  canvas.scale(RASTER_SIZE / DESIGN_SIZE, RASTER_SIZE / DESIGN_SIZE);
  canvas.drawPath(path, paint);
  const pixels = surface.makeImageSnapshot().readPixels() as Uint8Array | null;
  if (!pixels) throw new Error("readPixels failed");
  const points: { x: number; y: number }[] = [];
  for (let y = 0; y < RASTER_SIZE; y++) {
    for (let x = 0; x < RASTER_SIZE; x++) {
      if (pixels[(y * RASTER_SIZE + x) * 4 + 3] > 128) points.push({ x, y });
    }
  }
  return points;
}

function samplePathPoints(
  path: SkPath,
  n: number,
  box: { cx: number; cy: number; size: number },
): Float32Array {
  const pool = rasterize(path);
  for (let i = 0; i < Math.min(n, pool.length - 1); i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const sample = pool[i % pool.length];
    points.push({ x: sample.x + Math.random() - 0.5, y: sample.y + Math.random() - 0.5 });
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  }
  const scale = box.size / Math.max(maxX - minX, maxY - minY);
  const offsetX = box.cx - ((minX + maxX) / 2) * scale;
  const offsetY = box.cy - ((minY + maxY) / 2) * scale;
  for (const point of points) {
    point.x = point.x * scale + offsetX;
    point.y = point.y * scale + offsetY;
  }

  // Sorting by angle around the centroid makes paired particles swirl
  // between shapes instead of crossing chaotically.
  const cx = points.reduce((sum, p) => sum + p.x, 0) / n;
  const cy = points.reduce((sum, p) => sum + p.y, 0) / n;
  points.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));

  const out = new Float32Array(n * 2);
  points.forEach((point, i) => {
    out[i * 2] = point.x;
    out[i * 2 + 1] = point.y;
  });
  return out;
}

export interface ParticleData {
  shapes: [Float32Array, Float32Array, Float32Array];
  delays: Float32Array;
  amplitudes: Float32Array;
  phases: Float32Array;
  scales: Float32Array;
  perpendiculars: [Float32Array, Float32Array];
}

export function buildParticles(width: number, height: number): ParticleData {
  const n = PARTICLE_COUNT;
  const box = {
    cx: width / 2,
    cy: height * 0.3,
    size: Math.min(width * 0.62, height * 0.42),
  };
  const shapes: ParticleData["shapes"] = [
    samplePathPoints(rocketPath(), n, box),
    samplePathPoints(boltPath(), n, box),
    samplePathPoints(heartPath(), n, box),
  ];

  const delays = new Float32Array(n);
  const amplitudes = new Float32Array(n);
  const phases = new Float32Array(n);
  const scales = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    delays[i] = Math.random() * 0.25;
    amplitudes[i] = (Math.random() * 2 - 1) * 40;
    phases[i] = Math.random() * Math.PI * 2;
    scales[i] = 0.4 + Math.random() * 0.3;
  }

  const perpendiculars: ParticleData["perpendiculars"] = [
    new Float32Array(n * 2),
    new Float32Array(n * 2),
  ];
  for (let segment = 0; segment < 2; segment++) {
    for (let i = 0; i < n; i++) {
      const dx = shapes[segment + 1]![i * 2] - shapes[segment]![i * 2];
      const dy = shapes[segment + 1]![i * 2 + 1] - shapes[segment]![i * 2 + 1];
      const length = Math.hypot(dx, dy);
      perpendiculars[segment][i * 2] = length > 1e-3 ? -dy / length : 0;
      perpendiculars[segment][i * 2 + 1] = length > 1e-3 ? dx / length : 0;
    }
  }

  return { shapes, delays, amplitudes, phases, scales, perpendiculars };
}

export function makeSprite(): SkImage {
  const surface = Skia.Surface.MakeOffscreen(SPRITE_SIZE, SPRITE_SIZE);
  if (!surface) throw new Error("MakeOffscreen failed");
  const canvas = surface.getCanvas();
  const paint = Skia.Paint();
  const center = SPRITE_SIZE / 2;
  paint.setShader(
    Skia.Shader.MakeRadialGradient(
      { x: center, y: center },
      center,
      [
        Skia.Color("rgba(255,255,255,1)"),
        Skia.Color("rgba(255,255,255,1)"),
        Skia.Color("rgba(255,255,255,0.22)"),
        Skia.Color("rgba(255,255,255,0)"),
      ],
      [0, 0.22, 0.38, 1],
      TileMode.Clamp,
    ),
  );
  canvas.drawCircle(center, center, center, paint);
  // Texture-backed snapshots can't be drawn from the canvas render thread.
  const image = surface.makeImageSnapshot().makeNonTextureImage();
  if (!image) throw new Error("makeNonTextureImage failed");
  return image;
}
