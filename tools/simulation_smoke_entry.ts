import { castSpecial, updateAutoAttack } from "../src/game/combat/abilities";
import {
  canEquipDropToSlot,
  canEquipInventoryItemToSlot,
  equipDrop,
  equipDropToSlot,
  equipInventoryItem,
  gearInventorySize,
  generateGear,
  unequipGearSlot,
} from "../src/game/combat/gear";
import { dealEnemyDamage } from "../src/game/combat/damage";
import { clampToArena } from "../src/game/world/collision";
import { world } from "../src/game/world/arena";
import { distance } from "../src/game/math";
import { createInputState } from "../src/game/input-actions";
import { updateSimulation } from "../src/game/simulation";
import {
  advanceCodgerLatticeTutorial,
  canUseIntroStairs,
  continueCodgerTutorial,
  interactWithCodger,
  maybeAdvanceCodgerAmuletEquipped,
  skipCodgerTutorial,
} from "../src/game/world/intro-room";
import {
  activeLatticeSequence,
  activeWeaponSpecials,
  applySelectedClass,
  branchLatticeFrame,
  branchLatticeAbilitySlotCount,
  branchLatticeModifierSlotCount,
  createInitialGameState,
  createStartingAmulet,
  type GameEvent,
} from "../src/game/state";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

const state = createInitialGameState("warrior");
const serializedState = JSON.stringify(state);
assert(serializedState.includes("Recruit's Greatsword"), "initial state should be JSON serializable");
assert(serializedState.includes("branchLattice"), "initial state should include Branch Lattice data");
assert(state.combat.equippedGear.frame.weaponSpecials.length > 0, "initial gear should include weapon specials");
assert(state.combat.equippedGear.frame.latticeAbilityOptions.length === 0, "initial weapon should not grant lattice abilities");
assert(!state.combat.equippedItems.amulet, "warrior should start before receiving the codger amulet");
state.combat.equippedItems.amulet = createStartingAmulet("warrior");
assert(
  branchLatticeFrame(state).latticeAbilityOptions.some((option) => option.kind === "front_flip_slash" && option.tags?.includes("Finisher")),
  "warrior codger amulet should grant Panache Slash as a Finisher",
);

const tutorialState = createInitialGameState("warrior");
tutorialState.player.x = tutorialState.intro.codger.x;
tutorialState.player.y = tutorialState.intro.codger.y;
const codgerGiftEvents = interactWithCodger(tutorialState);
assert(tutorialState.intro.tutorial.step === "equipAmulet", "talking to Codger should start the amulet tutorial");
assert(tutorialState.combat.droppedGear?.slot === "amulet", "Codger should offer the starter amulet as loot");
assert(!canUseIntroStairs(tutorialState), "intro stairs should stay gated before tutorial completion");
assert(codgerGiftEvents.some((event) => event.kind === "sound" && event.id === "codgerTutorialTrialBegin"), "Codger tutorial should emit the first voice hook");
equipDropToSlot(tutorialState, "amulet");
maybeAdvanceCodgerAmuletEquipped(tutorialState);
assert(tutorialState.intro.tutorial.step === "amuletEquippedChoice", "equipping the amulet should reveal tutorial continue or skip");
skipCodgerTutorial(tutorialState);
assert(tutorialState.intro.tutorial.completionReason === "skipped", "skip should persist a skipped tutorial completion reason");
assert(canUseIntroStairs(tutorialState), "skipping after the amulet should unlock the stairs");

const guidedTutorialState = createInitialGameState("warrior");
guidedTutorialState.player.x = guidedTutorialState.intro.codger.x;
guidedTutorialState.player.y = guidedTutorialState.intro.codger.y;
interactWithCodger(guidedTutorialState);
equipDropToSlot(guidedTutorialState, "amulet");
maybeAdvanceCodgerAmuletEquipped(guidedTutorialState);
continueCodgerTutorial(guidedTutorialState);
assert(guidedTutorialState.intro.tutorial.step === "openLattice", "continuing should ask the player to open the Branch Lattice");
advanceCodgerLatticeTutorial(guidedTutorialState);
advanceCodgerLatticeTutorial(guidedTutorialState);
advanceCodgerLatticeTutorial(guidedTutorialState);
advanceCodgerLatticeTutorial(guidedTutorialState);
assert(guidedTutorialState.intro.tutorial.step === "autoAttackExplain", "lattice tour should end on the auto attack explanation");
continueCodgerTutorial(guidedTutorialState);
assert(guidedTutorialState.intro.tutorial.step === "bloomMeterExplain", "auto attack explanation should advance to Bloom Meter");
continueCodgerTutorial(guidedTutorialState);
assert(guidedTutorialState.intro.tutorial.step === "motherLoadExplain", "Bloom Meter explanation should advance to Mother Load");
continueCodgerTutorial(guidedTutorialState);
assert(guidedTutorialState.intro.tutorial.completionReason === "completed", "guided tutorial should persist completed tutorial state");
assert(canUseIntroStairs(guidedTutorialState), "completing the guided tutorial should unlock the stairs");

