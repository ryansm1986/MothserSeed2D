import titleMusicUrl from "../../assets/Music/Mothertree_Intro_Short.mp3?url";
import overworldMusicUrl from "../../assets/Music/Mothertree_Chill_Overworld.mp3?url";
import moonfallCrashUrl from "../../assets/characters/purple_mage/spells/moonfall/sound_effects/Crashing.mp3?url";
import moonfallPortalUrl from "../../assets/characters/purple_mage/spells/moonfall/sound_effects/Portal.mp3?url";
import moonfallVoiceUrl from "../../assets/characters/purple_mage/spells/moonfall/voiceline/Moonfall.mp3?url";
import mageMoonAwaitsUrl from "../../assets/characters/purple_mage/voice_lines/Moon_awaits.mp3?url";
import moonwellVoiceUrl from "../../assets/characters/purple_mage/voice_lines/A_Moonwell.mp3?url";
import moonwellEffectUrl from "../../assets/effects/motherload/moonwell/sound/moonwell_soundeffect.mp3?url";
import warriorSwordSwishUrl from "../../assets/characters/green_warrior/sounds/sword/Sword_swish.mp3?url";
import warriorSwordThumpUrl from "../../assets/characters/green_warrior/sounds/sword/Sword_Thump.mp3?url";
import warriorByMothertreeUrl from "../../assets/characters/green_warrior/sounds/voice/Guy_ByMothertree.mp3?url";
import warriorHyahUrl from "../../assets/characters/green_warrior/sounds/voice/Guy_Hyah.mp3?url";
import warriorTimeForMotherloadUrl from "../../assets/characters/green_warrior/sounds/voice/Time_for_Motherload.mp3?url";
import warriorVerdantExplosionVoiceUrl from "../../assets/characters/green_warrior/sounds/voice/Verdant_Explosion.mp3?url";
import verdantExplosionUrl from "../../assets/characters/green_warrior/sounds/motherload/verdant_explosion.mp3?url";
import playerDodgeUrl from "../../assets/characters/green_warrior/sounds/movement/dodge_roll.mp3?url";
import playerSprintUrl from "../../assets/characters/green_warrior/sounds/movement/sprint_start.mp3?url";
import magicMissileCastUrl from "../../assets/characters/purple_mage/sounds/magic_missile_cast.mp3?url";
import magicMissileImpactUrl from "../../assets/characters/purple_mage/sounds/magic_missile_impact.mp3?url";
import radiantBrandUrl from "../../assets/characters/cleric/sounds/radiant_brand.mp3?url";
import wardPulseUrl from "../../assets/characters/cleric/sounds/ward_pulse.mp3?url";
import judgmentUrl from "../../assets/characters/cleric/sounds/judgment.mp3?url";
import golemRockSlamCrashUrl from "../../assets/sound_effects/Crashing.mp3?url";
import motherslashPulseWaveUrl from "../../assets/sound_effects/Pulse_Wave.mp3?url";
import shroomBiteSnapUrl from "../../assets/monsters/shroom_boy/sounds/shroom_bite_snap.mp3?url";
import shroomPoisonSprayUrl from "../../assets/monsters/shroom_boy/sounds/shroom_poison_spray.mp3?url";
import shroomSporeCloudUrl from "../../assets/monsters/shroom_boy/sounds/shroom_spore_cloud.mp3?url";
import shroomMouthTossUrl from "../../assets/monsters/shroom_boy/sounds/shroom_mouth_toss.mp3?url";
import shroomlingChompUrl from "../../assets/monsters/shroom_boy/sounds/shroomling_chomp.mp3?url";
import treeGoblinArmAttackUrl from "../../assets/monsters/tree_goblin/sounds/tree_goblin_arm_attack.mp3?url";
import treeGoblinHeadThrowUrl from "../../assets/monsters/tree_goblin/sounds/tree_goblin_head_throw.mp3?url";
import treeGoblinHeadHitUrl from "../../assets/monsters/tree_goblin/sounds/tree_goblin_head_hit.mp3?url";
import mossGolemRockThrowUrl from "../../assets/monsters/moss_golem_v2/sounds/moss_golem_rock_throw.mp3?url";
import mossGolemRockImpactUrl from "../../assets/monsters/moss_golem_v2/sounds/moss_golem_rock_impact.mp3?url";
import mossGolemRockSprayUrl from "../../assets/monsters/moss_golem_v2/sounds/moss_golem_rock_spray.mp3?url";
import codgerMotherTrialBeginUrl from "../../assets/characters/codger/voice_lines/Mother_Trial_begin.mp3?url";
import codgerGoUpStairsUrl from "../../assets/characters/codger/voice_lines/Go_Up_stairs.mp3?url";
import { golemAudio, shroomAudio, treeGoblinAudio } from "../game/content/enemies";
import type { SoundEventId } from "../game/state";
import { clamp } from "../game/math";

