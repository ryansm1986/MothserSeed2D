import { characterClasses } from "./content/classes";
import { world } from "./world/arena";
import type {
  AnimationName,
  AutoAttackLoopState,
  BranchLatticeState,
  CardinalDirectionName,
  ClassId,
  CombatState,
  DirectionName,
  FrameGear,
  GearDrop,
  GearEquipSlot,
  LatticeAbilityOption,
  MonsterId,
  MonsterAnimationName,
  PlayerLifeState,
  TelegraphKind,
  Vec2,
  WorldAssetName,
} from "./types";

export type Obstacle = { x: number; y: number; rx: number; ry: number; asset: WorldAssetName; scale: number };

export const branchLatticeAbilitySlotCount = 5;
export const branchLatticeModifierSlotCount = 6;
export const inventoryColumnCount = 7;
export const inventoryRowCount = 7;

export type PlayerState = Vec2 & {
  lifeState: PlayerLifeState;
  radius: number;
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  meter: number;
  maxMeter: number;
  speed: number;
  sprintSpeed: number;
  sprintStaminaCost: number;
  staminaRegen: number;
  dodgeSpeed: number;
  dodgeTime: number;
  dodgeAnimTime: number;
  invulnerableTime: number;
  facing: Vec2;
  anim: AnimationName;
  direction: DirectionName;
  animTimer: number;
  animFrame: number;
  attackFlash: number;
  specialFlash: number;
  frontFlipSlashTime: number;
  autoTimer: number;
  autoCount: number;
};

export type EnemyState = Vec2 & {
  instanceId: string;
  monsterId: MonsterId;
  name: string;
  radius: number;
  health: number;
  maxHealth: number;
  state: CombatState;
  stateTimer: number;
  attackIndex: number;
  currentAttack: TelegraphKind;
  attackForward: Vec2;
  attackCooldowns: Record<TelegraphKind, number>;
  hasHitPlayer: boolean;
  rockSlamCrashPlayed: boolean;
  chainTag: string;
  chainTimer: number;
  bleedTimer: number;
  bleedTick: number;
  flashTimer: number;
  anim: MonsterAnimationName;
  direction: DirectionName;
  animTimer: number;
  animFrame: number;
  visible: boolean;
};

export type MagicMissileProjectile = Vec2 & {
  rotation: number;
  speed: number;
  damage: number;
  ttl: number;
};

export type MoonfallStrike = {
  x: number;
  startY: number;
  targetY: number;
  timer: number;
  duration: number;
  damage: number;
  radius: number;
  impacted: boolean;
  crashPlayed: boolean;
};

export type MotherslashWave = Vec2 & {
  timer: number;
  delay: number;
  duration: number;
  maxRadius: number;
  damage: number;
  chainTag: string;
  hitEnemyIds: string[];
};

export type EnemyRockThrowProjectile = Vec2 & {
  ownerMonsterId: MonsterId;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  timer: number;
  duration: number;
  rotation: number;
  spin: number;
};

export type ShroomSporeCloud = Vec2 & {
  radius: number;
  timer: number;
  duration: number;
  damage: number;
  hitTimer: number;
};

export type ShroomlingProjectile = Vec2 & {
  vx: number;
  vy: number;
  direction: CardinalDirectionName;
  radius: number;
  timer: number;
  tossDuration: number;
  duration: number;
  damage: number;
  attackTimer: number;
  chaseChompTimer: number;
};

export type TreeGoblinHeadProjectile = Vec2 & {
  ownerId: string;
  originX: number;
  originY: number;
  baseAngle: number;
  radius: number;
  timer: number;
  duration: number;
  damage: number;
  hitTimer: number;
};

export type PendingMagicMissileCast = {
  damage: number;
  timer: number;
};

export type PendingMoonfallCast = {
  x: number;
  y: number;
  damage: number;
  radius: number;
  timer: number;
};

export type MotherLoadWindowState = {
  isActive: boolean;
  sourceAbilityId: string | null;
  sourceAbilityName: string | null;
};

export type VerdantExplosionEffect = Vec2 & {
  timer: number;
  duration: number;
  soundPlayed: boolean;
};

export type MoonwellBeamEffect = Vec2 & {
  timer: number;
  duration: number;
  soundPlayed: boolean;
};

