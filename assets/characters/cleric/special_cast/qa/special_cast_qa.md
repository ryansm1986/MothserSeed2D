# Cleric Special Cast QA

- Animation: `special_cast`
- Directions: south, east, north, west
- Frames: 4 per direction
- Runtime frame size: 384 x 384 transparent PNG
- Motion read: staff raises high overhead, then green-gold holy grove glow and leaf motes build around the staff.
- Processor QC: no edge-touch frames reported after padding and normalization.

Preview files:
- `assembled/cleric_special_cast_4dir_4f_384_preview.png`
- `preview/cleric_special_cast_south_4f.gif`
- `preview/cleric_special_cast_east_4f.gif`
- `preview/cleric_special_cast_north_4f.gif`
- `preview/cleric_special_cast_west_4f.gif`

## Face-fix pass

- Regenerated row 2/east and row 4/west so side-profile faces remain complete and unobstructed.
- Processor QC for regenerated east/west rows reports no edge-touch frames.

## Alpha repair pass

- Repaired side-profile face alpha in row 2/east and row 4/west by restoring face, hair, beard, and outline pixels from the raw source crops.
- Added magenta QA strips: `qa/face_alpha_patch_east_magenta.png` and `qa/face_alpha_patch_west_magenta.png`.
