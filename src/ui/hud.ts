import { activeLatticeSequence, activeWeaponSpecials, allEnemies, livingEnemies, partyMemberClass, selectedClass, type GameState } from "../game/state";
import type { SpecialAbility } from "../game/types";
import { specialIconUrl } from "./special-icons";

export type HudViewModel = {
  playerHtml: string;
  targetHtml: string;
  abilitiesHtml: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function specialDetail(ability: SpecialAbility) {
  if (ability.id === "motherslash" || ability.id === "motherspin") {
    return "Spin out a heavy cyclone wave from the original warrior special. During Mother Load, it releases a bonus wave and refunds Bloom Meter.";
  }
  if (ability.id === "motherload-breaker") {
    return "Rupture the ground with green-gold force. During Mother Load, it detonates for a larger payoff.";
  }
  if (ability.id === "mothers-healing") {
    return "Tap once to choose a party target by portrait or in-world click. Tap again to heal the lowest-percent HP party member.";
  }

  return `Use ${ability.name} against enemies within ${ability.range} range.`;
}

export function renderHud(state: GameState): HudViewModel {
  const currentClass = selectedClass(state);
  const healthValue = state.player.health / state.player.maxHealth;
  const staminaValue = state.player.stamina / state.player.maxStamina;
  const meterValue = state.player.meter / state.player.maxMeter;
  const playerHtml = `
    <div class="party-rail" aria-label="Party members">
      ${state.party.members.map((member, index) => {
        const partyClass = partyMemberClass(state, member.id);
        const healthRatio = member.health / member.maxHealth;
        return `
          <button class="party-portrait ${member.id === state.player.id ? "is-active" : ""} ${state.party.pendingTargetedSpecial ? "is-targetable" : ""} ${member.lifeState === "dead" ? "is-downed" : ""}" type="button" data-party-switch-member="${escapeHtml(member.id)}" style="--class-accent:${partyClass.accent}" aria-label="Switch to ${escapeHtml(partyClass.name)}">
            ${partyClass.portraitUrl ? `<img src="${partyClass.portraitUrl}" alt="" />` : `<span>${escapeHtml(partyClass.glyph)}</span>`}
            <em>${index + 1}</em>
            <i style="--value:${healthRatio}"></i>
          </button>
        `;
      }).join("")}
    </div>
    <div class="label-row"><strong>${currentClass.name}</strong><span>${Math.ceil(state.player.health)} / ${state.player.maxHealth}</span></div>
    <div class="bar"><div class="fill health" style="--value:${healthValue}"></div></div>
    <div class="label-row"><span>Stamina</span><span>${Math.floor(state.player.stamina)}</span></div>
    <div class="bar"><div class="fill stamina" style="--value:${staminaValue}"></div></div>
    <div class="label-row"><span>Bloom Meter</span><span>${Math.floor(state.player.meter)}</span></div>
    <div class="bar"><div class="fill meter" style="--value:${meterValue}"></div></div>
  `;

  const targetValue = state.enemy.health / state.enemy.maxHealth;
  const encounterCount = allEnemies(state).length;
  const activeEnemyCount = livingEnemies(state).length;
  const gear = state.combat.equippedGear;
  const droppedGear = state.combat.droppedGear;
  const autoLoop = state.combat.autoLoop;
  const currentAutoAbility = activeLatticeSequence(state)[autoLoop.currentSlotIndex];
  const autoStatus = autoLoop.restartTimer > 0
    ? `Restart ${autoLoop.restartTimer.toFixed(1)}s`
    : currentAutoAbility
      ? `${currentAutoAbility.name}${autoLoop.slotTimer > 0 ? ` ${autoLoop.slotTimer.toFixed(1)}s` : ""}`
      : "No auto";
  const hasteStatus = autoLoop.hasteTimer > 0 ? `Haste ${autoLoop.hasteTimer.toFixed(1)}s` : "Normal";
  const motherLoadStatus = state.party.motherLoadWindow.isActive
    ? `${state.party.motherLoadWindow.sourceAbilityName ?? "Special"} primed`
    : "Closed";
  const targetHtml = state.combat.targetLocked
    ? `
      <div class="label-row"><strong>${state.enemy.name}</strong><span>${state.enemy.state === "dead" ? "Respawning" : `${Math.ceil(state.enemy.health)} / ${state.enemy.maxHealth}`}</span></div>
      <div class="bar"><div class="fill target-health" style="--value:${targetValue}"></div></div>
      <div class="label-row"><span>Chain</span><span>${state.enemy.chainTag || "None"}</span></div>
      <div class="label-row"><span>Encounter</span><span>${activeEnemyCount} / ${encounterCount}</span></div>
      <div class="label-row"><span>Gear</span><span>${gear.rarity}</span></div>
      <div class="label-row"><span>Auto Loop</span><span>${autoStatus}</span></div>
      <div class="label-row"><span>Tempo</span><span>${hasteStatus}</span></div>
      <div class="label-row"><span>Mother Load</span><span>${motherLoadStatus}</span></div>
      <div class="${droppedGear ? "loot" : ""}">${droppedGear ? `${droppedGear.name}: ${droppedGear.ability}` : gear.ability}</div>
    `
    : `
      <div class="label-row"><strong>No Target</strong><span>Free facing</span></div>
      <div class="bar"><div class="fill target-health" style="--value:0"></div></div>
      <div class="label-row"><span>Chain</span><span>None</span></div>
      <div class="label-row"><span>Gear</span><span>${gear.rarity}</span></div>
      <div class="label-row"><span>Auto Loop</span><span>${autoStatus}</span></div>
      <div class="label-row"><span>Mother Load</span><span>${motherLoadStatus}</span></div>
      <div class="${droppedGear ? "loot" : ""}">${droppedGear ? `${droppedGear.name}: ${droppedGear.ability}` : gear.ability}</div>
    `;

  const abilitiesHtml = state.party.members
    .flatMap((member) => activeWeaponSpecials(state, member.id).map((ability, abilityIndex) => ({ member, ability, abilityIndex })))
    .map(({ member, ability, abilityIndex }) => {
      const memberClass = partyMemberClass(state, member.id);
      const cooldown = member.cooldowns[ability.id] ?? 0;
      const isCoolingDown = cooldown > 0;
      const cooldownRatio = ability.cooldown > 0 ? Math.min(1, Math.max(0, cooldown / ability.cooldown)) : 0;
      const ready = member.lifeState === "alive" && cooldown <= 0 && member.meter >= ability.cost;
      const status = cooldown > 0 ? `${cooldown.toFixed(1)}s` : `${ability.cost} Bloom Meter`;
      const iconUrl = specialIconUrl(ability.id);
      const cooldownStyle = isCoolingDown
        ? ` style="--cooldown-ratio:${cooldownRatio.toFixed(3)}; --cooldown-turn:${cooldownRatio.toFixed(3)}turn;"`
        : "";
      return `
        <button class="ability party-special ${ready ? "ready" : ""} ${isCoolingDown ? "on-cooldown" : ""}" type="button" data-party-special-member="${escapeHtml(member.id)}" data-party-special-index="${abilityIndex}" aria-label="${escapeHtml(memberClass.name)} ${escapeHtml(ability.name)} special, ${escapeHtml(status)}"${cooldownStyle} ${member.lifeState === "dead" ? "disabled" : ""}>
          <span class="ability-key">${escapeHtml(memberClass.glyph)}${escapeHtml(ability.key)}</span>
          ${iconUrl ? `<img class="ability-icon" src="${iconUrl}" alt="" />` : `<span class="ability-fallback">${escapeHtml(ability.name.slice(0, 1))}</span>`}
          ${isCoolingDown ? `<span class="ability-cooldown-clock" aria-hidden="true"></span><span class="ability-cooldown-time" aria-hidden="true">${cooldown.toFixed(1)}</span>` : ""}
          <span class="ability-preview" role="tooltip">
            <em>Special ${escapeHtml(ability.key)}</em>
            <strong>${escapeHtml(ability.name)}</strong>
            <span>${escapeHtml(memberClass.name)} - ${escapeHtml(status)} - ${ability.cooldown}s cooldown - ${ability.range} range</span>
            <p>${escapeHtml(specialDetail(ability))}</p>
          </span>
        </button>
      `;
    })
    .join("");

  return { playerHtml, targetHtml, abilitiesHtml };
}

export function applyHud(targets: { playerPanel: HTMLElement; targetPanel: HTMLElement; abilityPanel: HTMLElement }, view: HudViewModel) {
  targets.playerPanel.innerHTML = view.playerHtml;
  targets.targetPanel.innerHTML = view.targetHtml;
  targets.abilityPanel.innerHTML = view.abilitiesHtml;
}