export type MoonBurstEffect = Vec2 & {
  timer: number;
  duration: number;
  damage: number;
  radius: number;
  hasHit: boolean;
};

export type FloatingCombatText = Vec2 & {
  id: string;
  kind: "enemyDamage";
  value: number;
  timer: number;
  duration: number;
  driftX: number;
};

export type CombatRuntimeState = {
  cooldowns: Record<string, number>;
  magicMissiles: MagicMissileProjectile[];
  moonfallStrikes: MoonfallStrike[];
  motherslashWaves: MotherslashWave[];
  verdantExplosions: VerdantExplosionEffect[];
  moonwellBeams: MoonwellBeamEffect[];
  moonBurstEffects: MoonBurstEffect[];
  enemyRockThrows: EnemyRockThrowProjectile[];
  shroomSporeClouds: ShroomSporeCloud[];
  shroomlings: ShroomlingProjectile[];
  treeGoblinHeads: TreeGoblinHeadProjectile[];
  floatingCombatTexts: FloatingCombatText[];
  nextFloatingCombatTextId: number;
  pendingMagicMissileCast: PendingMagicMissileCast | null;
  pendingMoonfallCast: PendingMoonfallCast | null;
  motherLoadWindow: MotherLoadWindowState;
  targetLocked: boolean;
  droppedGear: GearDrop | null;
  droppedGearSourceLabel: string | null;
  lootCorpseId: string | null;
  hoveredLootCorpseId: string | null;
  inventoryItems: InventoryBagItem[];
  nextInventoryItemId: number;
  equippedItems: Partial<Record<GearEquipSlot, GearDrop>>;
  equippedGear: GearDrop;
  branchLattice: BranchLatticeState;
  autoLoop: AutoAttackLoopState;
  playerRespawnTimer: number;
  respawnTimer: number;
  roomIndex: number;
  roomTransitionCooldown: number;
};

export type InventoryBagItem = {
  id: string;
  gear: GearDrop;
  classId: ClassId;
  slot: number;
  width: number;
  height: number;
};

export type UiFlowState = {
  isTitleActive: boolean;
  isCharacterSelectActive: boolean;
  isPaused: boolean;
  isInventoryOpen: boolean;
  isLootOpen: boolean;
  isBranchLatticeOpen: boolean;
  pauseMenuSource: "gameplay" | "title" | null;
};

export type SoundEventId =
  | "moonfallVoice"
  | "moonwellVoice"
  | "moonwellEffect"
  | "mageMoonAwaits"
  | "moonfallPortal"
  | "moonfallCrash"
  | "golemRockSlamCrash"
  | "warriorSwordSwish"
  | "warriorSwordThump"
  | "warriorHyah"
  | "warriorByMothertree"
  | "warriorTimeForMotherload"
  | "warriorVerdantExplosionVoice"
  | "motherslashPulseWave"
  | "verdantExplosion"
  | "shroomBiteSnap"
  | "shroomPoisonSpray"
  | "shroomSporeCloud"
  | "shroomMouthToss"
  | "shroomlingChomp"
  | "playerDodge"
  | "playerSprint"
  | "magicMissileCast"
  | "magicMissileImpact"
  | "radiantBrand"
  | "wardPulse"
  | "judgment"
  | "treeGoblinArmAttack"
  | "treeGoblinHeadThrow"
  | "treeGoblinHeadHit"
  | "mossGolemRockThrow"
  | "mossGolemRockImpact"
  | "mossGolemRockSpray"
  | "codgerTutorialTrialBegin"
  | "codgerTutorialAmuletLattice"
  | "codgerTutorialPressO"
  | "codgerTutorialLatticeAbilities"
  | "codgerTutorialLatticeModifiers"
  | "codgerTutorialLatticeLoop"
  | "codgerTutorialAutoAttack"
  | "codgerTutorialMeter"
  | "codgerTutorialMotherLoad"
  | "codgerTutorialSkipped"
  | "codgerTutorialGoUpstairs"
  | "codgerMotherTrialBegin"
  | "codgerGoUpStairs";

export type GameEvent =
  | { kind: "log"; message: string; detail: string }
  | { kind: "sound"; id: SoundEventId };

