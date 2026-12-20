// A tiny 3D painter for pixel art. Characters and pets are built from simple
// 3D shapes (balls, rounded tubes and boxes); this file turns them into a
// small picture, looking down at them at an angle, with light from the
// top-left. Each color gets 4 shades (dark, middle, light, highlight), so
// heads look round and arms look like tubes. No WebGL: just math, one ray per
// pixel, so it is easy to test without a browser.
//
// Space: x to the right, y up, z toward the viewer. A model faces +z (toward
// you) and is turned around y by `yaw` for the other directions.

import { darken, lighten } from "./spriteData";

export type Vec3 = readonly [number, number, number];

// Only keep the part of a shape where a coordinate is between min and max,
// for example the top half of a ball (a cap) or only its back (long hair).
export interface Clip {
  axis: 0 | 1 | 2; // x, y or z
  min?: number;
  max?: number;
}

interface ShapeBase {
  color: string;
  clip?: readonly Clip[];
}
export interface Ellipsoid extends ShapeBase {
  kind: "ellipsoid";
  center: Vec3;
  radii: Vec3;
}
export interface Capsule extends ShapeBase {
  kind: "capsule"; // a rounded tube from a to b
  a: Vec3;
  b: Vec3;
  radius: number;
}
export interface Box extends ShapeBase {
  kind: "box";
  center: Vec3;
  half: Vec3; // half the size along x, y and z
}
export type Shape = Ellipsoid | Capsule | Box;

export interface View {
  width: number; // pixels
  height: number;
  scale: number; // pixels per unit
  footRow: number; // the pixel row where y = 0 (the feet) is drawn
  yaw: number; // how far the model is turned around y (radians)
  pitch?: number; // how much we look down at it (radians)
}

export const PITCH = (20 * Math.PI) / 180;
// Where the light comes from: the top-left, a little in front.
export const LIGHT: Vec3 = normalize([-0.55, 0.75, 0.45]);
// The 4 shades of every color, from the side away from the light to the highlight.
export const SHADES = [0.64, 0.82, 1, 1.14];
export const OUTLINE_DARKNESS = 0.5;

// ---------- Vector helpers ----------

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}
function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function mul(a: Vec3, k: number): Vec3 {
  return [a[0] * k, a[1] * k, a[2] * k];
}
function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
export function normalize(a: Vec3): Vec3 {
  const length = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
}
// Turn around the y axis.
export function turnY(a: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [a[0] * c + a[2] * s, a[1], -a[0] * s + a[2] * c];
}
// Turn around the x axis (used to swing arms and legs forward and back).
export function turnX(a: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [a[0], a[1] * c - a[2] * s, a[1] * s + a[2] * c];
}

// ---------- Where a ray hits a shape ----------

export interface Hit {
  t: number; // how far along the ray
  normal: Vec3; // the direction the surface faces there
}

function insideClip(point: Vec3, clip: readonly Clip[] | undefined): boolean {
  if (!clip) return true;
  return clip.every((c) => (c.min === undefined || point[c.axis] >= c.min) && (c.max === undefined || point[c.axis] <= c.max));
}

function hitEllipsoid(s: Ellipsoid, origin: Vec3, dir: Vec3): Hit | undefined {
  const o: Vec3 = [(origin[0] - s.center[0]) / s.radii[0], (origin[1] - s.center[1]) / s.radii[1], (origin[2] - s.center[2]) / s.radii[2]];
  const d: Vec3 = [dir[0] / s.radii[0], dir[1] / s.radii[1], dir[2] / s.radii[2]];
  const a = dot(d, d);
  const b = 2 * dot(o, d);
  const c = dot(o, o) - 1;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return undefined;
  const root = Math.sqrt(disc);
  // The front of the shape, or (when the front is clipped away) its inside back.
  for (const [t, side] of [[(-b - root) / (2 * a), 1], [(-b + root) / (2 * a), -1]] as const) {
    if (t <= 0) continue;
    const p = add(origin, mul(dir, t));
    if (!insideClip(p, s.clip)) continue;
    const r = s.radii;
    const n = normalize([(p[0] - s.center[0]) / (r[0] * r[0]), (p[1] - s.center[1]) / (r[1] * r[1]), (p[2] - s.center[2]) / (r[2] * r[2])]);
    return { t, normal: mul(n, side) };
  }
  return undefined;
}

function hitSphere(center: Vec3, radius: number, origin: Vec3, dir: Vec3): number | undefined {
  const oc = sub(origin, center);
  const b = dot(dir, oc);
  const h = b * b - (dot(oc, oc) - radius * radius);
  if (h < 0) return undefined;
  const t = -b - Math.sqrt(h);
  return t > 0 ? t : undefined;
}

