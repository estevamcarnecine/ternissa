// The world map: a grid of tiles.
// Each number is one tile: 0 = grass (you can walk on it), 1 = wall (blocked).

export const GRASS = 0;
export const WALL = 1;

export type Tile = typeof GRASS | typeof WALL;

// A map is a list of rows. map[y][x] is the tile at column x, row y.
export type TileMap = Tile[][];

export const MAP_WIDTH = 15;
export const MAP_HEIGHT = 11;

// prettier-ignore
export const worldMap: TileMap = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,1,1,1,0,0,0,0,1,0,0,0,1],
  [1,0,0,1,0,0,0,0,0,0,1,0,0,0,1],
  [1,0,0,1,0,0,0,0,0,0,1,1,1,0,1],
  [1,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
  [1,0,1,1,0,0,0,0,0,0,0,1,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];