export type GameState = {
  selectedClassId: ClassId;
  player: PlayerState;
  enemy: EnemyState;
  extraEnemies: EnemyState[];
  obstacles: Obstacle[];
  combat: CombatRuntimeState;
  intro: IntroRoomState;
  ui: UiFlowState;
};

export type IntroRoomState = {
  codger: {
    x: number;
    y: number;
    radius: number;
    interactRadius: number;
    phase: "waiting" | "giftOffered" | "readyForStairs";
    dialogueText: string | null;
    animTimer: number;
    animFrame: number;
  };
  tutorial: CodgerTutorialState;
};

export type CodgerTutorialStep =
  | "waiting"
  | "equipAmulet"
  | "amuletEquippedChoice"
  | "openLattice"
  | "latticeTourAbilities"
  | "latticeTourModifiers"
  | "latticeTourLoop"
  | "autoAttackExplain"
  | "bloomMeterExplain"
  | "motherLoadExplain"
  | "readyForStairs";

export type CodgerTutorialCompletionReason = "completed" | "skipped";

export type CodgerTutorialState = {
  step: CodgerTutorialStep;
  completionReason: CodgerTutorialCompletionReason | null;
};

export function createInitialGameState(selectedClassId: ClassId = "warrior"): GameState {
  const initialWeapon = createStartingWeapon(selectedClassId);
  const equippedItems: Partial<Record<GearEquipSlot, GearDrop>> = { weapon: initialWeapon };
  const branchLattice = createBranchLatticeState(selectedClassId, "Common");

  return {
    selectedClassId,
    player: {
      lifeState: "alive",
      x: world.playerSpawn.x,
      y: world.playerSpawn.y,
      radius: 26,
      health: 140,
      maxHealth: 140,
      stamina: 100,
      maxStamina: 100,
      meter: 0,
      maxMeter: 100,
      speed: 235,
      sprintSpeed: 345,
      sprintStaminaCost: 22,
      staminaRegen: 18,
      dodgeSpeed: 680,
      dodgeTime: 0,
      dodgeAnimTime: 0,
      invulnerableTime: 0,
      facing: { x: 0, y: -1 },
      anim: "idle",
      direction: "down",
      animTimer: 0,
      animFrame: 0,
      attackFlash: 0,
      specialFlash: 0,
      frontFlipSlashTime: 0,
      autoTimer: 0,
      autoCount: 0,
    },
    enemy: {
      instanceId: "room-0-enemy-0",
      monsterId: "shroom_boy",
      name: "Deepcap Sporeling",
      x: world.enemySpawn.x,
      y: world.enemySpawn.y,
      radius: 26,
      health: 145,
      maxHealth: 145,
      state: "idle",
      stateTimer: 1.8,
      attackIndex: 0,
      currentAttack: "rock_spray",
      attackForward: { x: 0, y: 1 },
      attackCooldowns: createEnemyAttackCooldowns(),
      hasHitPlayer: false,
      rockSlamCrashPlayed: false,
      chainTag: "",
      chainTimer: 0,
      bleedTimer: 0,
      bleedTick: 0,
      flashTimer: 0,
      anim: "idle",
      direction: "down",
      animTimer: 0,
      animFrame: 0,
      visible: false,
    },
    extraEnemies: [],
    obstacles: [],
    combat: {
      cooldowns: {},
      magicMissiles: [],
      moonfallStrikes: [],
      motherslashWaves: [],
      verdantExplosions: [],
      moonwellBeams: [],
      moonBurstEffects: [],
      enemyRockThrows: [],
      shroomSporeClouds: [],
      shroomlings: [],
      treeGoblinHeads: [],
      floatingCombatTexts: [],
      nextFloatingCombatTextId: 1,
      pendingMagicMissileCast: null,
      pendingMoonfallCast: null,
      motherLoadWindow: createMotherLoadWindowState(),
      targetLocked: false,
      droppedGear: null,
      droppedGearSourceLabel: null,
      lootCorpseId: null,
      hoveredLootCorpseId: null,
      inventoryItems: [],
      nextInventoryItemId: 1,
      equippedGear: initialWeapon,
      equippedItems,
      branchLattice,
      autoLoop: createAutoAttackLoopState(),
      playerRespawnTimer: 0,
      respawnTimer: 0,
      roomIndex: 0,
      roomTransitionCooldown: 0,
    },
    intro: createIntroRoomState(),
    ui: {
      isTitleActive: true,
      isCharacterSelectActive: false,
      isPaused: false,
      isInventoryOpen: false,
      isLootOpen: false,
      isBranchLatticeOpen: false,
      pauseMenuSource: null,
    },
  };
}

