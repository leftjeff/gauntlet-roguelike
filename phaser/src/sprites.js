// Sheet keys and initial frame picks.
// Frame index = row * columns + col. Sheets are 16x16 tiles with 1px spacing.
//
// Columns per sheet:
//   env     (roguelikeSheet_transparent)  — 57 cols × 31 rows (1767 frames)
//   chars   (roguelikeChar_transparent)   — 54 cols × 12 rows (648 frames)
//   indoors (roguelikeIndoor_transparent) — 27 cols × 18 rows (486 frames)
//
// These picks are first-pass guesses. Change the row/col and the game updates.

const f = (cols, row, col) => row * cols + col;

export const SHEET_ENV     = 'env';
export const SHEET_CHARS   = 'chars';
export const SHEET_INDOORS = 'indoors';

export const FRAME = {
  warrior: f(54, 6, 0),   // chars: bearded armored figure
  wall:    f(57, 16, 41), // env: stone/brick wall
  floor:   f(57, 26, 1),  // env: flat dungeon-floor center
};