function hitCapsule(s: Capsule, origin: Vec3, dir: Vec3): Hit | undefined {
  const ba = sub(s.b, s.a);
  const oa = sub(origin, s.a);
  const baba = dot(ba, ba);
  const bard = dot(ba, dir);
  const baoa = dot(ba, oa);
  let t: number | undefined;
  const a = baba - bard * bard;
  if (a > 1e-9) {
    const b = baba * dot(dir, oa) - baoa * bard;
    const c = baba * dot(oa, oa) - baoa * baoa - s.radius * s.radius * baba;
    const h = b * b - a * c;
    if (h >= 0) {
      const tSide = (-b - Math.sqrt(h)) / a;
      const y = baoa + tSide * bard;
      if (y > 0 && y < baba && tSide > 0) t = tSide;
    }
  }
  if (t === undefined) {
    // The round ends.
    const ends = [hitSphere(s.a, s.radius, origin, dir), hitSphere(s.b, s.radius, origin, dir)].filter(
      (x): x is number => x !== undefined,
    );
    if (ends.length === 0) return undefined;
    t = Math.min(...ends);
  }
  const p = add(origin, mul(dir, t));
  if (!insideClip(p, s.clip)) return undefined;
  const pa = sub(p, s.a);
  const k = Math.min(1, Math.max(0, dot(pa, ba) / (baba || 1)));
  return { t, normal: normalize(sub(pa, mul(ba, k))) };
}

function hitBox(s: Box, origin: Vec3, dir: Vec3): Hit | undefined {
  let tNear = -Infinity;
  let tFar = Infinity;
  let axisNear = 0;
  for (let i = 0; i < 3; i++) {
    const lo = s.center[i] - s.half[i];
    const hi = s.center[i] + s.half[i];
    if (Math.abs(dir[i]) < 1e-9) {
      if (origin[i] < lo || origin[i] > hi) return undefined;
      continue;
    }
    let t1 = (lo - origin[i]) / dir[i];
    let t2 = (hi - origin[i]) / dir[i];
    if (t1 > t2) [t1, t2] = [t2, t1];
    if (t1 > tNear) {
      tNear = t1;
      axisNear = i;
    }
    tFar = Math.min(tFar, t2);
  }
  if (tNear > tFar || tNear <= 0) return undefined;
  const p = add(origin, mul(dir, tNear));
  if (!insideClip(p, s.clip)) return undefined;
  const normal: [number, number, number] = [0, 0, 0];
  normal[axisNear] = dir[axisNear] > 0 ? -1 : 1;
  return { t: tNear, normal };
}

export function hitShape(shape: Shape, origin: Vec3, dir: Vec3): Hit | undefined {
  if (shape.kind === "ellipsoid") return hitEllipsoid(shape, origin, dir);
  if (shape.kind === "capsule") return hitCapsule(shape, origin, dir);
  return hitBox(shape, origin, dir);
}

// ---------- Light ----------

// Which of the 4 shades a surface facing `normal` gets.
export function shadeIndex(normal: Vec3, light: Vec3 = LIGHT): number {
  const amount = 0.5 + 0.5 * dot(normal, light); // 0: facing away, 1: facing the light
  if (amount < 0.38) return 0;
  if (amount < 0.62) return 1;
  if (amount < 0.86) return 2;
  return 3;
}

export function shadeColor(color: string, index: number): string {
  const amount = SHADES[index];
  return amount < 1 ? darken(color, amount) : amount > 1 ? lighten(color, amount) : color;
}

// ---------- The picture ----------

interface Sample {
  color: string;
  depth: number;
}

// Paint the shapes: one ray per pixel, the nearest shape wins, then an
// outline (a darker shade) around the edges and where a part stands in
// front of another (an arm in front of the body). Undefined: see-through.
export function renderShapes(shapes: readonly Shape[], view: View): (string | undefined)[][] {
  const pitch = view.pitch ?? PITCH;
  // Looking down at the model from the front.
  const forward: Vec3 = [0, -Math.sin(pitch), -Math.cos(pitch)];
  const up: Vec3 = [0, Math.cos(pitch), -Math.sin(pitch)];
  // Rays and light in the model's own (turned) space.
  const dir = turnY(forward, -view.yaw);
  const light = turnY(LIGHT, -view.yaw);

  const samples: (Sample | undefined)[][] = [];
  for (let y = 0; y < view.height; y++) {
    const row: (Sample | undefined)[] = [];
    for (let x = 0; x < view.width; x++) {
      const u = (x + 0.5 - view.width / 2) / view.scale;
      const v = (view.footRow - y) / view.scale;
      const worldOrigin = add(add([u, 0, 0], mul(up, v)), mul(forward, -20));
      const origin = turnY(worldOrigin, -view.yaw);
      let best: (Hit & { color: string }) | undefined;
      for (const shape of shapes) {
        const hit = hitShape(shape, origin, dir);
        if (hit && (!best || hit.t < best.t)) best = { ...hit, color: shape.color };
      }
      row.push(best && { color: shadeColor(best.color, shadeIndex(best.normal, light)), depth: best.t });
    }
    samples.push(row);
  }

  // Outlines: the edge of the model, and parts in front of other parts.
  return samples.map((row, y) =>
    row.map((sample, x) => {
      if (!sample) return undefined;
      const neighbors = [samples[y - 1]?.[x], samples[y + 1]?.[x], row[x - 1], row[x + 1]];
      if (neighbors.some((n) => !n)) return darken(sample.color, OUTLINE_DARKNESS);
      if (neighbors.some((n) => n && n.depth < sample.depth - 0.3)) return darken(sample.color, 0.72);
      return sample.color;
    }),
  );
}
