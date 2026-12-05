<script lang="ts">
import type { Perk } from "$lib/data/types";
import { perkRank } from "$lib/legacy/rules";
import type { LegacyPerk } from "$lib/legacy/types";
import { renderTemplate } from "$lib/utils/template-renderer";
import { translatableString } from "$lib/utils/translatable-string";
import type { Snippet } from "svelte";
import ValuesText from "./ValuesText.svelte";

interface Props {
    class?: string;
    perk: Perk;
    amount?: number;
    children: Snippet;
}

const { perk, amount, children, ...rest }: Props = $props();

const ranks = $derived("ranks" in perk ? (perk as LegacyPerk).ranks : null);

// rendered on demand, long item lists hold hundreds of these
let open = $state(false);
</script>

{#if ranks}
    <div
        class={["relative", rest.class]}
        role="group"
        onmouseenter={() => (open = true)}
        onmouseleave={() => (open = false)}
        onfocusin={() => (open = true)}
        onfocusout={() => (open = false)}
    >
        {@render children()}

        {#if open}
            <div class="hidden sm:block pointer-events-none absolute z-40 top-full inset-x-0 mt-1 p-3 rounded-box bg-neutral text-neutral-content text-sm text-left shadow-lg">
                <ValuesText text={perk.effect} values={perk.values} classOverwrite={{p: "pb-2"}} />

                {#each ranks as rank, i}
                    <div class="flex flex-row gap-2" class:opacity-50={amount !== undefined && rank !== perkRank(perk, amount)}>
                        <span class="whitespace-nowrap font-bold">+{i + 1}</span>
                        <ValuesText text={rank.description} values={rank.values} classOverwrite={{p: ""}} />
                    </div>
                {/each}
            </div>
        {/if}
    </div>
{:else}
    <div class={["sm:tooltip sm:tooltip-bottom", rest.class]} data-tip={renderTemplate(translatableString(perk.effect), perk.values)}>
        {@render children()}
    </div>
{/if}
