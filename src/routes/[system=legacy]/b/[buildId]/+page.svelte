<script lang="ts">
import { goto } from "$app/navigation";
import { BuildFlags } from "$lib/build/Build";
import { elementClass, filterByPerks, filterElementType, filterWeaponType, type FilterItem, type GenericItem } from "$lib/build/filters";
import CopyPerksButton from "$lib/components/CopyPerksButton.svelte";
import PerkFilter from "$lib/components/filters/PerkFilter.svelte";
import CellPerkTypeFilter from "$lib/components/filters/CellPerkTypeFilter.svelte";
import ElementFilter from "$lib/components/filters/ElementFilter.svelte";
import WeaponTypeFilter from "$lib/components/filters/WeaponTypeFilter.svelte";
import ExclamationTriangle from "$lib/components/icons/ExclamationTriangle.svelte";
import ItemPerks from "$lib/components/ItemPerks.svelte";
import LazyImage from "$lib/components/LazyImage.svelte";
import LegacyBuildStats from "$lib/components/legacy/LegacyBuildStats.svelte";
import LegacyBuildView from "$lib/components/legacy/LegacyBuildView.svelte";
import LegacyItemStats from "$lib/components/legacy/LegacyItemStats.svelte";
import LegacyLevel from "$lib/components/legacy/LegacyLevel.svelte";
import PageTitle from "$lib/components/PageTitle.svelte";
import PerkList from "$lib/components/PerkList.svelte";
import PickerModal, { type FilterData, type ListItemData } from "$lib/components/PickerModal.svelte";
import ValuesText from "$lib/components/ValuesText.svelte";
import { itemIconSize } from "$lib/constants";
import { completedPerks } from "$lib/data/levels";
import { perkIcon } from "$lib/data/static-data";
import type { ArmourType, Element, PerkType, WeaponType } from "$lib/data/types";
import { t } from "$lib/i18n.svelte";
import { armourTypeValues } from "$lib/data/types";
import { cellFits, cellPerks, cellSlots, clamp, itemEffects, itemPerks, legacyBuildPerks, levelRange, validateLegacy, slotsTake } from "$lib/legacy/rules";
import type { CellSlot, LegacyArmour, LegacyBuild, LegacyCell, LegacyPart, LegacyPick, LegacyWeapon } from "$lib/legacy/types";
import { translatableString } from "$lib/utils/translatable-string";

const { data } = $props();

const system = $derived(data.system);
const items = $derived(system.data);
const build = $derived(data.build);
const weapon = $derived(items.weapons[build.weapon.id]);
const perkSet = $derived(legacyBuildPerks(items, build));

let pick = $state<LegacyPick | null>(null);
let filters: FilterData = $state({});

const withChange = (change: (build: LegacyBuild) => void) => {
    const next = $state.snapshot(build);
    change(next);
    return validateLegacy(system, next);
};

const updateBuild = (change: (build: LegacyBuild) => void) =>
    goto(`${system.base}/b/${system.serialize({ ...withChange(change), flags: 0 })}`, { noScroll: true });

const withItem = (slotName: "weapon" | ArmourType, id: number, level: number) =>
    withChange((b) => Object.assign(b[slotName], { id, level }));

const onPick = (p: LegacyPick) => {
    pick = p;
    filters = {};
};

const close = () => {
    pick = null;
};

const onSelected = (id: number, itemData: ListItemData) => {
    const current = pick;
    close();
    if (!current) {
        return;
    }

    updateBuild((b) => {
        switch (current.kind) {
            case "weapon":
                b.weapon = { ...b.weapon, id, level: itemData.level ?? b.weapon.level };
                break;
            case "bond":
                b.weapon.bond = id;
                break;
            case "part":
                b.weapon.parts[current.index] = id;
                break;
            case "armour":
                b[current.type] = { ...b[current.type], id, level: itemData.level ?? b[current.type].level };
                break;
            case "lantern":
                b.lantern.id = id;
                break;
            case "omnicell":
                b.omnicell = id;
                break;
            case "cell":
                b[current.slot].cells[current.index] = id;
                break;
        }
    });
};

const weaponLevels = $derived(levelRange(Object.values(items.weapons)));
const armourLevels = $derived(levelRange(Object.values(items.armours)));
const levelLabel = (level: number) => system.levelLabel(level, $t);

const itemCellSlots = (item: FilterItem): CellSlot[] =>
    "cells" in item ? (item as LegacyWeapon).cells : [(item as LegacyArmour).cell].filter((c) => c !== null);

