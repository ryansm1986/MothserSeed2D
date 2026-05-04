import { distance } from "../math";
import {
  createStartingAmulet,
  logEvent,
  soundEvent,
  type GameEvent,
  type GameState,
} from "../state";

export const codgerTrialBeginText =
  "The Great Mother Tree Trial begins today! Good luck lad. Take this with you.";
export const codgerGoUpStairsText = "Go up the stairs ahead when you are ready to begin.";

export function updateIntroRoom(state: GameState, delta: number, codgerFrameCount = 1) {
  const codger = state.intro.codger;
  codger.animTimer += delta;
  if (codger.animTimer < 0.28) return;

  codger.animTimer = 0;
  codger.animFrame = (codger.animFrame + 1) % Math.max(1, codgerFrameCount);
}

export function isIntroRoom(state: GameState) {
  return state.combat.roomIndex === 0;
}

export function canPlayerTalkToCodger(state: GameState) {
  if (!isIntroRoom(state)) return false;
  return distance(state.player, state.intro.codger) <= state.intro.codger.interactRadius;
}

export function interactWithCodger(state: GameState): GameEvent[] {
  if (!canPlayerTalkToCodger(state)) return [];

  if (state.intro.codger.phase === "waiting") {
    state.intro.codger.phase = "giftOffered";
    state.intro.codger.dialogueText = codgerTrialBeginText;
    state.combat.droppedGear = createStartingAmulet(state.selectedClassId);
    state.combat.droppedGearSourceLabel = "Codger's Gift";
    state.combat.lootCorpseId = null;
    state.combat.hoveredLootCorpseId = null;
    return [
      soundEvent("codgerMotherTrialBegin"),
      logEvent("Codger", codgerTrialBeginText),
    ];
  }

  if (state.intro.codger.phase === "giftOffered") {
    return [logEvent("Codger", "Take the amulet before you head upstairs")];
  }

  state.intro.codger.dialogueText = codgerGoUpStairsText;
  return [
    soundEvent("codgerGoUpStairs"),
    logEvent("Codger", codgerGoUpStairsText),
  ];
}

export function maybeFinishCodgerGift(state: GameState): GameEvent[] {
  if (state.intro.codger.phase !== "giftOffered" || state.combat.droppedGear) return [];

  state.intro.codger.phase = "readyForStairs";
  state.intro.codger.dialogueText = codgerGoUpStairsText;
  return [
    soundEvent("codgerGoUpStairs"),
    logEvent("Codger", codgerGoUpStairsText),
  ];
}

export function canUseIntroStairs(state: GameState) {
  return !isIntroRoom(state) || state.intro.codger.phase === "readyForStairs";
}
