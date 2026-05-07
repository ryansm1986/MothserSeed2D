# Purple Mage Special Cast QA

- Animation: `special_cast_staff_raised_high`
- Directions: `south`, `east`, `north`, `west`
- Frames per direction: 4
- Runtime frame size: 384 x 384 px
- Processing: shared scale, feet alignment, transparent output, edge-touch rejection enabled

## Visual Check

- Staff raises clearly above the head in every direction.
- Cyan and gold spell effects stay attached to the staff area and do not cover the character body.
- Feet/bottom anchor remains stable enough for an action cast.
- East faces right and west faces left after swapping the mirrored side-view raw strips before final processing.
- Preview sheet: `assets/characters/purple_mage/special_cast/assembled/purple_mage_special_cast_4dir_4f_384_preview.png`

## Files

- Final frames: `assets/characters/purple_mage/special_cast/frames/`
- Direction GIFs: `assets/characters/purple_mage/special_cast/preview/`
- Transparent 4-direction sheet: `assets/characters/purple_mage/special_cast/assembled/purple_mage_special_cast_4dir_4f_384.png`
- Assembly metadata: `assets/characters/purple_mage/special_cast/assembled/purple_mage_special_cast_4dir_4f_384.json`
