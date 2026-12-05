<script lang="ts">
import { perkTypeValues } from "$lib/data/types";
import { perkIcon } from "$lib/data/static-data";
import { t } from "$lib/i18n.svelte";
import LazyImage from "../LazyImage.svelte";
import type { FilterData } from "../PickerModal.svelte";

interface Props {
    filterData: FilterData;
    updateFilter?: (filterData: FilterData) => void;
    iconBase?: string;
    max?: number;
}

const { filterData, updateFilter, iconBase, max }: Props = $props();

const selected = $derived(((max ? filterData.perkTypes : [filterData.perkType].filter(Boolean)) ?? []) as string[]);

const toggle = (perkType: string) => {
    if (!max) {
        updateFilter?.({ perkType: filterData.perkType === perkType ? null : perkType });
    } else if (selected.includes(perkType)) {
        updateFilter?.({ perkTypes: selected.filter((p) => p !== perkType) });
    } else {
        updateFilter?.({ perkTypes: [...selected, perkType].slice(-max) });
    }
};

const sort = (a: string, b: string) => $t(`perk-type-${a}`).localeCompare($t(`perk-type-${b}`));
</script>

<div class="overflow-x-auto">
    <div class="join w-full">
        {#each perkTypeValues.toSorted(sort) as perkType}
            <button class="btn join-item grow hover:btn-secondary" class:btn-primary={selected.includes(perkType)} aria-pressed={selected.includes(perkType)} onclick={() => toggle(perkType)}>
                <LazyImage class="w-6 h-6 light:invert" src={perkIcon(perkType, iconBase)} alt={$t(`perk-type-${perkType}`)} />
            </button>
        {/each}
    </div>
</div>
