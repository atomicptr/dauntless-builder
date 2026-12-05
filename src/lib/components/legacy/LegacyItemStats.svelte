<script lang="ts">
import LazyImage from "$lib/components/LazyImage.svelte";
import type { Element } from "$lib/data/types";
import { t } from "$lib/i18n.svelte";
import type { LegacyArmour, LegacyWeapon } from "$lib/legacy/types";

interface Props {
    item: LegacyWeapon | LegacyArmour;
    level: number;
}

const { item, level }: Props = $props();

const value = $derived("power" in item ? item.power[level] : item.resistance[level]);
const weakness = $derived("weakness" in item ? item.weakness : null);
</script>

{#snippet element(sign: string, element: Element)}
    <div class="flex flex-row items-center gap-1 text-sm element-text-{element}" title={$t(`element-${element}`)}>
        {sign}
        <LazyImage class="w-4 h-4" src={`/icons/${element}.png`} alt={$t(`element-${element}`)} />
    </div>
{/snippet}

{#if value !== undefined}
    <div class="flex flex-col items-center sm:items-end sm:mr-4 shrink-0 leading-tight">
        <div class="text-xl" title={$t("power" in item ? "term-power" : "term-resistance")}>{Math.ceil(value)}</div>

        {#if item.element}
            {@render element("+", item.element)}
        {/if}

        {#if weakness}
            {@render element("−", weakness)}
        {/if}
    </div>
{/if}