assert(applySelectedClass(state, "mage"), "implemented mage class should apply");
assert(state.player.maxHealth === 95, "mage health should be copied into player state");
assert(!state.combat.equippedItems.amulet, "switching to mage should remove the warrior starter amulet");

const farPoint = { x: world.center.x + 5000, y: world.center.y + 5000 };
clampToArena(farPoint);
assert(distance(farPoint, world.center) < world.safeRadius * 1.1, "arena clamp should pull far point near safe radius");

state.player.stamina = 100;
const input = createInputState();
input.pressedActions.add("dodge");
const dodgeEvents = updateSimulation(state, input, 0.016);
assert(state.player.invulnerableTime > 0, "dodge should grant invulnerability time");
assert(dodgeEvents.some((event) => event.kind === "log" && event.message === "Dodge window"), "dodge should emit a log event");

const noTargetFacingState = createInitialGameState("warrior");
noTargetFacingState.player.direction = "up";
noTargetFacingState.enemy.state = "idle";
noTargetFacingState.enemy.visible = true;
noTargetFacingState.enemy.health = noTargetFacingState.enemy.maxHealth;
noTargetFacingState.enemy.x = noTargetFacingState.player.x + 80;
noTargetFacingState.enemy.y = noTargetFacingState.player.y + 80;
noTargetFacingState.combat.targetLocked = false;
updateSimulation(noTargetFacingState, createInputState(), 0.016);
assert(noTargetFacingState.player.direction === "up", "cleared target should leave idle facing controlled by movement");

state.selectedClassId = "mage";
state.player.lifeState = "alive";
state.player.meter = 120;
state.enemy.state = "idle";
state.enemy.visible = true;
state.enemy.health = state.enemy.maxHealth;
state.enemy.x = state.player.x + 80;
state.enemy.y = state.player.y;
const specialEvents = castSpecial(state, 0);
assert(activeWeaponSpecials(state)[0].id === "moonfall", "mage starting weapon special should be Moonfall");
assert(state.combat.cooldowns.moonfall > 0, "moonfall should set a cooldown");
assert(state.combat.pendingMoonfallCast, "moonfall should queue a pending cast");
assert(specialEvents.some((event) => event.kind === "sound" && event.id === "moonfallVoice"), "moonfall should emit sound events");

state.player.invulnerableTime = 0;
state.enemy.state = "active";
state.enemy.currentAttack = "rock_slam";
state.enemy.stateTimer = 0.2;
state.enemy.x = state.player.x;
state.enemy.y = state.player.y;
const healthBeforeHit = state.player.health;
updateSimulation(state, createInputState(), 0.016);
assert(state.player.health < healthBeforeHit, "active rock slam should damage a nearby non-invulnerable player");

state.player.health = state.player.maxHealth;
state.player.invulnerableTime = 0;
state.enemy.state = "windup";
state.enemy.currentAttack = "rock_slam";
state.enemy.anim = "rock_slam";
state.enemy.animFrame = 0;
state.enemy.animTimer = 0;
state.enemy.stateTimer = 0.01;
state.enemy.hasHitPlayer = false;
state.enemy.rockSlamCrashPlayed = false;
state.enemy.x = state.player.x;
state.enemy.y = state.player.y;
const healthBeforeSyncedSlam = state.player.health;
const syncedSlamEvents = updateSimulation(state, createInputState(), 0.016, {
  playerFrameCount: () => 1,
  monsterFrameCount: () => 8,
  moonfallFrameCount: () => 1,
  codgerFrameCount: () => 1,
});
assert(state.enemy.state === "active", "rock slam should become active after windup expires");
assert(state.enemy.animFrame === 7, "rock slam should reach its final frame when damage is dealt");
assert(state.player.health < healthBeforeSyncedSlam, "rock slam should deal damage on the final frame transition");
assert(syncedSlamEvents.some((event) => event.kind === "sound" && event.id === "golemRockSlamCrash"), "rock slam final frame should emit crash sound");

