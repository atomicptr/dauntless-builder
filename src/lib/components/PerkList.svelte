<script lang="ts">
import { sortPerkSet } from "$lib/data/levels";
import type { Perk, PerkSet } from "$lib/data/types";
import { perkIcon } from "$lib/data/static-data";
import { t } from "$lib/i18n.svelte";
import { perkRank } from "$lib/legacy/rules";
import { translatableString } from "$lib/utils/translatable-string";
import ExclamationTriangle from "./icons/ExclamationTriangle.svelte";
import LazyImage from "./LazyImage.svelte";
import PerkTooltip from "./PerkTooltip.svelte";
import ValuesText from "./ValuesText.svelte";

interface PerkListProps {
    perkSet: PerkSet;
    perks: { [id: string]: Perk };
    iconBase?: string;
}

const { perkSet, perks, iconBase }: PerkListProps = $props();

const sorted = $derived(sortPerkSet(perks, perkSet));
</script>

{#if sorted.length > 0}
    <div class="card bg-base-200/50 shadow">
        <div class="card-body p-5 gap-1">
            <div class="card-title text-lg">
                {$t("page-build-perks")}
            </div>

            {#each sorted as [perkId, amount]}
                {@const perk = perks[perkId]}
                {@const rank = perkRank(perk, amount)}
                <div>
                    <PerkTooltip {perk} {amount}>
                        <button
                            type="button"
                            class="flex flex-row gap-2 items-center pt-3 pb-1 w-full rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                            class:text-warning={amount < perk.threshold}
                        >
                            <div>
                                <LazyImage class="min-w-6 w-6 h-6 light:invert" src={perkIcon(perk, iconBase)} />
                            </div>
                            <div class="grow text-left flex flex-row items-center flex-wrap gap-2">
                                {translatableString(perk.name)}
                                {#if amount > perk.threshold}
                                    <ExclamationTriangle />
                                {/if}
                            </div>
                            <div class="flex flex-row gap-1">
                                <span class="font-bold">
                                    {amount}
                                </span>
                                <span>
                                    /
                                </span>
                                <span>
                                    {perk.threshold}
                                </span>
                            </div>
                        </button>
                    </PerkTooltip>

                    <progress
                        aria-hidden="true"
                        class="progress h-1 {amount >= perk.threshold ? 'progress-success' : 'progress-warning'}"
                        value={Math.min(amount, perk.threshold)}
                        max={perk.threshold}
                    ></progress>

                    {#if rank}
                        <ValuesText class="text-sm text-left text-base-content/70 pt-1" text={rank.description} values={rank.values} classOverwrite={{p: ""}} />
                    {/if}

                    <div class="sm:hidden mb-4 sm:mb-0">
                        <ValuesText text={perk.effect} values={perk.values} />
                    </div>
                </div>
            {/each}
        </div>
    </div>
{/if}
