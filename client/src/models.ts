// The 3D models of the characters and pets: which shapes they are made of
// (see model3d.ts for how shapes become pixels). All original to Ternissa.
//
// A character: round boots, legs, a body, arms that swing, a big round head
// with eyes and rosy cheeks, and on top the outfit's headwear (a cap, a
// helmet, hair, a beret or a graduation cap). The player's 4 colors paint
// the headwear, the body (and sleeves), the legs and the boots.
// Pets: a body, a head, ears, 4 legs and a tail (the owl stands upright).
//
// Sizes are in "units": a character is about 1.9 units tall, feet at y = 0,
// facing +z (toward you).

import type { Facing, Frame, PartColors, Palette } from "./spriteData";
import { darken } from "./spriteData";
import { turnX, type Shape, type Vec3, type View } from "./model3d";

const SKIN = "#f2c9a0";
export const EYES = "#2b2333";
const CHEEKS = "#f2a0a0";
const HAIR_UNDER_HAT = "#6b4329";
const GOLD = "#f6cf4f";

// How far a picture is turned for each direction (radians around y).
export const YAW: Record<Facing, number> = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };

// How far the legs swing forward (and the arms back) in each walking picture.
export function legSwing(frame: Frame): number {
  if (frame === "walkA") return 0.5;
  if (frame === "walkB") return -0.5;
  return 0;
}

const ball = (center: Vec3, radius: number, color: string): Shape => ({ kind: "ellipsoid", center, radii: [radius, radius, radius], color });
const blob = (center: Vec3, radii: Vec3, color: string, clip?: Shape["clip"]): Shape => ({ kind: "ellipsoid", center, radii, color, clip });
const tube = (a: Vec3, b: Vec3, radius: number, color: string): Shape => ({ kind: "capsule", a, b, radius, color });
const box = (center: Vec3, half: Vec3, color: string): Shape => ({ kind: "box", center, half, color });
const at = (p: Vec3, d: Vec3): Vec3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

// ---------- Characters ----------

const HEAD: Vec3 = [0, 1.46, 0];
const HEAD_RADIUS = 0.42;
const HY = HEAD[1]; // the height of the middle of the head

// Hair under a hat: a little at the sides and the back (never over the face).
function hairUnderHat(color: string, from = HY - 0.06): Shape[] {
  return [
    blob(HEAD, [0.44, 0.44, 0.44], color, [{ axis: 1, min: from }, { axis: 2, max: 0.12 }]),
    blob(at(HEAD, [0, -0.06, -0.08]), [0.43, 0.4, 0.38], color, [{ axis: 2, max: -0.06 }]),
  ];
}

const HEADWEAR: Record<string, (head: string) => Shape[]> = {
  // Traveler: a round cap with a visor.
  traveler: (head) => [
    blob(at(HEAD, [0, 0.03, 0]), [0.46, 0.44, 0.46], head, [{ axis: 1, min: HY + 0.12 }]),
    blob(at(HEAD, [0, 0.13, 0.36]), [0.3, 0.045, 0.2], darken(head, 0.9), [{ axis: 2, min: 0.24 }]),
    ...hairUnderHat(HAIR_UNDER_HAT),
  ],
  // Guard: a round helmet with a crest and cheek guards.
  guard: (head) => [
    blob(at(HEAD, [0, 0.04, 0]), [0.48, 0.47, 0.48], head, [{ axis: 1, min: HY + 0.1 }]),
    blob(at(HEAD, [0, 0.46, -0.02]), [0.06, 0.1, 0.32], darken(head, 0.8)),
    blob(at(HEAD, [0.41, -0.06, -0.04]), [0.08, 0.2, 0.2], head),
    blob(at(HEAD, [-0.41, -0.06, -0.04]), [0.08, 0.2, 0.2], head),
  ],
  // Student: just hair, in the head color, with a fringe and long back.
  student: (head) => [
    blob(at(HEAD, [0, 0.03, -0.02]), [0.46, 0.46, 0.46], head, [{ axis: 1, min: HY + 0.1 }]),
    blob(at(HEAD, [0, -0.1, -0.1]), [0.46, 0.44, 0.39], head, [{ axis: 2, max: -0.02 }]),
    blob(at(HEAD, [0.34, -0.05, 0.12]), [0.11, 0.24, 0.13], head),
    blob(at(HEAD, [-0.34, -0.05, 0.12]), [0.11, 0.24, 0.13], head),
  ],
  // Artist: a soft beret, a little to one side, over brown hair.
  artist: (head) => [
    blob(at(HEAD, [0.07, 0.34, -0.03]), [0.47, 0.13, 0.45], head),
    ball(at(HEAD, [0.07, 0.48, -0.03]), 0.045, darken(head, 0.8)),
    ...hairUnderHat(HAIR_UNDER_HAT),
  ],
  // Graduate: a flat square cap with a gold tassel.
  graduate: (head) => [
    blob(at(HEAD, [0, 0.12, 0]), [0.44, 0.28, 0.44], head, [{ axis: 1, min: HY + 0.14 }]),
    box(at(HEAD, [0, 0.4, 0]), [0.46, 0.035, 0.46], head),
    tube(at(HEAD, [0, 0.44, 0]), at(HEAD, [0.42, 0.28, 0.32]), 0.02, GOLD),
    ball(at(HEAD, [0.42, 0.24, 0.32]), 0.055, GOLD),
    ...hairUnderHat(HAIR_UNDER_HAT),
  ],
};