state.player.health = state.player.maxHealth;
state.player.invulnerableTime = 0;
state.enemy.state = "windup";
state.enemy.currentAttack = "rock_spray";
state.enemy.anim = "rock_spray";
state.enemy.animFrame = 0;
state.enemy.animTimer = 0;
state.enemy.stateTimer = 0.01;
state.enemy.hasHitPlayer = false;
state.enemy.attackForward = { x: 1, y: 0 };
state.enemy.x = state.player.x - 80;
state.enemy.y = state.player.y;
const healthBeforeSyncedSpray = state.player.health;
updateSimulation(state, createInputState(), 0.016, {
  playerFrameCount: () => 1,
  monsterFrameCount: () => 8,
  moonfallFrameCount: () => 1,
  codgerFrameCount: () => 1,
});
assert(state.enemy.state === "active", "rock spray should become active after windup expires");
assert(state.enemy.animFrame === 7, "rock spray should reach its final frame when damage is dealt");
assert(state.player.health < healthBeforeSyncedSpray, "rock spray should deal damage on the final frame transition");

const combatTextState = createInitialGameState("warrior");
combatTextState.enemy.visible = true;
combatTextState.enemy.state = "idle";
dealEnemyDamage(combatTextState, 13, "Smoke Test", []);
assert(combatTextState.combat.floatingCombatTexts[0]?.value === 13, "dealing damage should spawn floating combat text");
updateSimulation(combatTextState, createInputState(), 1);
assert(combatTextState.combat.floatingCombatTexts.length === 0, "floating combat text should expire after its duration");

for (let index = 0; index < 25; index += 1) {
  const gear = generateGear(state.selectedClassId);
  assert(["Common", "Uncommon", "Rare"].includes(gear.rarity), "gear rarity should be known");
  assert(
    ["weapon", "helmet", "bodyArmour", "gloves", "ring", "amulet", "pants", "boots"].includes(gear.slot),
    "gear slot should be known",
  );
  assert(gear.power >= 2 && gear.power <= 8, "gear power should stay in expected bounds");
  assert(
    gear.slot === "weapon" ? gear.frame.weaponSpecials.length > 0 : gear.frame.weaponSpecials.length === 0,
    "only generated weapons should include weapon specials",
  );
  assert(
    gear.slot === "weapon" ? gear.frame.latticeAbilityOptions.length === 0 : gear.frame.latticeAbilityOptions.length > 0,
    "only generated non-weapons should include lattice ability options",
  );
  assert(
    gear.slot === "weapon" ? gear.frame.modifierOptions.length === 0 : gear.frame.modifierOptions.length > 0,
    "only generated non-weapons should include frame modifier options",
  );
  const size = gearInventorySize(gear);
  assert(
    gear.slot === "ring" || gear.slot === "amulet" ? size.width === 1 && size.height === 1 : size.width === 2 && size.height === 2,
    "inventory size should be 1x1 for rings and amulets, 2x2 for everything else",
  );
}

const latticeState = createInitialGameState("warrior");
let bodyArmourDrop = generateGear("warrior");
for (let index = 0; index < 50 && bodyArmourDrop.slot !== "bodyArmour"; index += 1) {
  bodyArmourDrop = generateGear("warrior");
}
assert(bodyArmourDrop.slot === "bodyArmour", "test setup should generate body armour");
const bodyArmourSize = gearInventorySize(bodyArmourDrop);
latticeState.combat.inventoryItems.push({
  id: "test-body-armour",
  gear: bodyArmourDrop,
  classId: "warrior",
  slot: 0,
  width: bodyArmourSize.width,
  height: bodyArmourSize.height,
});
assert(
  !canEquipInventoryItemToSlot(latticeState, "test-body-armour", "helmet"),
  "body armour should not be accepted by the helmet slot",
);
equipInventoryItem(latticeState, "test-body-armour");
assert(latticeState.combat.equippedItems.bodyArmour === bodyArmourDrop, "body armour should equip into its slot");
assert(
  latticeState.combat.branchLattice.abilitySlotIds.length === branchLatticeAbilitySlotCount,
  "Branch Lattice should initialize configured ability slots",
);
assert(
  latticeState.combat.branchLattice.modifierSlotIds.length === branchLatticeModifierSlotCount,
  "Branch Lattice should initialize configured modifier slots",
);
const equippedBranchFrame = branchLatticeFrame(latticeState);
const basic = equippedBranchFrame.latticeAbilityOptions.find((option) => option.kind === "basic_attack_1");
const haste = equippedBranchFrame.latticeAbilityOptions.find((option) => option.kind === "haste");
const combo = equippedBranchFrame.latticeAbilityOptions.find((option) => option.kind === "combo_attack");
const fire = equippedBranchFrame.modifierOptions.find((option) => option.id === "mod:fire");
assert(basic && haste && combo && fire, "equipped armour should expose basic, haste, combo, and fire options");
latticeState.combat.branchLattice.abilitySlotIds = [haste.id, basic.id, combo.id, null, ...Array(branchLatticeAbilitySlotCount).fill(null)]
  .slice(0, branchLatticeAbilitySlotCount);
