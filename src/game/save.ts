import { normalizeBranchLattice } from "./combat/gear";
import { characterClasses } from "./content/classes";
import {
  createAutoAttackLoopState,
  createInitialGameState,
  createMotherLoadWindowState,
  createStartingAmulet,
  type GameState,
  type IntroRoomState,
  type InventoryBagItem,
} from "./state";
import type { BranchLatticeState, ClassId, GearDrop, GearEquipSlot } from "./types";
import { world } from "./world/arena";
import { spawnRoomEnemy } from "./world/rooms";

const saveStorageKey = "motherseed-save-v1";
const saveVersion = 1;
const equipSlots: GearEquipSlot[] = [
  "weapon",
  "helmet",
  "bodyArmour",
  "gloves",
  "ringOne",
  "ringTwo",
  "amulet",
  "pants",
  "boots",
];

type SavedPlayerState = {
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  meter: number;
  maxMeter: number;
};

type SavedGameData = {
  version: typeof saveVersion;
  savedAt: string;
  selectedClassId: ClassId;
  player: SavedPlayerState;
  roomIndex: number;
  intro: IntroRoomState;
  inventoryItems: InventoryBagItem[];
  nextInventoryItemId: number;
  equippedItems: Partial<Record<GearEquipSlot, GearDrop>>;
  equippedGear: GearDrop;
  branchLattice: BranchLatticeState;
};

export type SaveGameResult =
  | { ok: true; savedAt: string }
  | { ok: false; reason: string };

export function hasSavedGame() {
  try {
    return localStorage.getItem(saveStorageKey) !== null;
  } catch {
    return false;
  }
}

export function saveGame(state: GameState): SaveGameResult {
  const data: SavedGameData = {
    version: saveVersion,
    savedAt: new Date().toISOString(),
    selectedClassId: state.selectedClassId,
    player: {
      health: state.player.health,
      maxHealth: state.player.maxHealth,
      stamina: state.player.stamina,
      maxStamina: state.player.maxStamina,
      meter: state.player.meter,
      maxMeter: state.player.maxMeter,
    },
    roomIndex: state.combat.roomIndex,
    intro: cloneJson(state.intro),
    inventoryItems: cloneJson(state.combat.inventoryItems),
    nextInventoryItemId: state.combat.nextInventoryItemId,
    equippedItems: cloneJson(state.combat.equippedItems),
    equippedGear: cloneJson(state.combat.equippedGear),
    branchLattice: cloneJson(state.combat.branchLattice),
  };

  try {
    localStorage.setItem(saveStorageKey, JSON.stringify(data));
    return { ok: true, savedAt: data.savedAt };
  } catch {
    return { ok: false, reason: "Browser storage is unavailable or full." };
  }
}

export function loadSavedGame(): GameState | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(saveStorageKey);
  } catch {
    return null;
  }
  if (!raw) return null;

  try {
    const parsed = parseSavedGameData(JSON.parse(raw));
    if (!parsed) {
      localStorage.removeItem(saveStorageKey);
      return null;
    }
    return restoreSavedGame(parsed);
  } catch {
    try {
      localStorage.removeItem(saveStorageKey);
    } catch {
      // Ignore storage cleanup failures; loading already failed.
    }
    return null;
  }
}

function restoreSavedGame(saved: SavedGameData): GameState {
  const state = createInitialGameState(saved.selectedClassId);
  state.player.maxHealth = saved.player.maxHealth;
  state.player.health = clamp(saved.player.health, 1, state.player.maxHealth);
  state.player.maxStamina = saved.player.maxStamina;
  state.player.stamina = clamp(saved.player.stamina, 0, state.player.maxStamina);
  state.player.maxMeter = saved.player.maxMeter;
  state.player.meter = clamp(saved.player.meter, 0, state.player.maxMeter);
  state.player.lifeState = "alive";
  state.player.x = world.playerSpawn.x;
  state.player.y = world.playerSpawn.y;
  state.player.facing = { x: 0, y: -1 };
  state.player.direction = "up";
  state.player.anim = "idle";
  state.player.animTimer = 0;
  state.player.animFrame = 0;
  state.player.attackFlash = 0;
  state.player.specialFlash = 0;
  state.player.specialAnim = null;
  state.player.frontFlipSlashTime = 0;
  state.player.autoTimer = 0;
  state.player.autoCount = 0;
  state.player.dodgeTime = 0;
  state.player.dodgeAnimTime = 0;
  state.player.invulnerableTime = 0;

  state.intro = cloneJson(saved.intro);
  state.combat.roomIndex = Math.max(0, Math.floor(saved.roomIndex));
  state.combat.inventoryItems = cloneJson(saved.inventoryItems);
  state.combat.nextInventoryItemId = Math.max(saved.nextInventoryItemId, nextInventoryId(saved.inventoryItems));
  state.combat.equippedItems = cloneJson(saved.equippedItems);
  state.combat.equippedGear = cloneJson(saved.equippedItems.weapon ?? saved.equippedGear);
  state.combat.branchLattice = cloneJson(saved.branchLattice);
  state.combat.cooldowns = {};
  state.combat.autoLoop = createAutoAttackLoopState();
  state.combat.motherLoadWindow = createMotherLoadWindowState();
  state.combat.targetLocked = state.combat.roomIndex > 0;
  state.combat.droppedGear = null;
  state.combat.droppedGearSourceLabel = null;
  state.combat.lootCorpseId = null;
  state.combat.hoveredLootCorpseId = null;
  state.combat.roomTransitionCooldown = 0;

  if (state.combat.roomIndex > 0) {
    spawnRoomEnemy(state);
  } else if (state.intro.tutorial.step === "equipAmulet" && state.combat.equippedItems.amulet?.frame.latticeAbilityOptions.some((option) => option.tags?.includes("Finisher"))) {
    state.intro.tutorial.step = "amuletEquippedChoice";
  } else if (state.intro.codger.phase === "giftOffered" && state.intro.tutorial.step === "equipAmulet") {
    state.combat.droppedGear = createStartingAmulet(state.selectedClassId);
    state.combat.droppedGearSourceLabel = "Codger's Gift";
  }

  state.ui = {
    isTitleActive: false,
    isCharacterSelectActive: false,
    isPaused: false,
    isInventoryOpen: false,
    isLootOpen: false,
    isBranchLatticeOpen: false,
    pauseMenuSource: null,
  };
  normalizeBranchLattice(state);
  return state;
}