export const MODEL_OUTFITS = Object.keys(HEADWEAR);

const ADDON_MODELS: Record<string, () => Shape[]> = {
  glasses: () => [
    blob(at(HEAD, [0.15, -0.02, 0.39]), [0.1, 0.085, 0.03], EYES),
    blob(at(HEAD, [-0.15, -0.02, 0.39]), [0.1, 0.085, 0.03], EYES),
    blob(at(HEAD, [0.15, -0.02, 0.415]), [0.07, 0.06, 0.012], "#bfe3f5"),
    blob(at(HEAD, [-0.15, -0.02, 0.415]), [0.07, 0.06, 0.012], "#bfe3f5"),
  ],
  scarf: () => [
    blob([0, 1.1, 0.01], [0.24, 0.08, 0.21], "#d94a4a"),
    tube([0.1, 1.06, 0.2], [0.14, 0.8, 0.24], 0.055, "#a83232"),
  ],
  backpack: () => [
    box([0, 0.8, -0.28], [0.2, 0.22, 0.09], "#8a5a33"),
    box([0, 0.94, -0.3], [0.21, 0.07, 0.1], "#5a3d26"),
    tube([0.15, 1.0, 0.1], [0.15, 0.7, 0.19], 0.025, "#5a3d26"),
    tube([-0.15, 1.0, 0.1], [-0.15, 0.7, 0.19], 0.025, "#5a3d26"),
  ],
  crown: () =>
    Array.from({ length: 10 }, (_, i) => {
      const angle = (i / 10) * Math.PI * 2;
      const color = ["#f28cb1", "#5fa84a", "#f6cf4f", "#5fa84a"][i % 4];
      return ball(at(HEAD, [Math.sin(angle) * 0.38, 0.36, Math.cos(angle) * 0.38]), 0.075, color);
    }),
};

// One leg (and its boot), swinging from the hip by `swing` radians.
function leg(side: number, swing: number, colors: PartColors): Shape[] {
  const hip: Vec3 = [side * 0.12, 0.52, 0];
  const lift = swing < 0 ? 0.05 : 0; // the leg behind lifts its heel
  const foot = at(hip, turnX([0, -0.42, 0], -swing));
  const ankle: Vec3 = [foot[0], foot[1] + 0.06 + lift, foot[2]];
  return [
    tube(hip, ankle, 0.095, colors.legs),
    blob([ankle[0], ankle[1] - 0.01, ankle[2] + 0.04], [0.11, 0.085, 0.16], colors.boots),
  ];
}

// One arm (and its hand), swinging from the shoulder.
function arm(side: number, swing: number, colors: PartColors): Shape[] {
  const shoulder: Vec3 = [side * 0.29, 0.97, 0];
  const hand = at(shoulder, turnX([side * 0.05, -0.36, 0], -swing));
  return [tube(shoulder, hand, 0.085, colors.body), ball(hand, 0.085, SKIN)];
}

// Eyes closed (asleep, or in a blink): thin lines instead of round eyes.
export function closeEyes(shape: Shape): Shape {
  if (shape.kind !== "ellipsoid" || shape.color !== EYES) return shape;
  return { ...shape, radii: [shape.radii[0] * 1.2, shape.radii[1] * 0.3, shape.radii[2]] };
}

