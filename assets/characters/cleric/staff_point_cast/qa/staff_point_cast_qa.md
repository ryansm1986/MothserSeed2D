# Cleric Staff Point Cast QA

- Runtime frames: `assets/characters/cleric/staff_point_cast/frames/staff_point_cast_{south|east|north|west}_NN.png`
- Assembled sheet: `assets/characters/cleric/staff_point_cast/assembled/cleric_staff_point_cast_4dir_4f_384.png`
- Preview sheet: `assets/characters/cleric/staff_point_cast/assembled/cleric_staff_point_cast_4dir_4f_384_preview.png`
- Frame count: 4 frames for each of 4 cardinal directions.
- Frame size: 384x384 transparent PNG.
- Source strips: `assets/characters/cleric/staff_point_cast/raw/cleric_staff_point_cast_*_raw_4f_magenta.png`
- Processing: image-generated one-row strips, chroma-key cleanup, shared-scale feet alignment, final targeted magenta/purple matte cleanup on runtime frame copies.
- QC: no opaque edge pixels, no wrong-size frames, no fully transparent frames, and no magenta-like opaque matte pixels in `assembled/cleric_staff_point_cast_4dir_4f_384_qc.json`.
- Runtime wiring: `src/render/canvas2d/character-sprites.ts` maps cleric `attack1`, `attack1_side_slash`, and `attack2` to `staff_point_cast` cardinal frames; diagonal facings fall back to the nearest cardinal direction.
