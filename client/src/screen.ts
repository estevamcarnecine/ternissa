// Sharp drawing on any screen.
//
// Many screens (phones, laptops with 125% or 150% display scaling) have more
// real pixels than the page's "CSS pixels". If the canvas only has one pixel
// per CSS pixel, the browser stretches it and text turns blurry. So the
// canvas gets `ratio` real pixels for each CSS pixel, and the game keeps
// drawing in CSS pixels (the drawing is scaled up by `ratio`).

export interface CanvasSize {
  width: number; // real pixels
  height: number;
}

// How many real pixels the canvas needs for a box of cssWidth × cssHeight.
export function canvasSize(cssWidth: number, cssHeight: number, ratio: number): CanvasSize {
  const safe = ratio > 0 && Number.isFinite(ratio) ? ratio : 1;
  return {
    width: Math.max(1, Math.round(cssWidth * safe)),
    height: Math.max(1, Math.round(cssHeight * safe)),
  };
}

// A position moved to the nearest real pixel, so pictures and text never
// sit between two pixels (that smears them).
export function snap(value: number, ratio: number): number {
  const safe = ratio > 0 && Number.isFinite(ratio) ? ratio : 1;
  return Math.round(value * safe) / safe;
}