const titleMusicVolume = 0.54;
const audioSettingsStorageKey = "motherseed-audio-settings";
const defaultAudioSettings = {
  music: 0.8,
  sfx: 0.8,
};

const moonfallAudio = {
  voiceVolume: 0.8,
  portalVolume: 0.62,
  crashVolume: 0.82,
} as const;

const warriorAudio = {
  swordSwishVolume: 0.44,
  swordThumpVolume: 0.62,
  hyahVolume: 0.72,
  byMothertreeVolume: 0.78,
  timeForMotherloadVolume: 0.82,
  verdantExplosionVoiceVolume: 0.82,
  pulseWaveVolume: 0.7,
  verdantExplosionVolume: 0.72,
} as const;

const playerMovementAudio = {
  dodgeVolume: 0.5,
  sprintVolume: 0.38,
} as const;

const mageAudio = {
  magicMissileCastVolume: 0.48,
  magicMissileImpactVolume: 0.58,
  moonAwaitsVolume: 0.82,
  moonwellVoiceVolume: 0.82,
  moonwellEffectVolume: 0.7,
} as const;

const clericAudio = {
  radiantBrandVolume: 0.56,
  wardPulseVolume: 0.52,
  judgmentVolume: 0.66,
} as const;

const codgerAudio = {
  voiceVolume: 0.86,
} as const;

export type AudioSettings = typeof defaultAudioSettings;

export type AudioControls = {
  musicVolumeInput: HTMLInputElement;
  sfxVolumeInput: HTMLInputElement;
  musicVolumeValue: HTMLElement;
  sfxVolumeValue: HTMLElement;
};

