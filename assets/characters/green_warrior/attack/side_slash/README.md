# Side Slash

Imagen-generated green warrior side-slash attack animation.

- `sheet-transparent.png`: 4 row by 6 column transparent sheet.
- `attack_cardinal_side_slash-[1-24].png`: row-major extracted frames.
- `down/`, `left/`, `right/`, `up/`: direction-specific frames, strips, and GIF previews.
- `raw-sheet.png`: original Imagen output, preserved for audit/regeneration.
- `raw-sheet-clean.png`: magenta-cleaned source produced by the sprite processor.
- `pipeline-meta.json`: cleanup and frame extraction metadata.

Rows are ordered down, left, right, up. The runtime alternates this animation with `attack/down_slash/frames` for warrior auto-attacks.

Frame 16 / `right/attack_right_04.png` was replaced from the manually fixed source crop in `assets/characters/green_warrior/attack_side_slash/manual_fixes/cardinal_side_slash_frame_16_source.png`.