latticeState.combat.branchLattice.modifierSlotIds = [null, fire.id, fire.id, null, ...Array(branchLatticeModifierSlotCount).fill(null)]
  .slice(0, branchLatticeModifierSlotCount);
latticeState.player.lifeState = "alive";
latticeState.enemy.state = "idle";
latticeState.enemy.visible = true;
latticeState.combat.targetLocked = true;
latticeState.enemy.health = latticeState.enemy.maxHealth;
latticeState.enemy.x = latticeState.player.x + 80;
latticeState.enemy.y = latticeState.player.y;
const loopEvents: GameEvent[] = [];
updateAutoAttack(latticeState, 0.016, loopEvents);
assert(latticeState.combat.autoLoop.hasteTimer > 0, "haste should apply a temporary speed buff");
assert(latticeState.combat.autoLoop.currentSlotIndex === 1, "auto loop should advance from haste to the next filled slot");
const hastedSlotTimer = latticeState.combat.autoLoop.slotTimer;
updateAutoAttack(latticeState, 0.1, loopEvents);
assert(latticeState.combat.autoLoop.slotTimer < hastedSlotTimer - 0.1, "haste should speed up subsequent sequence timing");
updateAutoAttack(latticeState, 1, loopEvents);
assert(latticeState.combat.autoLoop.currentSlotIndex === 2, "auto loop should execute Basic Attack before Combo Attack");
updateAutoAttack(latticeState, 1, loopEvents);
assert(latticeState.combat.autoLoop.restartTimer > 0, "auto loop should wait before restarting after the last filled slot");
assert(loopEvents.some((event) => event.kind === "log" && event.message.includes("Combo Attack")), "Combo Attack should execute after Basic Attack");
assert(activeLatticeSequence(latticeState).filter(Boolean).length === 3, "active lattice sequence should expose slotted auto abilities");

const motherLoadState = createInitialGameState("warrior");
motherLoadState.combat.equippedItems.amulet = createStartingAmulet("warrior");
const motherLoadFrame = branchLatticeFrame(motherLoadState);
const panacheSlash = motherLoadFrame.latticeAbilityOptions.find((option) => option.kind === "front_flip_slash");
assert(panacheSlash, "warrior should expose Panache Slash");
motherLoadState.combat.branchLattice.abilitySlotIds = [panacheSlash.id, null, null, null, null];
motherLoadState.player.lifeState = "alive";
motherLoadState.player.meter = motherLoadState.player.maxMeter;
motherLoadState.enemy.state = "idle";
motherLoadState.enemy.visible = true;
motherLoadState.combat.targetLocked = true;
motherLoadState.enemy.health = motherLoadState.enemy.maxHealth;
motherLoadState.enemy.x = motherLoadState.player.x + 80;
motherLoadState.enemy.y = motherLoadState.player.y;
const motherLoadEvents: GameEvent[] = [];
updateAutoAttack(motherLoadState, 0.016, motherLoadEvents);
assert(motherLoadState.combat.motherLoadWindow.isActive, "Panache Slash should open a Mother Load window");
assert(motherLoadEvents.some((event) => event.kind === "log" && event.message === "Panache Slash Finisher"), "Finisher should log the Mother Load window");
const specialMotherLoadEvents = castSpecial(motherLoadState, 0);
assert(!motherLoadState.combat.motherLoadWindow.isActive, "using a special should consume the Mother Load window");
assert(motherLoadState.combat.motherslashWaves[0]?.damage > Math.round(50 * 0.42), "Mother Load should add damage to Motherslash waves");
assert(motherLoadState.combat.motherslashWaves[0]?.chainTag === "Mother Load", "Mother Load should change Motherslash wave chain tag");
assert(
  specialMotherLoadEvents.some((event) => event.kind === "log" && event.message === "Mother Load triggered"),
  "Mother Load special consumption should emit a log event",
);