// Every shape of a character in an outfit and colors, in one walking picture
// (with the eyes closed for a blink).
export function characterShapes(outfitId: string, colors: PartColors, frame: Frame, addonId = "none", eyesClosed = false): Shape[] {
  const swing = legSwing(frame);
  const headwear = HEADWEAR[outfitId] ?? HEADWEAR.traveler;
  const shapes: Shape[] = [
    ...leg(1, swing, colors),
    ...leg(-1, -swing, colors),
    blob([0, 0.56, 0], [0.24, 0.13, 0.18], colors.legs), // hips
    blob([0, 0.8, 0], [0.27, 0.3, 0.2], colors.body), // body
    ...arm(1, -swing * 0.8, colors),
    ...arm(-1, swing * 0.8, colors),
    tube([0, 1.0, 0], [0, 1.15, 0], 0.11, SKIN), // neck
    ball(HEAD, HEAD_RADIUS, SKIN),
    blob(at(HEAD, [0.15, -0.02, 0.37]), [0.045, 0.075, 0.045], EYES),
    blob(at(HEAD, [-0.15, -0.02, 0.37]), [0.045, 0.075, 0.045], EYES),
    blob(at(HEAD, [0.25, -0.14, 0.32]), [0.06, 0.035, 0.03], CHEEKS),
    blob(at(HEAD, [-0.25, -0.14, 0.32]), [0.06, 0.035, 0.03], CHEEKS),
    ...headwear(colors.head),
    ...(ADDON_MODELS[addonId]?.() ?? []),
  ];
  return eyesClosed ? shapes.map(closeEyes) : shapes;
}

// The picture size of a character: the smooth look (a) and the chunky look (b).
export const CHARACTER_VIEW = { width: 32, height: 46, scale: 22, footRow: 43 };

export function characterView(facing: Facing, size = CHARACTER_VIEW): View {
  return { ...size, yaw: YAW[facing] };
}

// ---------- Pets ----------

// Four legs: the front-left and back-right step together, then the others.
function petLegs(front: number, back: number, width: number, hip: number, radius: number, frame: Frame, color: string): Shape[] {
  const swing = legSwing(frame) * 0.8;
  return [
    [width, front, swing],
    [-width, front, -swing],
    [width, back, -swing],
    [-width, back, swing],
  ].map(([x, z, s]) => {
    const top: Vec3 = [x, hip, z];
    const foot = at(top, turnX([0, -hip + radius, 0], -s));
    return tube(top, foot, radius, color);
  });
}

type PetModel = (p: Palette, frame: Frame) => Shape[];

