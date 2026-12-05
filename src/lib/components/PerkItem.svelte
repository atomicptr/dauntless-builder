<script lang="ts">
import { type Perk } from "$lib/data/types";
import { translatableString } from "$lib/utils/translatable-string";
import type { Snippet } from "svelte";
import PerkTooltip from "./PerkTooltip.svelte";
import { perksById } from "$lib/data";

interface Props {
    perkId: string;
    amount: number;
    item?: Snippet<[Perk, number]>;
}

const { perkId, amount, item }: Props = $props();
</script>

{#snippet genericItem(perk: Perk, amount: number)}
    {translatableString(perk.name)}
    {amount} / {perk.threshold}
{/snippet}

<PerkTooltip {perkId}>
    {@render (item ?? genericItem)(perksById[perkId], amount)}
</PerkTooltip>