export function selectedClass(state: GameState) {
  return characterClasses[state.selectedClassId];
}

export function activeWeaponSpecials(state: GameState) {
  const specials = state.combat.equippedGear.frame.weaponSpecials.length > 0
    ? state.combat.equippedGear.frame.weaponSpecials
    : selectedClass(state).abilities;

  return specials.map((special, index) => ({ ...special, key: String(index + 1) }));
}

export function activeLatticeSequence(state: GameState) {
  const options = branchLatticeFrame(state).latticeAbilityOptions;
  return state.combat.branchLattice.abilitySlotIds.map((optionId) =>
    optionId ? options.find((candidate) => candidate.id === optionId) ?? null : null,
  );
}

export function branchLatticeFrame(state: GameState): FrameGear {
  const weaponSpecials = state.combat.equippedGear.frame.weaponSpecials.length > 0
    ? state.combat.equippedGear.frame.weaponSpecials
    : selectedClass(state).abilities;
  const baselineFrame = createFrameGear(state.selectedClassId, "Common");
  const abilityOptions: FrameGear["latticeAbilityOptions"] = baselineFrame.latticeAbilityOptions.filter(
    (option) => option.source === "class",
  );
  const modifierOptions: FrameGear["modifierOptions"] = [];
  const usedAbilityIds = new Set(abilityOptions.map((option) => option.id));
  const usedModifierIds = new Set<string>();

  Object.entries(state.combat.equippedItems).forEach(([slot, gear]) => {
    if (!gear || slot === "weapon") return;

    gear.frame.latticeAbilityOptions.forEach((option) => {
      if (usedAbilityIds.has(option.id)) return;
      usedAbilityIds.add(option.id);
      abilityOptions.push(option);
    });
    gear.frame.modifierOptions.forEach((option) => {
      if (usedModifierIds.has(option.id)) return;
      usedModifierIds.add(option.id);
      modifierOptions.push(option);
    });
  });

  return { weaponSpecials, latticeAbilityOptions: abilityOptions, modifierOptions };
}

export function allEnemies(state: GameState): EnemyState[] {
  return [state.enemy, ...state.extraEnemies];
}

export function livingEnemies(state: GameState): EnemyState[] {
  return allEnemies(state).filter((enemy) => enemy.visible && enemy.state !== "dead" && enemy.health > 0);
}

export function lootCorpse(state: GameState): EnemyState | null {
  if (!state.combat.droppedGear || !state.combat.lootCorpseId) return null;
  return allEnemies(state).find((enemy) => enemy.instanceId === state.combat.lootCorpseId && enemy.visible && enemy.state === "dead") ?? null;
}

export function promoteEnemy(state: GameState, nextTarget: EnemyState) {
  if (state.enemy === nextTarget) return;

  const nextIndex = state.extraEnemies.indexOf(nextTarget);
  if (nextIndex < 0) return;

  const previousTarget = state.enemy;
  state.enemy = nextTarget;
  state.extraEnemies.splice(nextIndex, 1);
  if (previousTarget.visible) {
    state.extraEnemies.unshift(previousTarget);
  }
}

export function createEnemyAttackCooldowns(): Record<TelegraphKind, number> {
  return {
    rock_slam: 0,
    rock_spray: 0,
    rock_throw: 0,
    spore_cloud: 0,
    shroom_toss: 0,
    bite: 0,
    head_throw: 0,
    arm_attack: 0,
  };
}

export function isGameplayActive(state: GameState) {
  return (
    !state.ui.isTitleActive &&
    !state.ui.isCharacterSelectActive &&
    !state.ui.isPaused &&
    !state.ui.isInventoryOpen &&
    !state.ui.isLootOpen &&
    !state.ui.isBranchLatticeOpen
  );
}

export function isGameplayVisible(state: GameState) {
  return !state.ui.isTitleActive && !state.ui.isCharacterSelectActive;
}

