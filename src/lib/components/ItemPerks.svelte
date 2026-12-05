<script lang="ts">
import { mergePerks, sortPerkSet } from "$lib/data/levels";
import type { Perk, PerkSet } from "$lib/data/types";
import { perkIcon } from "$lib/data/static-data";
import { renderTemplate } from "$lib/utils/template-renderer";
import { translatableString } from "$lib/utils/translatable-string";
import ArrowRightIcon from "./icons/ArrowRightIcon.svelte";
import LazyImage from "./LazyImage.svelte";
import ValuesText from "./ValuesText.svelte";

interface Props {
    itemPerks: PerkSet;
    cellPerks: PerkSet;
    perks: { [id: string]: Perk };
    iconBase?: string;
    totals?: PerkSet;
}

const { itemPerks, cellPerks, perks, iconBase, totals }: Props = $props();
const perkSet = $derived(sortPerkSet(perks, mergePerks(itemPerks, cellPerks)));
</script>

{#if perkSet.length > 0}
    <div class="card bg-base-200/60">
        <div class="card-body p-4 gap-1 text-sm">
            {#each perkSet as [perkId, amount]}
                {@const perk = perks[perkId]}
                <div
                    class="flex flex-row gap-2 items-center py-1"
                    class:text-secondary={perk.id in cellPerks}
                    title={renderTemplate(translatableString(perk.effect), perk.values)}
                >
                    <div>
                        <LazyImage class="w-5 h-5 light:invert" src={perkIcon(perk, iconBase)} />
                    </div>
                    <div class="grow text-left">
                        {translatableString(perk.name)}
                    </div>
                    <div class="flex flex-row gap-1 items-center">
                        <span class="font-bold">
                            {amount}
                        </span>

                        {#if totals}
                            {@const total = totals[perk.id] ?? 0}
                            <span class="text-base-content/50"><ArrowRightIcon /></span>
                            <span class:text-success={total >= perk.threshold} class:text-warning={total < perk.threshold}>
                                {total}/{perk.threshold}
                            </span>
                        {/if}
                    </div>
                </div>

                <div class="sm:hidden mb-4 sm:mb-0">
                    <ValuesText text={perk.effect} values={perk.values} />
                </div>
            {/each}
        </div>
    </div>
{/if}
