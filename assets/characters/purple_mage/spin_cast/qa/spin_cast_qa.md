# Purple Mage Spin Cast QA

- Runtime frames: `assets/characters/purple_mage/spin_cast/frames/spin_cast_{south|east|north|west}_NN.png`
- Assembled sheet: `D:\projects\MotherSeed2D\assets\characters\purple_mage\spin_cast\assembled\purple_mage_spin_cast_4dir_8f_320.png`
- Frame count: 8 frames for each of 4 image-generated directions.
- Frame size: 320x320, matching the existing special_cast runtime profile.
- Padded extraction strips: `assets/characters/purple_mage/spin_cast/raw/spin_cast_*_padded_extraction_strip_8f_832.png`.
- South source frames: `assets/characters/purple_mage/spin_cast/raw/generated_processed/spin_cast_generated-N.png`.
- East source frames: `assets/characters/purple_mage/spin_cast/raw/generated_east_padded/east_generated-N.png`.
- North source frames: `assets/characters/purple_mage/spin_cast/raw/generated_north_padded/north_generated-N.png`.
- West source frames: `assets/characters/purple_mage/spin_cast/raw/generated_west_padded/west_generated-N.png`.
- Generated references: `spin_cast_generated_raw.png`, `spin_cast_east_generated_raw_v2_gutter.png`, `spin_cast_north_generated_raw_v2_gutter.png`, and `spin_cast_west_generated_raw_v2_gutter.png`.
- Diagonal runtime directions fall back to nearest cardinal spin_cast frames in `character-sprites.ts`.
- No special_cast frames are used as spin_cast source material.