export function applySelectedClass(state: GameState, classId: ClassId = state.selectedClassId) {
  const currentClass = characterClasses[classId];
  if (!currentClass.implemented) return false;
  const startingWeapon = createStartingWeapon(classId);
  const branchLattice = createBranchLatticeState(classId, startingWeapon.rarity);

  state.selectedClassId = classId;
  state.player.maxHealth = currentClass.stats.health;
  state.player.health = currentClass.stats.health;
  state.player.maxStamina = currentClass.stats.stamina;
  state.player.stamina = currentClass.stats.stamina;
  state.player.maxMeter = currentClass.stats.meter;
  state.player.meter = 0;
  state.player.attackFlash = 0;
  state.player.specialFlash = 0;
  state.player.frontFlipSlashTime = 0;
  state.combat.cooldowns = {};
  state.combat.equippedGear = startingWeapon;
  state.combat.equippedItems = { weapon: startingWeapon };
  state.combat.branchLattice = branchLattice;
  state.combat.autoLoop = createAutoAttackLoopState();
  state.combat.motherLoadWindow = createMotherLoadWindowState();
  return true;
}

export function logEvent(message: string, detail = ""): GameEvent {
  return { kind: "log", message, detail };
}

export function soundEvent(id: SoundEventId): GameEvent {
  return { kind: "sound", id };
}

export function createIntroRoomState(): IntroRoomState {
  return {
    codger: {
      x: world.codgerSpawn.x,
      y: world.codgerSpawn.y,
      radius: 44,
      interactRadius: 190,
      phase: "waiting",
      dialogueText: null,
      animTimer: 0,
      animFrame: 0,
    },
    tutorial: {
      step: "waiting",
      completionReason: null,
    },
  };
}

export function createBranchLatticeState(classId: ClassId, rarity: GearDrop["rarity"]): BranchLatticeState {
  const frame = createFrameGear(classId, rarity);
  return {
    abilitySlotIds: Array.from({ length: branchLatticeAbilitySlotCount }, (_, index) =>
      index === 0 ? frame.latticeAbilityOptions[0]?.id ?? null : null,
    ),
    modifierSlotIds: Array.from({ length: branchLatticeModifierSlotCount }, () => null),
    selectedAbilitySlot: 0,
    selectedModifierSlot: 0,
    isPreviewOpen: false,
  };
}

export function createAutoAttackLoopState(): AutoAttackLoopState {
  return {
    currentSlotIndex: 0,
    slotTimer: 0,
    restartTimer: 0,
    hasteTimer: 0,
    hasteMultiplier: 1,
    lastResolvedKind: null,
  };
}

export function createMotherLoadWindowState(): MotherLoadWindowState {
  return {
    isActive: false,
    sourceAbilityId: null,
    sourceAbilityName: null,
  };
}

function createStartingWeapon(classId: ClassId): GearDrop {
  const frame = createFrameGear(classId, "Common");
  frame.latticeAbilityOptions = [];
  frame.modifierOptions = [];

  return {
    name: "Recruit's Greatsword",
    slot: "weapon",
    rarity: "Common",
    power: 0,
    ability: "Every third auto-attack deals +5 damage.",
    frame,
  };
}

export function createStartingAmulet(classId: ClassId): GearDrop {
  const finisher = createStarterFinisherAbility(classId);
  return {
    name: `${characterClasses[classId].name} Trial Amulet`,
    slot: "amulet",
    rarity: "Common",
    power: 0,
    ability: `Grants ${finisher.name}, a Finisher that opens Mother Load.`,
    frame: {
      weaponSpecials: [],
      latticeAbilityOptions: [finisher],
      modifierOptions: [],
    },
  };
}

export function assignStartingLatticeAbilities(branchLattice: BranchLatticeState, amulet: GearDrop | null) {
  const finisher = amulet?.frame.latticeAbilityOptions.find((option) => option.tags?.includes("Finisher"));
  if (!finisher || branchLattice.abilitySlotIds.includes(finisher.id)) return;
  branchLattice.abilitySlotIds[1] = finisher.id;
}

