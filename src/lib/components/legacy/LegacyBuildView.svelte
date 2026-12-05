<script lang="ts">
import CellPicker from "$lib/components/CellPicker.svelte";
import ItemPerks from "$lib/components/ItemPerks.svelte";
import LazyImage from "$lib/components/LazyImage.svelte";
import LegacyItemStats from "$lib/components/legacy/LegacyItemStats.svelte";
import LegacyLevel from "$lib/components/legacy/LegacyLevel.svelte";
import ValuesText from "$lib/components/ValuesText.svelte";
import { itemIconSize } from "$lib/constants";
import { mergePerks } from "$lib/data/levels";
import { perkIcon } from "$lib/data/static-data";
import type { Element, PerkSet, TranslatableString, ValuesType } from "$lib/data/types";
import { t } from "$lib/i18n.svelte";
import { armourTypeValues } from "$lib/data/types";
import { cellPerks, cellSlots, itemEffects, itemPerks } from "$lib/legacy/rules";
import type { LegacyArmour, LegacyBuild, LegacyPick, LegacySlotName, LegacySystem, LegacyWeapon, UniqueEffect } from "$lib/legacy/types";
import { translatableString } from "$lib/utils/translatable-string";
import type { Snippet } from "svelte";

interface Props {
    system: LegacySystem;
    build: LegacyBuild;
    onPick?: (pick: LegacyPick) => void;
}

const { system, build, onPick }: Props = $props();
const data = $derived(system.data);
const slots = $derived(cellSlots(data, build));

const weapon = $derived(data.weapons[build.weapon.id]);
const bond = $derived(data.weapons[build.weapon.bond]);
const lantern = $derived(data.lanterns[build.lantern.id]);
const omnicell = $derived(data.omnicells[build.omnicell]);
const partLayout = $derived(weapon ? system.partLayout(weapon) : []);

const pick = (p: LegacyPick) => (onPick ? () => onPick(p) : undefined);

interface ItemLike {
    name: TranslatableString;
    icon: string | null;
    element?: Element | null;
}
</script>

{#snippet text(title: string | null, description: TranslatableString | null, values: ValuesType[])}
    {#if description}
        <div class="card bg-base-200/60">
            <div class="card-body p-4 gap-1 text-sm">
                {#if title}
                    <div class="font-semibold">{title}</div>
                {/if}

                <ValuesText text={description} {values} />
            </div>
        </div>
    {/if}
{/snippet}

{#snippet effects(list: UniqueEffect[])}
    {#each list as effect}
        {@render text(effect.title ? translatableString(effect.title) : null, effect.description, effect.values)}
    {/each}
{/snippet}

{#snippet row(item: ItemLike | undefined, placeholderIcon: string, placeholder: string, onclick: (() => void) | undefined, level: number | null, slot: LegacySlotName | null, extra?: Snippet)}
    {#if item || onclick}
        <div class="flex flex-col gap-2">
            <div class="flex flex-col sm:flex-row gap-2 min-h-20">
                <button
                    class="card-btn grow sm:grow-[3] !shrink min-w-0 sm:!flex-nowrap {item?.element ? `element-border element-border-${item.element}` : ''}"
                    {onclick}
                    disabled={!onclick}
                >
                    <LazyImage class={`${itemIconSize} ml-2 ${item ? "" : "light:invert"}`} src={item?.icon ?? placeholderIcon} alt={item ? translatableString(item.name) : placeholder} />
                    <div class="grow min-w-0 text-left">
                        {item ? translatableString(item.name) : placeholder}
                        {#if item && level !== null}
                            <LegacyLevel {system} {level} />
                        {/if}
                    </div>

                    {#if item && level !== null}
                        <LegacyItemStats item={item as LegacyWeapon | LegacyArmour} {level} />
                    {/if}
                </button>
                {#if item && slot}
                    {#each slots[slot] as cellSlot, index}
                        {#if cellSlot}
                            {@const cell = data.cells[build[slot].cells[index]]}
                            <CellPicker
                                name={cell ? translatableString(cell.name) : null}
                                icon={perkIcon(cell?.slot ?? cellSlot, system.base)}
                                rarity={cell?.value}
                                onClick={pick({ kind: "cell", slot, index })}
                            />
                        {/if}
                    {/each}
                {/if}
            </div>
            {#if item}
                {@render extra?.()}
            {/if}
        </div>
    {/if}
{/snippet}

{#snippet itemPerkList(own: PerkSet, cells: number[])}
    <ItemPerks itemPerks={own} cellPerks={cellPerks(data, cells)} perks={data.perks} iconBase={system.base} />
{/snippet}

{#snippet weaponExtra()}
    {#each partLayout as partSlot, index}
        {#if partSlot}
            {@const part = data.parts[weapon.type]?.[build.weapon.parts[index]]}
            {#if part || onPick}
                <button class="card-btn !flex-nowrap !justify-start !text-left gap-4 !px-4 !py-3 !leading-normal !font-normal" onclick={pick({ kind: "part", index })} disabled={!onPick}>
                    <LazyImage class="w-12 h-12 shrink-0" src={part?.icon ?? "/icons/placeholder.svg"} alt={$t(`term-part-${partSlot}`)} />
                    <div class="grow flex flex-col gap-1">
                        <div class="font-semibold">{part ? translatableString(part.name) : $t(`term-part-${partSlot}`)}</div>
                        {#if part?.effect}
                            <ValuesText class="text-sm text-base-content/70" text={part.effect} values={part.values} classOverwrite={{p: ""}} />
                        {/if}
                    </div>
                </button>
            {/if}
        {/if}
    {/each}

    {#if weapon.bond}
        {@render row(bond, `/icons/${weapon.type}.png`, $t("term-bond-weapon"), pick({ kind: "bond" }), null, null)}
    {/if}

    {@render effects(itemEffects(weapon, build.weapon.level))}
    {@render itemPerkList(mergePerks(itemPerks(weapon, build.weapon.level), itemPerks(bond, build.weapon.level)), build.weapon.cells)}
{/snippet}

<div class="flex flex-col gap-6">
    {@render row(weapon, "/icons/weapons.png", $t("page-build-select-weapon"), pick({ kind: "weapon" }), build.weapon.level, "weapon", weaponExtra)}

    {#each armourTypeValues as type}
        {@const armour = data.armours[build[type].id]}
        {#snippet armourExtra()}
            {@render effects(itemEffects(armour, build[type].level))}
            {@render itemPerkList(itemPerks(armour, build[type].level), build[type].cells)}
        {/snippet}

        {@render row(armour, `/icons/${type}.png`, $t("page-build-select-armour"), pick({ kind: "armour", type }), build[type].level, type, armourExtra)}
    {/each}

    {#snippet lanternExtra()}
        {@render text($t("term-instant"), lantern.instant, lantern.values)}
        {@render text($t("term-hold"), lantern.hold, lantern.values)}
        {@render itemPerkList({}, build.lantern.cells)}
    {/snippet}

    {@render row(lantern, "/icons/lantern.png", $t("term-lantern"), pick({ kind: "lantern" }), null, "lantern", lanternExtra)}

    {#if Object.keys(data.omnicells).length > 0}
        {#snippet omnicellExtra()}
            {@render text($t("term-passive"), omnicell.passive, omnicell.passive_values)}
            {@render text($t("term-active-ability"), omnicell.active, omnicell.active_values)}
        {/snippet}

        {@render row(omnicell, "/icons/prismatic.png", $t("term-omnicell"), pick({ kind: "omnicell" }), null, null, omnicellExtra)}
    {/if}
</div>
