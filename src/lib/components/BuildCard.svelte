<script lang="ts">
import { sortPerkSet } from "$lib/data/levels";
import type { Perk, PerkSet } from "$lib/data/types";
import { translatableString } from "$lib/utils/translatable-string";
import LazyImage from "./LazyImage.svelte";

interface Props {
    title?: string;
    icons: { src: string; alt: string }[];
    perkSet: PerkSet;
    perks: { [id: string]: Perk };
    link: string;
}

const { title, icons, perkSet, perks, link }: Props = $props();
</script>

<a class="flex flex-col card-btn w-full" href={link}>
    <div class="py-2">
        {title ?? ""}
    </div>
    <div class="flex flex-row flex-wrap gap-2 justify-center sm:justify-start max-w-64 sm:max-w-full mb-2">
        {#each icons as icon}
            <LazyImage class="w-12 h-12" src={icon.src} alt={icon.alt} />
        {/each}
    </div>
    <div class="flex flex-row flex-wrap gap-2 justify-center">
        {#each sortPerkSet(perks, perkSet) as [perkId, amount]}
            <div
                class="badge"
                class:badge-primary={amount >= perks[perkId].threshold}
            >
                {translatableString(perks[perkId].name)}
                {amount}/{perks[perkId].threshold}
            </div>
        {/each}
    </div>
</a>