function parseSavedGameData(value: unknown): SavedGameData | null {
  if (!isRecord(value) || value.version !== saveVersion || !isClassId(value.selectedClassId)) return null;
  const player = parseSavedPlayerState(value.player);
  const intro = parseIntroRoomState(value.intro);
  const inventoryItems = parseInventoryItems(value.inventoryItems, value.selectedClassId);
  const equippedItems = parseEquippedItems(value.equippedItems);
  const equippedGear = parseGearDrop(value.equippedGear) ?? equippedItems.weapon;
  const branchLattice = parseBranchLatticeState(value.branchLattice);
  const roomIndex = asFiniteNumber(value.roomIndex);
  const nextInventoryItemId = asFiniteNumber(value.nextInventoryItemId);
  if (!player || !intro || !inventoryItems || !equippedGear || !branchLattice || roomIndex === null || nextInventoryItemId === null) {
    return null;
  }

  return {
    version: saveVersion,
    savedAt: typeof value.savedAt === "string" ? value.savedAt : new Date().toISOString(),
    selectedClassId: value.selectedClassId,
    player,
    roomIndex,
    intro,
    inventoryItems,
    nextInventoryItemId,
    equippedItems,
    equippedGear,
    branchLattice,
  };
}

function parseSavedPlayerState(value: unknown): SavedPlayerState | null {
  if (!isRecord(value)) return null;
  const health = asFiniteNumber(value.health);
  const maxHealth = asFiniteNumber(value.maxHealth);
  const stamina = asFiniteNumber(value.stamina);
  const maxStamina = asFiniteNumber(value.maxStamina);
  const meter = asFiniteNumber(value.meter);
  const maxMeter = asFiniteNumber(value.maxMeter);
  if (health === null || maxHealth === null || stamina === null || maxStamina === null || meter === null || maxMeter === null) {
    return null;
  }
  return {
    health,
    maxHealth: Math.max(1, maxHealth),
    stamina,
    maxStamina: Math.max(1, maxStamina),
    meter,
    maxMeter: Math.max(1, maxMeter),
  };
}

function parseIntroRoomState(value: unknown): IntroRoomState | null {
  if (!isRecord(value) || !isRecord(value.codger)) return null;
  const { codger } = value;
  const x = asFiniteNumber(codger.x);
  const y = asFiniteNumber(codger.y);
  const radius = asFiniteNumber(codger.radius);
  const interactRadius = asFiniteNumber(codger.interactRadius);
  const animTimer = asFiniteNumber(codger.animTimer);
  const animFrame = asFiniteNumber(codger.animFrame);
  if (
    x === null ||
    y === null ||
    radius === null ||
    interactRadius === null ||
    animTimer === null ||
    animFrame === null ||
    !isCodgerPhase(codger.phase)
  ) {
    return null;
  }
  return {
    codger: {
      x,
      y,
      radius,
      interactRadius,
      phase: codger.phase,
      dialogueText: typeof codger.dialogueText === "string" ? codger.dialogueText : null,
      animTimer,
      animFrame,
    },
    tutorial: parseCodgerTutorialState(value.tutorial, codger.phase),
  };
}

function parseCodgerTutorialState(value: unknown, codgerPhase: IntroRoomState["codger"]["phase"]): IntroRoomState["tutorial"] {
  if (!isRecord(value)) {
    return codgerPhase === "readyForStairs"
      ? { step: "readyForStairs", completionReason: "completed" }
      : { step: codgerPhase === "giftOffered" ? "equipAmulet" : "waiting", completionReason: null };
  }

  const step = isCodgerTutorialStep(value.step) ? value.step : codgerPhase === "readyForStairs" ? "readyForStairs" : "waiting";
  const completionReason = isCodgerTutorialCompletionReason(value.completionReason)
    ? value.completionReason
    : step === "readyForStairs"
      ? "completed"
      : null;
  return { step, completionReason };
}