function createStarterFinisherAbility(classId: ClassId): LatticeAbilityOption {
  const names: Record<ClassId, { id: string; name: string; glyph: string }> = {
    warrior: { id: "lattice:warrior:front-flip-slash", name: "Panache Slash", glyph: "PS" },
    ranger: { id: "lattice:ranger:greenwood-flourish", name: "Greenwood Flourish", glyph: "GF" },
    mage: { id: "lattice:mage:moonveil-flourish", name: "Moonveil Flourish", glyph: "MF" },
    thief: { id: "lattice:thief:shadowglass-flourish", name: "Shadowglass Flourish", glyph: "SF" },
    cleric: { id: "lattice:cleric:dawnroot-flourish", name: "Dawnroot Flourish", glyph: "DF" },
  };
  const finisher = names[classId];

  return {
    id: finisher.id,
    kind: classId === "mage" ? "moonveil_flourish" : "front_flip_slash",
    name: finisher.name,
    detail: classId === "mage"
      ? "Starter Finisher. Spins through Moonveil Flourish and erupts crescent moons under the target."
      : "Starter Finisher. Opens a Mother Load window until the next auto sequence starts.",
    glyph: finisher.glyph,
    range: classId === "mage" ? 360 : classId === "cleric" ? 210 : 172,
    baseCooldown: 0.92,
    source: "gear",
    tags: ["Finisher"],
  };
}

export function createFrameGear(classId: ClassId, rarity: GearDrop["rarity"]) {
  const weaponSpecials = characterClasses[classId].abilities.map((ability, index) => ({ ...ability, key: String(index + 1) }));
  const isMage = classId === "mage";
  const weaponRange = isMage ? 520 : classId === "warrior" ? 150 : 120;
  const latticeAbilityOptions: FrameGear["latticeAbilityOptions"] = [
    {
      id: "lattice:basic-attack-1",
      kind: "basic_attack_1" as const,
      name: "Basic Attack 1",
      detail: "Weapon auto strike. Feeds later combo abilities.",
      glyph: "A1",
      range: weaponRange,
      baseCooldown: 0.82,
      source: "class" as const,
    },
    {
      id: "lattice:haste-1s",
      kind: "haste" as const,
      name: "Haste",
      detail: "Speeds up the rest of the auto sequence for 1 second.",
      glyph: "HS",
      range: 999,
      baseCooldown: 0.28,
      duration: 1,
      source: "gear" as const,
    },
    {
      id: "lattice:combo-attack",
      kind: "combo_attack" as const,
      name: "Combo Attack",
      detail: "Chains after Basic Attack 1 for an extra weapon hit.",
      glyph: "CA",
      range: weaponRange,
      baseCooldown: 0.74,
      source: "gear" as const,
    },
  ];

  const commonModifiers = [
    {
      id: "mod:fire",
      name: "Fire Modifier",
      detail: "Adds a small fire hit to compatible auto abilities.",
      glyph: "FI",
      tone: "common" as const,
    },
    {
      id: "mod:sap-fed",
      name: "Sap Fed",
      detail: "Preview: slightly improves Bloom Meter economy.",
      glyph: "SF",
      tone: "common" as const,
    },
  ];
  const uncommonModifiers = [
    {
      id: "mod:quickroot",
      name: "Quickroot",
      detail: "Preview: trims recovery windows.",
      glyph: "QR",
      tone: "uncommon" as const,
    },
    {
      id: "mod:amber-vein",
      name: "Amber Vein",
      detail: "Preview: increases burst potential.",
      glyph: "AV",
      tone: "uncommon" as const,
    },
  ];
  const rareModifiers = [
    {
      id: "mod:motherseed-echo",
      name: "Motherseed Echo",
      detail: "Preview: repeats a portion of the linked effect.",
      glyph: "ME",
      tone: "rare" as const,
    },
    {
      id: "mod:star-bloom",
      name: "Star Bloom",
      detail: "Preview: widens the linked branch's area.",
      glyph: "SB",
      tone: "rare" as const,
    },
  ];

  const modifierOptions =
    rarity === "Rare"
      ? [...commonModifiers, ...uncommonModifiers, ...rareModifiers]
      : rarity === "Uncommon"
        ? [...commonModifiers, ...uncommonModifiers]
        : commonModifiers;

  return { weaponSpecials, latticeAbilityOptions, modifierOptions };
}