const cellSlot = $derived(pick?.kind === "cell" ? cellSlots(items, build)[pick.slot][pick.index] : null);

interface CellOption extends GenericItem {
    slot: PerkType;
    cells: LegacyCell[];
}

const cellOptions = $derived(
    Object.values(Object.groupBy(Object.values(items.cells).filter((c) => cellFits(cellSlot, c)), (c) => c.perk)).map(
        (cells = []): CellOption => ({
            id: cells[0].perk,
            name: items.perks[cells[0].perk].name,
            icon: perkIcon(cells[0].slot, system.base),
            slot: cells[0].slot,
            cells: cells.toSorted((a, b) => a.value - b.value),
        }),
    ),
);

const title = $derived(
    weapon ? $t("page-build-one-item-title", { weapon: translatableString(weapon.name) }) : $t("page-build-no-items-title"),
);
const description = $derived(
    armourTypeValues
        .map((type) => items.armours[build[type].id])
        .filter((a) => a)
        .map((a) => translatableString(a.name))
        .join(", "),
);
</script>

<PageTitle {title} description={description || undefined} hidden />

{#if build.flags & BuildFlags.InvalidBuild}
    <div class="alert alert-error mb-4">
        <ExclamationTriangle />
        {$t("page-build-invalid-message")}
    </div>
{/if}

<div class="flex flex-col sm:flex-row gap-6">
    <div class="sm:w-2/3">
        <LegacyBuildView {system} {build} {onPick} />
    </div>
    <div class="w-full sm:w-1/3 flex flex-col gap-4">
        <LegacyBuildStats data={items} {build} />
        <PerkList {perkSet} perks={items.perks} iconBase={system.base} />

        <CopyPerksButton perks={completedPerks(items.perks, perkSet)} base={system.base} />
    </div>
</div>

{#snippet leveledItem(item: FilterItem, level: number, slotName: "weapon" | ArmourType, onclick?: () => void)}
    {@const armour = item as LegacyArmour}
    {@const itemLevel = clamp(level, armour)}
    {@const next = withItem(slotName, item.id, itemLevel)}
    <div class="flex flex-col gap-2 w-full">
        <button class={"flex flex-col sm:flex-row card-btn grow " + elementClass(item)} {onclick}>
            <LazyImage class={`${itemIconSize} ml-2`} src={armour.icon ?? "/icons/placeholder.svg"} alt={translatableString(item.name)} />
            <div class="grow text-left">
                {translatableString(item.name)}
                <LegacyLevel {system} level={itemLevel} />
            </div>

            <LegacyItemStats item={item as LegacyWeapon | LegacyArmour} level={itemLevel} />

            <div class="flex flex-row gap-1 mr-2">
                {#each itemCellSlots(item) as slot}
                    <LazyImage class="w-6 h-6 light:invert" src={perkIcon(slot, system.base)} alt={slot} />
                {/each}
            </div>
        </button>

        <ItemPerks itemPerks={itemPerks(armour, itemLevel)} cellPerks={cellPerks(items, next[slotName].cells)} perks={items.perks} iconBase={system.base} totals={legacyBuildPerks(items, next)} />

        {#each itemEffects(armour, itemLevel) as effect}
            <div class="card bg-base-200/50 shadow">
                <div class="card-body p-4 gap-1 text-sm">
                    {#if effect.title}
                        <div class="font-semibold">{translatableString(effect.title)}</div>
                    {/if}

                    <ValuesText text={effect.description} values={effect.values} classOverwrite={{p: ""}} />
                </div>
            </div>
        {/each}
    </div>
{/snippet}

{#if pick?.kind === "weapon" || pick?.kind === "armour"}
    {@const isWeapon = pick.kind === "weapon"}
    {@const slot = pick.kind === "armour" ? build[pick.type] : build.weapon}
    {@const armourType = pick.kind === "armour" ? pick.type : null}
    {@const levels = isWeapon ? weaponLevels : armourLevels}
    {@const candidates = isWeapon ? Object.values(items.weapons) : Object.values(items.armours).filter((a) => a.type === armourType)}
    {@const perkOptions = Object.values(items.perks).filter((p) => candidates.some((c) => c.stats.some((s) => p.id in s.perks)))}
    <PickerModal
        items={candidates}
        filters={[
            filters.weaponType ? filterWeaponType(filters.weaponType as WeaponType) : null,
            filters.element ? filterElementType(filters.element as Element) : null,
            (filters.perks as number[] | undefined)?.length ? filterByPerks(filters.perks as number[]) : null,
            (filters.perkTypes as CellSlot[] | undefined)?.length
                ? (item) => slotsTake(itemCellSlots(item), filters.perkTypes as PerkType[])
                : null,
        ]}
        filterData={filters}
        {onSelected}
        onClose={close}
        onFilterDataUpdated={(fd) => (filters = { ...filters, ...fd })}
        initialLevel={slot.id === 0 ? levels.max : slot.level}
        minLevel={levels.min}
        maxLevel={levels.max}
        {levelLabel}
    >
        {#snippet listItem(item, itemData, onclick)}
            {@render leveledItem(item, itemData.level ?? levels.max, armourType ?? "weapon", onclick)}
        {/snippet}

        {#snippet itemFilters(filterData: FilterData, updateFilter?: (filterData: FilterData) => void)}
            {#if isWeapon}
                <WeaponTypeFilter {filterData} {updateFilter} />
            {/if}

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <ElementFilter {filterData} {updateFilter} />
                <CellPerkTypeFilter {filterData} {updateFilter} iconBase={system.base} max={isWeapon ? 2 : 1} />
            </div>

            <PerkFilter {filterData} {updateFilter} perks={perkOptions} iconBase={system.base} />
        {/snippet}
    </PickerModal>
{:else if pick?.kind === "bond" && weapon}
    <PickerModal
        items={Object.values(items.weapons).filter((w) => w.type === weapon.type && w.element === weapon.bond && !w.exotic)}
        {onSelected}
        onClose={close}
    />
{:else if pick?.kind === "part" && weapon}
    {@const slot = system.partLayout(weapon)[pick.index]}
    <PickerModal
        items={Object.values(items.parts[weapon.type] ?? {}).filter((p) => p.slot === slot)}
        {onSelected}
        onClose={close}
    >
        {#snippet listItem(item, _itemData, onclick)}
            <button class="card-btn !flex-nowrap !justify-start !text-left gap-4 !px-4 !py-3 !leading-normal !font-normal" {onclick}>
                <LazyImage class="w-12 h-12 shrink-0" src={(item as LegacyPart).icon ?? "/icons/placeholder.svg"} alt={translatableString(item.name)} />
                <div class="grow flex flex-col gap-1">
                    <div class="font-semibold">{translatableString(item.name)}</div>
                    <ValuesText class="text-sm text-base-content/70" text={(item as LegacyPart).effect} values={(item as LegacyPart).values} classOverwrite={{p: ""}} />
                </div>
            </button>
        {/snippet}
    </PickerModal>
{:else if pick?.kind === "lantern" || pick?.kind === "omnicell"}
    <PickerModal
        items={Object.values(pick.kind === "lantern" ? items.lanterns : items.omnicells)}
        {onSelected}
        onClose={close}
    />
{:else if pick?.kind === "cell"}
    <PickerModal
        items={cellOptions}
        filters={[filters.perkType ? (item) => (item as CellOption).slot === filters.perkType : null]}
        filterData={filters}
        {onSelected}
        onClose={close}
        onFilterDataUpdated={(fd) => (filters = { ...filters, ...fd })}
    >
        {#snippet listItem(item)}
            {@const option = item as CellOption}
            <div class="card bg-base-200 flex flex-col sm:flex-row sm:items-center gap-3 p-2 leading-snug">
                <div class="flex flex-row items-center gap-3 grow">
                    <LazyImage class={`${itemIconSize} p-2 ml-2 light:invert`} src={option.icon ?? "/icons/placeholder.svg"} alt={translatableString(option.name)} />
                    <div class="grow">
                        <div class="font-bold">{translatableString(option.name)}</div>
                        <ValuesText text={items.perks[option.id]?.effect ?? null} values={[]} classOverwrite={{p: ""}} />
                    </div>
                </div>

                <div class="flex flex-row gap-2 justify-end">
                    {#each option.cells as cell}
                        <button class="btn grow sm:grow-0 cell-rarity-{cell.value}" aria-label={translatableString(cell.name)} onclick={() => onSelected(cell.id, {})}>
                            +{cell.value}
                        </button>
                    {/each}
                </div>
            </div>
        {/snippet}

        {#snippet itemFilters(filterData: FilterData, updateFilter?: (filterData: FilterData) => void)}
            {#if cellSlot === "prismatic"}
                <CellPerkTypeFilter {filterData} {updateFilter} iconBase={system.base} />
            {/if}
        {/snippet}
    </PickerModal>
{/if}
