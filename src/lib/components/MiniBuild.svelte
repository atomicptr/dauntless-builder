<script lang="ts">
import { empty, serialize, type Build } from "$lib/build/Build";
import { armourStatsForLevel, getCellPerks, mergePerksArray, sortPerkSetByName } from "$lib/data/levels";
import { armoursById, lanternCoresById, perksById, weaponsById } from "$lib/data";
import { translatableString } from "$lib/utils/translatable-string";
import LazyImage from "./LazyImage.svelte";

interface Props {
    title?: string;
    build: Build;
    link?: string;
}

const { title, build, link }: Props = $props();

const buildId = $derived(serialize(build));

// same as in PerkList
const perkSet = $derived(
    sortPerkSetByName(
        perksById,
        mergePerksArray([
            armoursById[build.head.id] ? (armourStatsForLevel(armoursById[build.head.id], build.head.level) ?? {}) : {},
            getCellPerks(build.head.cells),
            armoursById[build.torso.id]
                ? (armourStatsForLevel(armoursById[build.torso.id], build.torso.level) ?? {})
                : {},
            getCellPerks(build.torso.cells),
            armoursById[build.arms.id] ? (armourStatsForLevel(armoursById[build.arms.id], build.arms.level) ?? {}) : {},
            getCellPerks(build.arms.cells),
            armoursById[build.legs.id] ? (armourStatsForLevel(armoursById[build.legs.id], build.legs.level) ?? {}) : {},
            getCellPerks(build.legs.cells),
        ]),
    ),
);

const imgClasses = "w-12 h-12";
</script>

<a class="flex flex-col card-btn w-full" href={link ?? `/b/${buildId.unwrapOr(empty())}`}>
    <div class="py-2">
        {#if title}
            {title}
        {:else if build.weapon1.id !== 0 || build.weapon2.id !== 0}
            {translatableString(weaponsById[build.weapon1.id].name)}
            {#if build.weapon1.id !== 0 && build.weapon2.id !== 0}
                &nbsp;/&nbsp;
            {/if}
            {translatableString(weaponsById[build.weapon2.id].name)}
        {/if}
    </div>
    <div class="flex flex-row flex-wrap gap-2 justify-center sm:justify-start max-w-64 sm:max-w-full mb-2">
        {#if build.weapon1.id !== 0}
            <LazyImage class={imgClasses} src={weaponsById[build.weapon1.id]?.icon ?? `/icons/${weaponsById[build.weapon1.id].type}.png`} alt={translatableString(weaponsById[build.weapon1.id].name)} />
        {/if}
        {#if build.weapon2.id !== 0}
            <LazyImage class={imgClasses} src={weaponsById[build.weapon2.id]?.icon ?? `/icons/${weaponsById[build.weapon2.id].type}.png`} alt={translatableString(weaponsById[build.weapon2.id].name)} />
        {/if}
        {#if build.head.id !== 0}
            <LazyImage class={imgClasses} src={armoursById[build.head.id]?.icon ?? `/icons/${armoursById[build.head.id].type}.png`} alt={translatableString(armoursById[build.head.id].name)} />
        {/if}
        {#if build.torso.id !== 0}
            <LazyImage class={imgClasses} src={armoursById[build.torso.id]?.icon ?? `/icons/${armoursById[build.torso.id].type}.png`} alt={translatableString(armoursById[build.torso.id].name)} />
        {/if}
        {#if build.arms.id !== 0}
            <LazyImage class={imgClasses} src={armoursById[build.arms.id]?.icon ?? `/icons/${armoursById[build.arms.id].type}.png`} alt={translatableString(armoursById[build.arms.id].name)} />
        {/if}
        {#if build.legs.id !== 0}
            <LazyImage class={imgClasses} src={armoursById[build.legs.id]?.icon ?? `/icons/${armoursById[build.legs.id].type}.png`} alt={translatableString(armoursById[build.legs.id].name)} />
        {/if}
        {#if build.lanternCore.id !== 0}
            <LazyImage class={imgClasses} src={lanternCoresById[build.lanternCore.id].icon ?? `/icons/lantern.png`} alt={translatableString(lanternCoresById[build.lanternCore.id].name)} />
        {/if}
    </div>
    <div class="flex flex-row flex-wrap gap-2 justify-center">
        {#each Object.entries(perkSet) as [perkId, amount]}
            <div 
                class="badge" 
                class:badge-primary={amount >= perksById[perkId].threshold}
            >
                {translatableString(perksById[perkId].name)}
                {amount}/{perksById[perkId].threshold}
            </div>
        {/each}
    </div>
</a>