const ringState = createInitialGameState("warrior");
let ringDrop = generateGear("warrior");
for (let index = 0; index < 80 && ringDrop.slot !== "ring"; index += 1) {
  ringDrop = generateGear("warrior");
}
assert(ringDrop.slot === "ring", "test setup should generate a ring");
const ringSize = gearInventorySize(ringDrop);
ringState.combat.inventoryItems.push({
  id: "test-ring",
  gear: ringDrop,
  classId: "warrior",
  slot: 0,
  width: ringSize.width,
  height: ringSize.height,
});
assert(canEquipInventoryItemToSlot(ringState, "test-ring", "ringTwo"), "rings should be accepted by either ring equipment slot");
equipInventoryItem(ringState, "test-ring", "ringTwo");
assert(ringState.combat.equippedItems.ringTwo === ringDrop, "drag-targeted ring equip should use the requested ring slot");

const lootEquipState = createInitialGameState("warrior");
let helmetDrop = generateGear("warrior");
for (let index = 0; index < 80 && helmetDrop.slot !== "helmet"; index += 1) {
  helmetDrop = generateGear("warrior");
}
assert(helmetDrop.slot === "helmet", "test setup should generate a helmet");
lootEquipState.combat.droppedGear = helmetDrop;
assert(canEquipDropToSlot(lootEquipState, "helmet"), "loot helmet should be accepted by the helmet equipment slot");
assert(!canEquipDropToSlot(lootEquipState, "boots"), "loot helmet should not be accepted by the boots equipment slot");
equipDropToSlot(lootEquipState, "helmet");
assert(lootEquipState.combat.equippedItems.helmet === helmetDrop, "drag-targeted loot equip should use the requested slot");
assert(!lootEquipState.combat.droppedGear, "drag-targeted loot equip should clear the loot drop");

latticeState.combat.branchLattice.abilitySlotIds[1] = "lattice:not-on-frame";
latticeState.combat.branchLattice.abilitySlotIds[2] = haste.id;
latticeState.combat.branchLattice.modifierSlotIds[0] = "mod:not-on-frame";
latticeState.combat.branchLattice.modifierSlotIds[2] = fire.id;
for (let index = 0; index < 50; index += 1) {
  const gear = generateGear("warrior");
  if (gear.slot === "weapon") {
    latticeState.combat.droppedGear = gear;
    break;
  }
}
assert(latticeState.combat.droppedGear?.slot === "weapon", "test setup should generate a weapon drop");
equipDrop(latticeState);
const normalizedBranchFrame = branchLatticeFrame(latticeState);
assert(
  latticeState.combat.branchLattice.abilitySlotIds.every((optionId) =>
    !optionId || normalizedBranchFrame.latticeAbilityOptions.some((option) => option.id === optionId),
  ),
  "equipping gear should clear incompatible lattice ability assignments",
);
assert(
  new Set(latticeState.combat.branchLattice.abilitySlotIds.filter(Boolean)).size ===
    latticeState.combat.branchLattice.abilitySlotIds.filter(Boolean).length,
  "equipping gear should clear duplicate lattice ability assignments",
);
assert(
  latticeState.combat.branchLattice.modifierSlotIds.every((optionId) =>
    !optionId || normalizedBranchFrame.modifierOptions.some((option) => option.id === optionId),
  ),
  "equipping gear should clear incompatible lattice modifier assignments",
);
assert(
  new Set(latticeState.combat.branchLattice.modifierSlotIds.filter(Boolean)).size ===
    latticeState.combat.branchLattice.modifierSlotIds.filter(Boolean).length,
  "equipping gear should clear duplicate lattice modifier assignments",
);
unequipGearSlot(latticeState, "bodyArmour");
assert(!latticeState.combat.equippedItems.bodyArmour, "body armour should unequip from its slot");
assert(
  !branchLatticeFrame(latticeState).modifierOptions.some((option) => option.id === "mod:fire"),
  "unequipping body armour should remove its modifiers from the Branch Lattice pool",
);
unequipGearSlot(latticeState, "weapon");
assert(!latticeState.combat.equippedItems.weapon, "weapon should unequip from its slot");
assert(latticeState.combat.equippedGear.power === 0, "unequipping weapon should leave a harmless fallback weapon");

console.log("simulation smoke passed");
