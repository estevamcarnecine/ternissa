import { describe, expect, it } from "vitest";
import {
  LIGHT,
  OUTLINE_DARKNESS,
  SHADES,
  hitShape,
  normalize,
  renderShapes,
  shadeColor,
  shadeIndex,
  turnX,
  turnY,
  type Shape,
  type Vec3,
} from "./model3d";
import { darken } from "./spriteData";

const BALL: Shape = { kind: "ellipsoid", center: [0, 1, 0], radii: [0.5, 0.5, 0.5], color: "#808080" };
const VIEW = { width: 24, height: 24, scale: 10, footRow: 22, yaw: 0, pitch: 0 };
const brightness = (hex: string | undefined) => (hex ? parseInt(hex.slice(1, 3), 16) : -1);

describe("turning", () => {
  it("turns around y: facing +z becomes facing +x after a quarter turn", () => {
    const turned = turnY([0, 0, 1], Math.PI / 2);
    expect(turned[0]).toBeCloseTo(1);
    expect(turned[2]).toBeCloseTo(0);
  });

  it("turns around x: a leg pointing down swings forward", () => {
    const foot = turnX([0, -1, 0], -0.5);
    expect(foot[2]).toBeGreaterThan(0);
    expect(foot[1]).toBeLessThan(0);
  });

  it("makes directions one unit long", () => {
    const n = normalize([3, 4, 0]);
    expect(Math.hypot(...n)).toBeCloseTo(1);
  });
});

describe("hitting shapes", () => {
  const down: Vec3 = [0, 0, -1]; // looking from the front, along -z

  it("hits a ball in front, with the surface facing the viewer", () => {
    const hit = hitShape(BALL, [0, 1, 5], down)!;
    expect(hit.t).toBeCloseTo(4.5);
    expect(hit.normal[2]).toBeCloseTo(1);
  });

  it("misses a ball beside the ray", () => {
    expect(hitShape(BALL, [2, 1, 5], down)).toBeUndefined();
  });

  it("keeps only the clipped part of a shape: the top half of a ball", () => {
    const cap: Shape = { ...BALL, clip: [{ axis: 1, min: 1 }] };
    expect(hitShape(cap, [0, 1.2, 5], down)).toBeDefined();
    expect(hitShape(cap, [0, 0.8, 5], down)).toBeUndefined();
  });

  it("hits a rounded tube on its side and on its round end", () => {
    const tube: Shape = { kind: "capsule", a: [0, 0, 0], b: [0, 1, 0], radius: 0.2, color: "#808080" };
    expect(hitShape(tube, [0, 0.5, 5], down)?.t).toBeCloseTo(4.8);
    expect(hitShape(tube, [0, 1.1, 5], down)).toBeDefined(); // the top end
    expect(hitShape(tube, [0, 1.3, 5], down)).toBeUndefined();
  });

  it("hits a box on the face toward the viewer", () => {
    const box: Shape = { kind: "box", center: [0, 0, 0], half: [1, 1, 1], color: "#808080" };
    const hit = hitShape(box, [0.5, 0.5, 5], down)!;
    expect(hit.t).toBeCloseTo(4);
    expect(hit.normal).toEqual([0, 0, 1]);
  });
});

describe("light and shade", () => {
  it("has 4 shades, from dark to a highlight", () => {
    expect(SHADES).toHaveLength(4);
    for (let i = 1; i < SHADES.length; i++) expect(SHADES[i]).toBeGreaterThan(SHADES[i - 1]);
  });

  it("gives the brightest shade to a surface facing the light, the darkest facing away", () => {
    expect(shadeIndex(LIGHT)).toBe(3);
    expect(shadeIndex([-LIGHT[0], -LIGHT[1], -LIGHT[2]])).toBe(0);
  });

  it("keeps the color itself as the middle-light shade", () => {
    expect(shadeColor("#808080", 2)).toBe("#808080");
    expect(brightness(shadeColor("#808080", 0))).toBeLessThan(128);
    expect(brightness(shadeColor("#808080", 3))).toBeGreaterThan(128);
  });
});

describe("painting a picture", () => {
  const picture = renderShapes([BALL], VIEW);

  it("has the size asked for, and is see-through where there is no shape", () => {
    expect(picture).toHaveLength(24);
    expect(picture.every((row) => row.length === 24)).toBe(true);
    expect(picture[0][0]).toBeUndefined();
  });

  it("puts the feet row at y = 0: the ball, 1 unit up, is drawn 10 rows higher", () => {
    expect(picture[12][12]).toBeDefined(); // the middle of the ball
    expect(picture[21][12]).toBeUndefined(); // below the ball
  });

  it("lights the top-left of a ball more than its bottom-right", () => {
    expect(brightness(picture[9][9])).toBeGreaterThan(brightness(picture[15][15]));
  });

  it("outlines the edge with a darker shade", () => {
    const edge = picture[12].findIndex((c) => c !== undefined);
    const inner = picture[12][edge + 1]!;
    expect(brightness(picture[12][edge])).toBeLessThan(brightness(inner));
    expect(picture[12][edge]).toMatch(/^#[0-9a-f]{6}$/);
    expect(OUTLINE_DARKNESS).toBeLessThan(1);
  });

  it("draws the nearest shape in front", () => {
    const front: Shape = { kind: "ellipsoid", center: [0, 1, 1], radii: [0.2, 0.2, 0.2], color: "#ff0000" };
    const both = renderShapes([BALL, front], VIEW);
    expect(both[12][12]).toMatch(/^#[0-9a-f]{2}0000$/); // red: the small ball is nearer
  });

  it("turns the model: from the side, something on its front shows on the right", () => {
    const nose: Shape = { kind: "ellipsoid", center: [0, 1, 0.6], radii: [0.15, 0.15, 0.15], color: "#ff0000" };
    const side = renderShapes([BALL, nose], { ...VIEW, yaw: Math.PI / 2 });
    const red = (row: (string | undefined)[]) => row.findIndex((c) => !!c && /^#[0-9a-f]{2}0000$/.test(c));
    expect(red(side[12])).toBeGreaterThan(12);
    expect(darken("#ff0000", 0.5)).toMatch(/0000$/); // the test's "red" check also works for shades
  });
});