const PET_MODELS: Record<string, PetModel> = {
  cat: (p, frame) => [
    ...petLegs(0.14, -0.2, 0.09, 0.24, 0.045, frame, p.f),
    blob([0, 0.3, -0.03], [0.16, 0.15, 0.27], p.f),
    blob([0, 0.25, 0.02], [0.11, 0.09, 0.2], p.l),
    tube([0, 0.34, -0.28], [0.05, 0.58, -0.42], 0.04, p.f),
    ball([0, 0.48, 0.22], 0.19, p.f),
    blob([0.11, 0.66, 0.2], [0.06, 0.09, 0.04], p.f),
    blob([-0.11, 0.66, 0.2], [0.06, 0.09, 0.04], p.f),
    blob([0.07, 0.5, 0.39], [0.03, 0.045, 0.02], p.e),
    blob([-0.07, 0.5, 0.39], [0.03, 0.045, 0.02], p.e),
    ball([0, 0.44, 0.41], 0.025, p.n),
  ],
  dog: (p, frame) => [
    ...petLegs(0.15, -0.2, 0.1, 0.25, 0.05, frame, p.f),
    blob([0, 0.32, -0.03], [0.18, 0.16, 0.28], p.f),
    blob([0, 0.27, 0.03], [0.12, 0.09, 0.2], p.l),
    tube([0, 0.38, -0.28], [0, 0.55, -0.38], 0.04, p.f),
    ball([0, 0.52, 0.22], 0.2, p.f),
    blob([0, 0.46, 0.38], [0.1, 0.08, 0.1], p.l),
    blob([0.18, 0.5, 0.2], [0.05, 0.14, 0.08], p.k),
    blob([-0.18, 0.5, 0.2], [0.05, 0.14, 0.08], p.k),
    blob([0.08, 0.56, 0.38], [0.03, 0.04, 0.02], p.e),
    blob([-0.08, 0.56, 0.38], [0.03, 0.04, 0.02], p.e),
    ball([0, 0.49, 0.47], 0.035, p.n),
  ],
  bunny: (p, frame) => [
    ...petLegs(0.12, -0.14, 0.08, 0.18, 0.05, frame, p.f),
    blob([0, 0.28, -0.02], [0.18, 0.18, 0.24], p.f),
    ball([0, 0.3, -0.27], 0.08, p.l),
    ball([0, 0.46, 0.18], 0.18, p.f),
    blob([0.07, 0.74, 0.15], [0.05, 0.18, 0.045], p.f),
    blob([-0.07, 0.74, 0.15], [0.05, 0.18, 0.045], p.f),
    blob([0.07, 0.74, 0.19], [0.025, 0.13, 0.01], p.i),
    blob([-0.07, 0.74, 0.19], [0.025, 0.13, 0.01], p.i),
    blob([0.07, 0.48, 0.34], [0.03, 0.04, 0.02], p.e),
    blob([-0.07, 0.48, 0.34], [0.03, 0.04, 0.02], p.e),
    ball([0, 0.43, 0.36], 0.025, p.n),
  ],
  fox: (p, frame) => [
    ...petLegs(0.14, -0.2, 0.09, 0.25, 0.045, frame, p.k),
    blob([0, 0.31, -0.03], [0.16, 0.15, 0.28], p.f),
    blob([0, 0.26, 0.02], [0.11, 0.09, 0.2], p.l),
    blob([0, 0.4, -0.42], [0.11, 0.11, 0.2], p.f),
    ball([0, 0.42, -0.6], 0.07, p.l),
    ball([0, 0.49, 0.22], 0.19, p.f),
    blob([0, 0.44, 0.37], [0.1, 0.07, 0.1], p.l),
    blob([0.12, 0.69, 0.18], [0.06, 0.12, 0.04], p.f),
    blob([-0.12, 0.69, 0.18], [0.06, 0.12, 0.04], p.f),
    ball([0.13, 0.79, 0.18], 0.035, p.k),
    ball([-0.13, 0.79, 0.18], 0.035, p.k),
    blob([0.08, 0.52, 0.37], [0.03, 0.04, 0.02], p.e),
    blob([-0.08, 0.52, 0.37], [0.03, 0.04, 0.02], p.e),
    ball([0, 0.46, 0.47], 0.03, p.n),
  ],
  owl: (p, frame) => [
    ...petLegs(0.04, -0.04, 0.07, 0.08, 0.035, frame, p.n),
    blob([0, 0.36, 0], [0.22, 0.28, 0.2], p.f),
    blob([0, 0.3, 0.06], [0.15, 0.18, 0.16], p.l),
    blob([0.21, 0.34, -0.02], [0.06, 0.18, 0.14], darken(p.f, 0.85)),
    blob([-0.21, 0.34, -0.02], [0.06, 0.18, 0.14], darken(p.f, 0.85)),
    blob([0.09, 0.5, 0.15], [0.08, 0.08, 0.04], p.w),
    blob([-0.09, 0.5, 0.15], [0.08, 0.08, 0.04], p.w),
    ball([0.09, 0.5, 0.19], 0.035, p.e),
    ball([-0.09, 0.5, 0.19], 0.035, p.e),
    blob([0, 0.44, 0.2], [0.03, 0.04, 0.03], p.n),
    blob([0.15, 0.66, 0], [0.04, 0.08, 0.04], p.f),
    blob([-0.15, 0.66, 0], [0.04, 0.08, 0.04], p.f),
  ],
};

export const MODEL_PETS = Object.keys(PET_MODELS);

export function petShapes(petId: string, palette: Palette, frame: Frame): Shape[] {
  return (PET_MODELS[petId] ?? PET_MODELS.cat)(palette, frame);
}

export const PET_VIEW = { width: 32, height: 28, scale: 34, footRow: 25 };

export function petView(facing: Facing, size = PET_VIEW): View {
  return { ...size, yaw: YAW[facing] };
}