export function createAudioManager(controls: AudioControls) {
  let titleMusic: HTMLAudioElement | null = null;
  let gameplayMusic: HTMLAudioElement | null = null;
  let audioSettings = loadAudioSettings();

  function saveAudioSettings() {
    localStorage.setItem(audioSettingsStorageKey, JSON.stringify(audioSettings));
  }

  function scaledVolume(baseVolume: number, categoryVolume: number) {
    return clamp(baseVolume, 0, 1) * clamp(categoryVolume, 0, 1);
  }

  function updateAudioSettingsUi() {
    const musicPercent = Math.round(audioSettings.music * 100);
    const sfxPercent = Math.round(audioSettings.sfx * 100);
    controls.musicVolumeInput.value = String(musicPercent);
    controls.sfxVolumeInput.value = String(sfxPercent);
    controls.musicVolumeValue.textContent = `${musicPercent}%`;
    controls.sfxVolumeValue.textContent = `${sfxPercent}%`;
  }

  function applyMusicVolume() {
    if (titleMusic) titleMusic.volume = scaledVolume(titleMusicVolume, audioSettings.music);
    if (gameplayMusic) gameplayMusic.volume = scaledVolume(0.48, audioSettings.music);
  }

  function playSound(url: string, volume = 1) {
    const sound = new Audio(url);
    sound.volume = scaledVolume(volume, audioSettings.sfx);
    void sound.play().catch(() => undefined);
  }

  function ensureTitleMusic() {
    if (titleMusic) return titleMusic;
    titleMusic = new Audio(titleMusicUrl);
    titleMusic.loop = true;
    applyMusicVolume();
    return titleMusic;
  }

  function ensureGameplayMusic() {
    if (gameplayMusic) return gameplayMusic;
    gameplayMusic = new Audio(overworldMusicUrl);
    gameplayMusic.loop = true;
    applyMusicVolume();
    return gameplayMusic;
  }

  function playTitleMusic() {
    const music = ensureTitleMusic();
    void music.play().catch(() => undefined);
  }

  function stopTitleMusic() {
    if (!titleMusic) return;
    titleMusic.pause();
    titleMusic.currentTime = 0;
  }

  function playGameplayMusic() {
    const music = ensureGameplayMusic();
    void music.play().catch(() => undefined);
  }

  function stopGameplayMusic() {
    if (!gameplayMusic) return;
    gameplayMusic.pause();
    gameplayMusic.currentTime = 0;
  }

  function playEventSound(id: SoundEventId) {
    if (id === "moonfallVoice") playSound(moonfallVoiceUrl, moonfallAudio.voiceVolume);
    if (id === "moonwellVoice") playSound(moonwellVoiceUrl, mageAudio.moonwellVoiceVolume);
    if (id === "moonwellEffect") playSound(moonwellEffectUrl, mageAudio.moonwellEffectVolume);
    if (id === "mageMoonAwaits") playSound(mageMoonAwaitsUrl, mageAudio.moonAwaitsVolume);
    if (id === "moonfallPortal") playSound(moonfallPortalUrl, moonfallAudio.portalVolume);
    if (id === "moonfallCrash") playSound(moonfallCrashUrl, moonfallAudio.crashVolume);
    if (id === "golemRockSlamCrash") playSound(golemRockSlamCrashUrl, golemAudio.rockSlamCrashVolume);
    if (id === "warriorSwordSwish") playSound(warriorSwordSwishUrl, warriorAudio.swordSwishVolume);
    if (id === "warriorSwordThump") playSound(warriorSwordThumpUrl, warriorAudio.swordThumpVolume);
    if (id === "warriorHyah") playSound(warriorHyahUrl, warriorAudio.hyahVolume);
    if (id === "warriorByMothertree") playSound(warriorByMothertreeUrl, warriorAudio.byMothertreeVolume);
    if (id === "warriorTimeForMotherload") playSound(warriorTimeForMotherloadUrl, warriorAudio.timeForMotherloadVolume);
    if (id === "warriorVerdantExplosionVoice") playSound(warriorVerdantExplosionVoiceUrl, warriorAudio.verdantExplosionVoiceVolume);
    if (id === "motherslashPulseWave") playSound(motherslashPulseWaveUrl, warriorAudio.pulseWaveVolume);
    if (id === "verdantExplosion") playSound(verdantExplosionUrl, warriorAudio.verdantExplosionVolume);
    if (id === "shroomBiteSnap") playSound(shroomBiteSnapUrl, shroomAudio.biteSnapVolume);
    if (id === "shroomPoisonSpray") playSound(shroomPoisonSprayUrl, shroomAudio.poisonSprayVolume);
    if (id === "shroomSporeCloud") playSound(shroomSporeCloudUrl, shroomAudio.sporeCloudVolume);
    if (id === "shroomMouthToss") playSound(shroomMouthTossUrl, shroomAudio.mouthTossVolume);
    if (id === "shroomlingChomp") playSound(shroomlingChompUrl, shroomAudio.shroomlingChompVolume);
    if (id === "playerDodge") playSound(playerDodgeUrl, playerMovementAudio.dodgeVolume);
    if (id === "playerSprint") playSound(playerSprintUrl, playerMovementAudio.sprintVolume);
    if (id === "magicMissileCast") playSound(magicMissileCastUrl, mageAudio.magicMissileCastVolume);
    if (id === "magicMissileImpact") playSound(magicMissileImpactUrl, mageAudio.magicMissileImpactVolume);
    if (id === "radiantBrand") playSound(radiantBrandUrl, clericAudio.radiantBrandVolume);
    if (id === "wardPulse") playSound(wardPulseUrl, clericAudio.wardPulseVolume);
    if (id === "judgment") playSound(judgmentUrl, clericAudio.judgmentVolume);
    if (id === "treeGoblinArmAttack") playSound(treeGoblinArmAttackUrl, treeGoblinAudio.armAttackVolume);
    if (id === "treeGoblinHeadThrow") playSound(treeGoblinHeadThrowUrl, treeGoblinAudio.headThrowVolume);
    if (id === "treeGoblinHeadHit") playSound(treeGoblinHeadHitUrl, treeGoblinAudio.headHitVolume);
    if (id === "mossGolemRockThrow") playSound(mossGolemRockThrowUrl, golemAudio.rockThrowVolume);
    if (id === "mossGolemRockImpact") playSound(mossGolemRockImpactUrl, golemAudio.rockImpactVolume);
    if (id === "mossGolemRockSpray") playSound(mossGolemRockSprayUrl, golemAudio.rockSprayVolume);
    if (id === "codgerMotherTrialBegin") playSound(codgerMotherTrialBeginUrl, codgerAudio.voiceVolume);
    if (id === "codgerGoUpStairs") playSound(codgerGoUpStairsUrl, codgerAudio.voiceVolume);
  }

  controls.musicVolumeInput.addEventListener("input", () => {
    audioSettings = {
      ...audioSettings,
      music: clamp(Number(controls.musicVolumeInput.value) / 100, 0, 1),
    };
    applyMusicVolume();
    updateAudioSettingsUi();
    saveAudioSettings();
  });

  controls.sfxVolumeInput.addEventListener("input", () => {
    audioSettings = {
      ...audioSettings,
      sfx: clamp(Number(controls.sfxVolumeInput.value) / 100, 0, 1),
    };
    updateAudioSettingsUi();
    saveAudioSettings();
  });

  updateAudioSettingsUi();

  return {
    updateAudioSettingsUi,
    playTitleMusic,
    stopTitleMusic,
    playGameplayMusic,
    stopGameplayMusic,
    playEventSound,
  };
}

function loadAudioSettings(): AudioSettings {
  try {
    const stored = localStorage.getItem(audioSettingsStorageKey);
    if (!stored) return { ...defaultAudioSettings };
    const parsed = JSON.parse(stored) as Partial<AudioSettings>;
    return {
      music: clamp(Number(parsed.music ?? defaultAudioSettings.music), 0, 1),
      sfx: clamp(Number(parsed.sfx ?? defaultAudioSettings.sfx), 0, 1),
    };
  } catch {
    return { ...defaultAudioSettings };
  }
}
