import type { GameState } from "../game/state";
import { lootCorpse } from "../game/state";
import { gearDisplaySlot, gearInventorySize } from "../game/combat/gear";
import type { GearDrop } from "../game/types";
import { clearInventoryDragPayload, inventoryDragMime, setInventoryDragPayload } from "./inventory-drag";
import { itemIconForGear } from "./item-icons";

export type LootScreenViewModel = {
  gridHtml: string;
  previewHtml: string;
  sourceLabel: string;
  hasLoot: boolean;
};

export type LootInteractionHandlers = {
  onTakeLootToInventory(): void;
};

const lootColumns = 5;
const lootRows = 5;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function rarityClass(rarity: GearDrop["rarity"]) {
  return rarity.toLowerCase();
}

function slotPositionVars(slot: number) {
  const row = Math.floor(slot / lootColumns) + 1;
  const col = (slot % lootColumns) + 1;

  return `--slot-col:${col}; --slot-row:${row}`;
}

function itemPositionVars(width: number, height: number) {
  return `--item-col:1; --item-row:1; --item-w:${width}; --item-h:${height}`;
}

function renderLootSlots() {
  return Array.from({ length: lootColumns * lootRows }, (_, index) => `
    <button
      class="loot-slot"
      type="button"
      data-loot-slot="${index}"
      aria-label="Loot slot ${index + 1}"
      style="${slotPositionVars(index)}"
    ></button>
  `).join("");
}

function renderLootItem(state: GameState, gear: GearDrop) {
  const icon = itemIconForGear(gear, state.selectedClassId);
  const size = gearInventorySize(gear);

  return `
    <button
      class="loot-item ${rarityClass(gear.rarity)}"
      type="button"
      draggable="true"
      data-loot-item="drop"
      data-item-w="${size.width}"
      data-item-h="${size.height}"
      aria-label="${escapeHtml(gear.name)}, ${escapeHtml(gear.rarity)} ${escapeHtml(icon.label)}"
      style="${itemPositionVars(size.width, size.height)}"
    >
      <img src="${icon.imageUrl}" alt="" />
    </button>
  `;
}

function renderPreview(state: GameState, gear: GearDrop | null) {
  if (!gear) {
    return `
      <div class="loot-preview-empty">
        <span>Item Preview</span>
        <strong>No loot</strong>
      </div>
    `;
  }

  const icon = itemIconForGear(gear, state.selectedClassId);
  const specials = gear.frame.weaponSpecials.length > 0
    ? gear.frame.weaponSpecials.map((special) => special.name).join(", ")
    : "None";

  return `
    <article class="loot-preview-card ${rarityClass(gear.rarity)}">
      <span>Item Preview</span>
      <div class="loot-preview-art">
        <img src="${icon.imageUrl}" alt="" />
      </div>
      <div class="loot-preview-copy">
        <em>${escapeHtml(gear.rarity)} ${escapeHtml(icon.label)} - ${escapeHtml(gearDisplaySlot(gear.slot))}</em>
        <strong>${escapeHtml(gear.name)}</strong>
        <p>${escapeHtml(gear.ability)}</p>
      </div>
      <dl class="loot-stat-list">
        <div><dt>Power</dt><dd>+${gear.power}</dd></div>
        <div><dt>Frame</dt><dd>${gear.frame.latticeAbilityOptions.length} abilities</dd></div>
        <div><dt>Specials</dt><dd>${escapeHtml(specials)}</dd></div>
      </dl>
    </article>
  `;
}

export function renderLootScreen(state: GameState): LootScreenViewModel {
  const gear = state.combat.droppedGear;
  const corpse = lootCorpse(state);
  const sourceLabel = state.combat.droppedGearSourceLabel ?? (corpse ? `${corpse.name} Remains` : "Loot Cache");

  return {
    sourceLabel,
    hasLoot: !!gear,
    gridHtml: `
      <div class="loot-grid" style="--loot-columns:${lootColumns}; --loot-rows:${lootRows}">
        ${renderLootSlots()}
        ${gear ? renderLootItem(state, gear) : ""}
      </div>
    `,
    previewHtml: renderPreview(state, gear),
  };
}

export function applyLootScreen(
  targets: {
    source: HTMLElement;
    grid: HTMLElement;
    preview: HTMLElement;
    takeAllButton: HTMLButtonElement;
  },
  view: LootScreenViewModel,
  handlers: LootInteractionHandlers,
) {
  targets.source.textContent = view.sourceLabel;
  targets.grid.innerHTML = view.gridHtml;
  targets.preview.innerHTML = view.previewHtml;
  targets.takeAllButton.disabled = !view.hasLoot;

  targets.grid.querySelectorAll<HTMLElement>("[data-loot-item]").forEach((item) => {
    item.addEventListener("click", (event) => {
      if (!event.ctrlKey || event.button !== 0) return;
      event.preventDefault();
      handlers.onTakeLootToInventory();
    });
    item.addEventListener("dragstart", (event) => {
      const payload = {
        kind: "loot",
        width: Number(item.dataset.itemW ?? 1),
        height: Number(item.dataset.itemH ?? 1),
      } as const;
      setInventoryDragPayload(payload);
      event.dataTransfer?.setData(inventoryDragMime, JSON.stringify(payload));
      event.dataTransfer?.setData("text/plain", item.getAttribute("aria-label") ?? "Loot item");
      if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
      const dragImage = item.querySelector<HTMLElement>("img") ?? item;
      event.dataTransfer?.setDragImage(
        dragImage,
        Math.min(dragImage.clientWidth / 2, 72),
        Math.min(dragImage.clientHeight / 2, 72),
      );
      item.classList.add("is-dragging");
    });
    item.addEventListener("dragend", () => {
      item.classList.remove("is-dragging");
      clearInventoryDragPayload();
    });
  });
}