function parseInventoryItems(value: unknown, classId: ClassId): InventoryBagItem[] | null {
  if (!Array.isArray(value)) return null;
  const items: InventoryBagItem[] = [];
  for (const item of value) {
    if (!isRecord(item) || typeof item.id !== "string") return null;
    const gear = parseGearDrop(item.gear);
    const slot = asFiniteNumber(item.slot);
    const width = asFiniteNumber(item.width);
    const height = asFiniteNumber(item.height);
    if (!gear || !isClassId(item.classId) || slot === null || width === null || height === null) return null;
    items.push({
      id: item.id,
      gear,
      classId: item.classId === classId ? item.classId : classId,
      slot: Math.max(0, Math.floor(slot)),
      width: Math.max(1, Math.floor(width)),
      height: Math.max(1, Math.floor(height)),
    });
  }
  return items;
}

function parseEquippedItems(value: unknown): Partial<Record<GearEquipSlot, GearDrop>> {
  if (!isRecord(value)) return {};
  const equippedItems: Partial<Record<GearEquipSlot, GearDrop>> = {};
  equipSlots.forEach((slot) => {
    const gear = parseGearDrop(value[slot]);
    if (gear) equippedItems[slot] = gear;
  });
  return equippedItems;
}

function parseGearDrop(value: unknown): GearDrop | null {
  if (!isRecord(value) || !isRecord(value.frame)) return null;
  const power = asFiniteNumber(value.power);
  if (
    typeof value.name !== "string" ||
    !isGearSlot(value.slot) ||
    !isRarity(value.rarity) ||
    power === null ||
    typeof value.ability !== "string" ||
    !Array.isArray(value.frame.weaponSpecials) ||
    !Array.isArray(value.frame.latticeAbilityOptions) ||
    !Array.isArray(value.frame.modifierOptions)
  ) {
    return null;
  }
  return cloneJson(value) as GearDrop;
}

function parseBranchLatticeState(value: unknown): BranchLatticeState | null {
  if (!isRecord(value) || !Array.isArray(value.abilitySlotIds) || !Array.isArray(value.modifierSlotIds)) return null;
  const selectedAbilitySlot = parseNullableSlot(value.selectedAbilitySlot);
  const selectedModifierSlot = parseNullableSlot(value.selectedModifierSlot);
  if (selectedAbilitySlot === undefined || selectedModifierSlot === undefined) return null;
  return {
    abilitySlotIds: value.abilitySlotIds.map((slot) => typeof slot === "string" ? slot : null),
    modifierSlotIds: value.modifierSlotIds.map((slot) => typeof slot === "string" ? slot : null),
    selectedAbilitySlot,
    selectedModifierSlot,
    isPreviewOpen: Boolean(value.isPreviewOpen),
  };
}

function parseNullableSlot(value: unknown) {
  if (value === null) return null;
  const slot = asFiniteNumber(value);
  if (slot === null) return undefined;
  return Math.max(0, Math.floor(slot));
}

function nextInventoryId(items: InventoryBagItem[]) {
  return items.reduce((maxId, item) => {
    const match = /^bag-(\d+)$/.exec(item.id);
    return match ? Math.max(maxId, Number(match[1]) + 1) : maxId;
  }, 1);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function asFiniteNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isClassId(value: unknown): value is ClassId {
  return typeof value === "string" && value in characterClasses;
}

function isCodgerPhase(value: unknown): value is IntroRoomState["codger"]["phase"] {
  return value === "waiting" || value === "giftOffered" || value === "readyForStairs";
}

function isCodgerTutorialStep(value: unknown): value is IntroRoomState["tutorial"]["step"] {
  return (
    value === "waiting" ||
    value === "equipAmulet" ||
    value === "amuletEquippedChoice" ||
    value === "openLattice" ||
    value === "latticeTourAbilities" ||
    value === "latticeTourModifiers" ||
    value === "latticeTourLoop" ||
    value === "autoAttackExplain" ||
    value === "bloomMeterExplain" ||
    value === "motherLoadExplain" ||
    value === "readyForStairs"
  );
}

function isCodgerTutorialCompletionReason(value: unknown): value is IntroRoomState["tutorial"]["completionReason"] {
  return value === "completed" || value === "skipped";
}

function isGearSlot(value: unknown): value is GearDrop["slot"] {
  return (
    value === "weapon" ||
    value === "helmet" ||
    value === "bodyArmour" ||
    value === "gloves" ||
    value === "ring" ||
    value === "amulet" ||
    value === "pants" ||
    value === "boots"
  );
}

function isRarity(value: unknown): value is GearDrop["rarity"] {
  return value === "Common" || value === "Uncommon" || value === "Rare";
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
